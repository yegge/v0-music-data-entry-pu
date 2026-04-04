'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { WaveformPlayer, type TrackNote } from '@/components/waveform-player'
import { TuningChart } from '@/components/tuning-chart'
import { analyzeAudio, type AudioAnalysisResult } from '@/lib/audio-analyzer'
import { Upload, Music, FileAudio, Mic, MicOff, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

interface TrackFormProps {
  existingTrack?: {
    id: string
    albumNumber: string
    trackNumber: string
    trackTitle: string
    titleType: 'working' | 'official'
    audioPathname?: string
    audioUrl?: string
    keySignature?: string
    bpm?: number
    timeSignature?: string
    commentary?: string
    guitarTuning: string
    bassTuning: string
    trackNotes: TrackNote[]
  }
  onSuccess?: () => void
}

export function TrackForm({ existingTrack, onSuccess }: TrackFormProps) {
  const [albumNumber, setAlbumNumber] = useState(existingTrack?.albumNumber || '')
  const [trackNumber, setTrackNumber] = useState(existingTrack?.trackNumber || '')
  const [trackTitle, setTrackTitle] = useState(existingTrack?.trackTitle || '')
  const [titleType, setTitleType] = useState<'working' | 'official'>(existingTrack?.titleType || 'working')
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [audioPathname, setAudioPathname] = useState(existingTrack?.audioPathname || '')
  const [audioUrl, setAudioUrl] = useState(existingTrack?.audioUrl || '')
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [keySignature, setKeySignature] = useState(existingTrack?.keySignature || '')
  const [bpm, setBpm] = useState(existingTrack?.bpm?.toString() || '')
  const [timeSignature, setTimeSignature] = useState(existingTrack?.timeSignature || '')
  const [commentary, setCommentary] = useState(existingTrack?.commentary || '')
  const [guitarTuning, setGuitarTuning] = useState(existingTrack?.guitarTuning || 'Standard')
  const [bassTuning, setBassTuning] = useState(existingTrack?.bassTuning || 'Standard')
  const [trackNotes, setTrackNotes] = useState<TrackNote[]>(existingTrack?.trackNotes || [])
  
  const [isUploading, setIsUploading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Set up preview URL for existing tracks
  useEffect(() => {
    if (existingTrack?.audioPathname) {
      setPreviewUrl(`/api/audio?pathname=${encodeURIComponent(existingTrack.audioPathname)}`)
    }
  }, [existingTrack?.audioPathname])

  // Set up speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || (window as unknown as { webkitSpeechRecognition: typeof window.SpeechRecognition }).webkitSpeechRecognition
      const recognitionInstance = new SpeechRecognition()
      recognitionInstance.continuous = true
      recognitionInstance.interimResults = true
      recognitionInstance.lang = 'en-US'
      
      recognitionInstance.onresult = (event) => {
        let transcript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript
        }
        setCommentary((prev) => prev + transcript)
      }
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsRecording(false)
      }
      
      recognitionInstance.onend = () => {
        setIsRecording(false)
      }
      
      setRecognition(recognitionInstance)
    }
  }, [])

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.name.endsWith('.m4a') && !file.type.includes('audio/mp4') && !file.type.includes('audio/x-m4a')) {
      toast.error('Please select an M4A audio file')
      return
    }

    setAudioFile(file)
    
    // Create local preview URL
    const localUrl = URL.createObjectURL(file)
    setPreviewUrl(localUrl)

    // Upload the file
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      
      if (!response.ok) {
        throw new Error('Upload failed')
      }
      
      const data = await response.json()
      setAudioPathname(data.pathname)
      setAudioUrl(data.url)
      
      toast.success('Audio file uploaded successfully')
      
      // Analyze the audio
      setIsAnalyzing(true)
      try {
        const analysis: AudioAnalysisResult = await analyzeAudio(file)
        setKeySignature(analysis.keySignature)
        setBpm(analysis.bpm.toString())
        setTimeSignature(analysis.timeSignature)
        toast.success('Audio analysis complete')
      } catch (analysisError) {
        console.error('Analysis error:', analysisError)
        toast.error('Audio analysis failed - please enter values manually')
      } finally {
        setIsAnalyzing(false)
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Failed to upload audio file')
    } finally {
      setIsUploading(false)
    }
  }

  const toggleDictation = () => {
    if (!recognition) {
      toast.error('Speech recognition is not supported in your browser')
      return
    }

    if (isRecording) {
      recognition.stop()
      setIsRecording(false)
    } else {
      recognition.start()
      setIsRecording(true)
      textareaRef.current?.focus()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!albumNumber || !trackNumber || !trackTitle) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    
    try {
      const trackData = {
        albumNumber,
        trackNumber,
        trackTitle,
        titleType,
        audioPathname,
        audioUrl,
        keySignature,
        bpm,
        timeSignature,
        commentary,
        guitarTuning,
        bassTuning,
        trackNotes,
      }

      const url = existingTrack ? `/api/tracks/${existingTrack.id}` : '/api/tracks'
      const method = existingTrack ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trackData),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 409) {
          toast.error(data.error || 'Track already exists')
        } else {
          throw new Error(data.error || 'Failed to save track')
        }
        return
      }

      toast.success(existingTrack ? 'Track updated successfully' : 'Track submitted successfully')
      
      if (!existingTrack) {
        // Reset form for new entries
        setAlbumNumber('')
        setTrackNumber('')
        setTrackTitle('')
        setTitleType('working')
        setAudioFile(null)
        setAudioPathname('')
        setAudioUrl('')
        setPreviewUrl('')
        setKeySignature('')
        setBpm('')
        setTimeSignature('')
        setCommentary('')
        setGuitarTuning('Standard')
        setBassTuning('Standard')
        setTrackNotes([])
      }
      
      onSuccess?.()
    } catch (error) {
      console.error('Submit error:', error)
      toast.error('Failed to save track')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Album and Track Info */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="albumNumber">Album Number *</Label>
          <Input
            id="albumNumber"
            value={albumNumber}
            onChange={(e) => setAlbumNumber(e.target.value)}
            placeholder="e.g., ALB001"
            required
            disabled={!!existingTrack}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="trackNumber">Track Number *</Label>
          <Input
            id="trackNumber"
            value={trackNumber}
            onChange={(e) => setTrackNumber(e.target.value)}
            placeholder="e.g., 01"
            required
            disabled={!!existingTrack}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="trackTitle">Track Title *</Label>
          <Input
            id="trackTitle"
            value={trackTitle}
            onChange={(e) => setTrackTitle(e.target.value)}
            placeholder="Enter track title"
            required
          />
        </div>
      </div>

      {/* Title Type */}
      <div className="space-y-2">
        <Label>Title Type</Label>
        <RadioGroup
          value={titleType}
          onValueChange={(value) => setTitleType(value as 'working' | 'official')}
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="working" id="working" />
            <Label htmlFor="working" className="font-normal cursor-pointer">
              Working Title
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="official" id="official" />
            <Label htmlFor="official" className="font-normal cursor-pointer">
              Official Title
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* File Upload */}
      <div className="space-y-2">
        <Label>Audio File (M4A only)</Label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="glass-card flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/50 p-10 transition-all hover:border-primary/50 hover:glow-accent"
        >
          {isUploading ? (
            <>
              <Spinner className="h-8 w-8" />
              <span className="text-sm text-muted-foreground">Uploading...</span>
            </>
          ) : audioFile || previewUrl ? (
            <>
              <FileAudio className="h-8 w-8 text-chart-1" />
              <span className="text-sm font-medium">{audioFile?.name || 'Audio file loaded'}</span>
              <span className="text-xs text-muted-foreground">Click to change file</span>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Click to upload M4A audio file
              </span>
            </>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".m4a,audio/mp4,audio/x-m4a"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Waveform Display */}
      {previewUrl && (
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Music className="h-4 w-4" />
            Waveform
          </Label>
          <WaveformPlayer
            audioUrl={previewUrl}
            notes={trackNotes}
            onNotesChange={setTrackNotes}
          />
        </div>
      )}

      {/* Audio Analysis Results */}
      {(keySignature || bpm || timeSignature || isAnalyzing) && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-semibold text-foreground flex items-center gap-2">
            {isAnalyzing && <Spinner className="h-4 w-4" />}
            Audio Analysis
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="keySignature" className="text-xs text-muted-foreground">
                Key Signature
              </Label>
              <Input
                id="keySignature"
                value={keySignature}
                onChange={(e) => setKeySignature(e.target.value)}
                placeholder="e.g., C Major"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bpm" className="text-xs text-muted-foreground">
                BPM
              </Label>
              <Input
                id="bpm"
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                placeholder="e.g., 120"
                type="number"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="timeSignature" className="text-xs text-muted-foreground">
                Time Signature
              </Label>
              <Input
                id="timeSignature"
                value={timeSignature}
                onChange={(e) => setTimeSignature(e.target.value)}
                placeholder="e.g., 4/4"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tuning Chart */}
      <TuningChart
        guitarTuning={guitarTuning}
        bassTuning={bassTuning}
        onGuitarTuningChange={setGuitarTuning}
        onBassTuningChange={setBassTuning}
      />

      {/* Commentary */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="commentary">Commentary</Label>
          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'outline'}
            size="sm"
            onClick={toggleDictation}
            className="flex items-center gap-1"
          >
            {isRecording ? (
              <>
                <MicOff className="h-4 w-4" />
                Stop Dictation
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                Start Dictation
              </>
            )}
          </Button>
        </div>
        <Textarea
          ref={textareaRef}
          id="commentary"
          value={commentary}
          onChange={(e) => setCommentary(e.target.value)}
          placeholder="Enter commentary about this track... Use dictation for hands-free input."
          rows={6}
          className="resize-none"
        />
        {isRecording && (
          <div className="flex items-center gap-2 text-sm text-chart-1">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-chart-1 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-chart-1" />
            </span>
            Listening...
          </div>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting || isUploading || isAnalyzing}
      >
        {isSubmitting ? (
          <>
            <Spinner className="mr-2 h-4 w-4" />
            {existingTrack ? 'Updating Track...' : 'Submitting Track...'}
          </>
        ) : existingTrack ? (
          'Update Track'
        ) : (
          'Submit Track'
        )}
      </Button>

      {existingTrack && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <AlertCircle className="h-4 w-4" />
          Updating will archive the previous version
        </p>
      )}
    </form>
  )
}
