'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import WaveSurfer from 'wavesurfer.js'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Play, Pause, Plus, X } from 'lucide-react'

export interface TrackNote {
  timestamp: number
  text: string
}

interface WaveformPlayerProps {
  audioUrl: string
  notes: TrackNote[]
  onNotesChange: (notes: TrackNote[]) => void
  readOnly?: boolean
}

export function WaveformPlayer({ audioUrl, notes, onNotesChange, readOnly = false }: WaveformPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const wavesurferRef = useRef<WaveSurfer | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isAddingNote, setIsAddingNote] = useState(false)
  const [newNoteText, setNewNoteText] = useState('')
  const [selectedTimestamp, setSelectedTimestamp] = useState<number | null>(null)

  useEffect(() => {
    if (!containerRef.current || !audioUrl) return

    const wavesurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor: 'rgba(167, 139, 250, 0.4)',
      progressColor: 'rgba(167, 139, 250, 0.9)',
      cursorColor: 'rgba(96, 165, 250, 0.8)',
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      height: 120,
      normalize: true,
    })

    wavesurfer.load(audioUrl)

    wavesurfer.on('ready', () => {
      setDuration(wavesurfer.getDuration())
    })

    wavesurfer.on('audioprocess', () => {
      setCurrentTime(wavesurfer.getCurrentTime())
    })

    wavesurfer.on('play', () => setIsPlaying(true))
    wavesurfer.on('pause', () => setIsPlaying(false))

    wavesurfer.on('click', (relativeX) => {
      if (!readOnly && !isAddingNote) {
        const clickTime = relativeX * wavesurfer.getDuration()
        setSelectedTimestamp(clickTime)
        setIsAddingNote(true)
      }
    })

    wavesurferRef.current = wavesurfer

    return () => {
      wavesurfer.destroy()
    }
  }, [audioUrl, readOnly, isAddingNote])

  const togglePlayPause = useCallback(() => {
    wavesurferRef.current?.playPause()
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const addNote = () => {
    if (selectedTimestamp !== null && newNoteText.trim()) {
      const newNote: TrackNote = {
        timestamp: selectedTimestamp,
        text: newNoteText.trim(),
      }
      onNotesChange([...notes, newNote].sort((a, b) => a.timestamp - b.timestamp))
      setNewNoteText('')
      setIsAddingNote(false)
      setSelectedTimestamp(null)
    }
  }

  const removeNote = (index: number) => {
    const newNotes = notes.filter((_, i) => i !== index)
    onNotesChange(newNotes)
  }

  const seekToNote = (timestamp: number) => {
    if (wavesurferRef.current) {
      wavesurferRef.current.seekTo(timestamp / duration)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative glass-card rounded-2xl p-5">
        <div ref={containerRef} className="w-full" />
        
        {/* Note markers */}
        <div className="absolute bottom-14 left-4 right-4 h-4">
          {notes.map((note, index) => (
            <div
              key={index}
              className="absolute -translate-x-1/2 cursor-pointer"
              style={{ left: `${(note.timestamp / duration) * 100}%` }}
              onClick={() => seekToNote(note.timestamp)}
              title={note.text}
            >
              <div className="h-3 w-3 rounded-full bg-accent ring-2 ring-accent/30 shadow-lg shadow-accent/50" />
            </div>
          ))}
        </div>
        
        <div className="mt-4 flex items-center gap-4">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={togglePlayPause}
            className="h-10 w-10"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <span className="text-sm text-muted-foreground font-mono">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          {!readOnly && (
            <span className="ml-auto text-xs text-muted-foreground">
              Click on waveform to add a note
            </span>
          )}
        </div>
      </div>

      {/* Add note dialog */}
      {isAddingNote && selectedTimestamp !== null && (
        <div className="glass-card flex items-center gap-3 rounded-xl p-4">
          <span className="text-sm font-medium">
            Note at {formatTime(selectedTimestamp)}:
          </span>
          <Input
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            placeholder="Enter note text..."
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter') addNote()
              if (e.key === 'Escape') {
                setIsAddingNote(false)
                setSelectedTimestamp(null)
              }
            }}
            autoFocus
          />
          <Button type="button" size="sm" onClick={addNote}>
            <Plus className="mr-1 h-4 w-4" />
            Add
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setIsAddingNote(false)
              setSelectedTimestamp(null)
            }}
          >
            Cancel
          </Button>
        </div>
      )}

      {/* Notes list */}
      {notes.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-foreground">Track Notes</h4>
          <div className="space-y-1">
            {notes.map((note, index) => (
              <div
                key={index}
                className="glass flex items-center gap-3 rounded-xl px-4 py-3"
              >
                <button
                  type="button"
                  onClick={() => seekToNote(note.timestamp)}
                  className="font-mono text-sm text-accent hover:text-accent/80 transition-colors"
                >
                  {formatTime(note.timestamp)}
                </button>
                <span className="flex-1 text-sm text-foreground">{note.text}</span>
                {!readOnly && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeNote(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
