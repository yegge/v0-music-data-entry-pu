'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlbumDatasheet, type Album } from '@/components/album-datasheet'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Plus, Disc, RefreshCw } from 'lucide-react'
import { Toaster } from 'sonner'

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

export default function DatasheetsPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [archiveData, setArchiveData] = useState<Record<string, ArchivedTrack[]>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/tracks')
      if (!response.ok) {
        throw new Error('Failed to fetch data')
      }
      
      const data = await response.json()
      setAlbums(data.albums || [])

      // Fetch archive data for each track
      const archivePromises = (data.albums || []).flatMap((album: Album) =>
        album.tracks.map(async (track) => {
          try {
            const archiveResponse = await fetch(`/api/tracks/${track.id}`)
            if (archiveResponse.ok) {
              const archiveData = await archiveResponse.json()
              return { trackId: track.id, archive: archiveData.archive || [] }
            }
          } catch {
            // Ignore errors for individual track archive fetches
          }
          return { trackId: track.id, archive: [] }
        })
      )

      const archiveResults = await Promise.all(archivePromises)
      const archiveMap: Record<string, ArchivedTrack[]> = {}
      archiveResults.forEach(({ trackId, archive }) => {
        archiveMap[trackId] = archive
      })
      setArchiveData(archiveMap)
    } catch (err) {
      console.error('Fetch error:', err)
      setError('Failed to load datasheets')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <main className="min-h-screen bg-background">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Datasheets</h1>
            <p className="text-sm text-muted-foreground">
              View all album and track datasheets
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={fetchData} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Link href="/form">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Track
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto max-w-5xl px-4 py-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Spinner className="h-8 w-8" />
            <p className="mt-4 text-muted-foreground">Loading datasheets...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" className="mt-4" onClick={fetchData}>
              Try Again
            </Button>
          </div>
        ) : albums.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Disc className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mt-4 text-lg font-medium text-foreground">No datasheets yet</h2>
            <p className="mt-1 text-muted-foreground">
              Submit a track to create your first datasheet
            </p>
            <Link href="/form" className="mt-4">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create First Track
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Album Index */}
            <nav className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold text-foreground">Quick Navigation</h2>
              <div className="flex flex-wrap gap-2">
                {albums.map((album) => (
                  <a
                    key={album.id}
                    href={`#album-${album.album_number}`}
                    className="rounded-md border border-border bg-muted/50 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    Album {album.album_number}
                    <span className="ml-1 text-muted-foreground">
                      ({album.tracks.filter((t) => !t.is_archived).length})
                    </span>
                  </a>
                ))}
              </div>
            </nav>

            {/* Album Datasheets */}
            {albums.map((album) => (
              <section key={album.id} id={`album-${album.album_number}`}>
                <AlbumDatasheet 
                  album={album} 
                  archiveData={archiveData}
                  onUpdate={fetchData}
                />
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
