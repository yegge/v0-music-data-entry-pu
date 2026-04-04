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
    <article className="glass rounded-2xl overflow-hidden">
      {/* Header */}
      <header className="border-b border-border/30 p-5">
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
        <section className="border-b border-border/30 p-5">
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
        <section className="border-b border-border/30 p-5">
          <h3 className="mb-4 text-sm font-medium text-foreground">Audio Analysis</h3>
          <div className="flex flex-wrap gap-3">
            {track.key_signature && (
              <div className="glass flex items-center gap-3 rounded-xl px-4 py-3">
                <Hash className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-xs text-muted-foreground">Key</div>
                  <div className="font-semibold">{track.key_signature}</div>
                </div>
              </div>
            )}
            {track.bpm && (
              <div className="glass flex items-center gap-3 rounded-xl px-4 py-3">
                <Gauge className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-xs text-muted-foreground">BPM</div>
                  <div className="font-semibold">{track.bpm}</div>
                </div>
              </div>
            )}
            {track.time_signature && (
              <div className="glass flex items-center gap-3 rounded-xl px-4 py-3">
                <Clock className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-xs text-muted-foreground">Time</div>
                  <div className="font-semibold">{track.time_signature}</div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tuning Section */}
      <section className="border-b border-border/30 p-5">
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
        <section className="border-b border-border/30 p-5">
          <h3 className="mb-3 text-sm font-medium text-foreground">Commentary</h3>
          <div className="glass whitespace-pre-wrap rounded-xl p-4 text-sm text-foreground leading-relaxed">
            {track.commentary}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="p-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground bg-white/[0.02] rounded-xl px-4 py-3">
          <span>Created: {new Date(track.created_at).toLocaleString()}</span>
          <span>Updated: {new Date(track.updated_at).toLocaleString()}</span>
        </div>
      </footer>
    </article>
  )
}
