'use client'

import { useState } from 'react'
import { TrackDatasheet, type Track } from '@/components/track-datasheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog'
import { TrackForm } from '@/components/track-form'
import { Disc, ChevronDown, ChevronUp, Edit } from 'lucide-react'

export interface Album {
  id: string
  album_number: string
  title?: string
  created_at: string
  updated_at: string
  tracks: Track[]
}

interface ArchivedTrack {
  id: string
  original_track_id: string
  track_number: string
  track_title: string
  title_type: 'working' | 'official'
  audio_pathname?: string
  key_signature?: string
  bpm?: number
  time_signature?: string
  commentary?: string
  guitar_tuning: string
  bass_tuning: string
  archived_at: string
  original_created_at: string
  original_updated_at: string
}

interface AlbumDatasheetProps {
  album: Album
  archiveData?: Record<string, ArchivedTrack[]>
  onUpdate?: () => void
}

export function AlbumDatasheet({ album, archiveData = {}, onUpdate }: AlbumDatasheetProps) {
  const [expandedTracks, setExpandedTracks] = useState<Set<string>>(new Set())
  const [editingTrack, setEditingTrack] = useState<Track | null>(null)
  const [viewingArchive, setViewingArchive] = useState<{ trackId: string; archive: ArchivedTrack[] } | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false)

  const sortedTracks = [...album.tracks]
    .filter((t) => !t.is_archived)
    .sort((a, b) => a.track_number.localeCompare(b.track_number, undefined, { numeric: true }))

  const toggleTrack = (trackId: string) => {
    const newExpanded = new Set(expandedTracks)
    if (newExpanded.has(trackId)) {
      newExpanded.delete(trackId)
    } else {
      newExpanded.add(trackId)
    }
    setExpandedTracks(newExpanded)
  }

  const handleEdit = (track: Track) => {
    setEditingTrack(track)
    setIsEditDialogOpen(true)
  }

  const handleViewArchive = (trackId: string) => {
    const archive = archiveData[trackId] || []
    setViewingArchive({ trackId, archive })
    setIsArchiveDialogOpen(true)
  }

  const handleEditSuccess = () => {
    setIsEditDialogOpen(false)
    setEditingTrack(null)
    onUpdate?.()
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      {/* Album Header */}
      <header className="border-b border-border bg-muted/30 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
            <Disc className="h-8 w-8 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">
                Album {album.album_number}
              </h1>
              <Badge variant="outline">{sortedTracks.length} tracks</Badge>
            </div>
            {album.title && (
              <p className="mt-1 text-muted-foreground">{album.title}</p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              Created: {new Date(album.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </header>

      {/* Tracks List */}
      <div className="divide-y divide-border">
        {sortedTracks.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No tracks in this album yet.
          </div>
        ) : (
          sortedTracks.map((track) => {
            const isExpanded = expandedTracks.has(track.id)
            const archiveCount = (archiveData[track.id] || []).length

            return (
              <div key={track.id}>
                {/* Track Header (Collapsed View) */}
                <button
                  type="button"
                  onClick={() => toggleTrack(track.id)}
                  className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-mono text-sm font-medium text-primary">
                      {track.track_number}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {track.track_title}
                        </span>
                        <Badge 
                          variant={track.title_type === 'official' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {track.title_type}
                        </Badge>
                        {archiveCount > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {archiveCount} revision{archiveCount !== 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                        {track.key_signature && <span>{track.key_signature}</span>}
                        {track.bpm && <span>{track.bpm} BPM</span>}
                        {track.time_signature && <span>{track.time_signature}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEdit(track)
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {/* Track Expanded View */}
                {isExpanded && (
                  <div className="border-t border-border bg-background p-4">
                    <TrackDatasheet
                      track={track}
                      albumNumber={album.album_number}
                      showEditButton
                      onEdit={() => handleEdit(track)}
                      onViewArchive={() => handleViewArchive(track.id)}
                      archiveCount={archiveCount}
                    />
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Edit Track Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Track</DialogTitle>
            <DialogDescription>
              Make changes to this track. The previous version will be archived.
            </DialogDescription>
          </DialogHeader>
          {editingTrack && (
            <TrackForm
              existingTrack={{
                id: editingTrack.id,
                albumNumber: album.album_number,
                trackNumber: editingTrack.track_number,
                trackTitle: editingTrack.track_title,
                titleType: editingTrack.title_type,
                audioPathname: editingTrack.audio_pathname,
                audioUrl: editingTrack.audio_url,
                keySignature: editingTrack.key_signature,
                bpm: editingTrack.bpm,
                timeSignature: editingTrack.time_signature,
                commentary: editingTrack.commentary,
                guitarTuning: editingTrack.guitar_tuning,
                bassTuning: editingTrack.bass_tuning,
                trackNotes: (editingTrack.track_notes || []).map((n) => ({
                  timestamp: n.timestamp_seconds,
                  text: n.note_text,
                })),
              }}
              onSuccess={handleEditSuccess}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Archive Dialog */}
      <Dialog open={isArchiveDialogOpen} onOpenChange={setIsArchiveDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Track Archive</DialogTitle>
            <DialogDescription>
              Previous versions of this track
            </DialogDescription>
          </DialogHeader>
          {viewingArchive && (
            <div className="space-y-4">
              {viewingArchive.archive.length === 0 ? (
                <p className="text-center text-muted-foreground">No archived versions</p>
              ) : (
                viewingArchive.archive.map((archived, index) => (
                  <div key={archived.id} className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <Badge variant="outline">Version {viewingArchive.archive.length - index}</Badge>
                      <span className="text-xs text-muted-foreground">
                        Archived: {new Date(archived.archived_at).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="font-medium">{archived.track_title}</h4>
                    <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
                      {archived.key_signature && <span>Key: {archived.key_signature}</span>}
                      {archived.bpm && <span>BPM: {archived.bpm}</span>}
                      {archived.time_signature && <span>Time: {archived.time_signature}</span>}
                    </div>
                    {archived.commentary && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                        {archived.commentary}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
