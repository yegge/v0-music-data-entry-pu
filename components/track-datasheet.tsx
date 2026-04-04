'use client'

import { WaveformPlayer, type TrackNote } from '@/components/waveform-player'
import { TuningChart } from '@/components/tuning-chart'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Music, Clock, Hash, Gauge, Edit, History } from 'lucide-react'

export interface Track {
  id: string
  track_number: string
  track_title: string
  title_type: 'working' | 'official'
  audio_pathname?: string
  audio_url?: string
  key_signature?: string
  bpm?: number
  time_signature?: string
  commentary?: string
  guitar_tuning: string
  bass_tuning: string
  is_archived?: boolean
  created_at: string
  updated_at: string
  track_notes?: Array<{
    id: string
    timestamp_seconds: number
    note_text: string
  }>
}

interface TrackDatasheetProps {
  track: Track
  albumNumber: string
  showEditButton?: boolean
  onEdit?: () => void
  onViewArchive?: () => void
  archiveCount?: number
}

export function TrackDatasheet({ 
  track, 
  albumNumber, 
  showEditButton = false,
  onEdit,
  onViewArchive,
  archiveCount = 0
}: TrackDatasheetProps) {
  const trackNotes: TrackNote[] = (track.track_notes || []).map((note) => ({
    timestamp: note.timestamp_seconds,
    text: note.note_text,
  }))

  const audioUrl = track.audio_pathname 
    ? `/api/audio?pathname=${encodeURIComponent(track.audio_pathname)}`
    : null

  return (
    <article className="rounded-lg border border-border bg-card">
      {/* Header */}
      <header className="border-b border-border p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-muted-foreground">
                {albumNumber} - Track {track.track_number}
              </span>
              <Badge variant={track.title_type === 'official' ? 'default' : 'secondary'}>
                {track.title_type === 'official' ? 'Official' : 'Working'} Title
              </Badge>
            </div>
            <h2 className="mt-1 text-xl font-semibold text-foreground">
              {track.track_title}
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            {archiveCount > 0 && onViewArchive && (
              <Button variant="outline" size="sm" onClick={onViewArchive}>
                <History className="mr-1 h-4 w-4" />
                Archive ({archiveCount})
              </Button>
            )}
            {showEditButton && onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="mr-1 h-4 w-4" />
                Update
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Audio Section */}
      {audioUrl && (
        <section className="border-b border-border p-4">
          <div className="mb-3 flex items-center gap-2">
            <Music className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-medium text-foreground">Audio</h3>
          </div>
          <WaveformPlayer
            audioUrl={audioUrl}
            notes={trackNotes}
            onNotesChange={() => {}}
            readOnly
          />
        </section>
      )}

      {/* Analysis Section */}
      {(track.key_signature || track.bpm || track.time_signature) && (
        <section className="border-b border-border p-4">
          <h3 className="mb-3 text-sm font-medium text-foreground">Audio Analysis</h3>
          <div className="flex flex-wrap gap-4">
            {track.key_signature && (
              <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2">
                <Hash className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Key</div>
                  <div className="font-medium">{track.key_signature}</div>
                </div>
              </div>
            )}
            {track.bpm && (
              <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2">
                <Gauge className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">BPM</div>
                  <div className="font-medium">{track.bpm}</div>
                </div>
              </div>
            )}
            {track.time_signature && (
              <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Time</div>
                  <div className="font-medium">{track.time_signature}</div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tuning Section */}
      <section className="border-b border-border p-4">
        <TuningChart
          guitarTuning={track.guitar_tuning || 'Standard'}
          bassTuning={track.bass_tuning || 'Standard'}
          onGuitarTuningChange={() => {}}
          onBassTuningChange={() => {}}
          readOnly
        />
      </section>

      {/* Commentary Section */}
      {track.commentary && (
        <section className="border-b border-border p-4">
          <h3 className="mb-2 text-sm font-medium text-foreground">Commentary</h3>
          <div className="whitespace-pre-wrap rounded-md bg-muted/30 p-3 text-sm text-foreground">
            {track.commentary}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Created: {new Date(track.created_at).toLocaleString()}</span>
          <span>Updated: {new Date(track.updated_at).toLocaleString()}</span>
        </div>
      </footer>
    </article>
  )
}
