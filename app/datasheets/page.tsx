'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlbumDatasheet, type Album } from '@/components/album-datasheet'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Plus, Disc, RefreshCw, Music } from 'lucide-react'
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
    <main className="min-h-screen">
      <Toaster position="top-right" theme="dark" />
      
      {/* Header */}
      <header className="glass border-b border-border/50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Music className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Datasheets</h1>
              <p className="text-sm text-muted-foreground">
                View all album and track datasheets
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={fetchData} disabled={isLoading} className="glass border-border/50">
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Link href="/form">
              <Button className="glow-primary">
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
          <div className="glass-card flex flex-col items-center justify-center rounded-2xl py-20">
            <Spinner className="h-8 w-8 text-primary" />
            <p className="mt-4 text-muted-foreground">Loading datasheets...</p>
          </div>
        ) : error ? (
          <div className="glass-card flex flex-col items-center justify-center rounded-2xl py-20">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" className="mt-4 glass" onClick={fetchData}>
              Try Again
            </Button>
          </div>
        ) : albums.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center rounded-2xl py-20">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50">
              <Disc className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="mt-6 text-lg font-medium text-foreground">No datasheets yet</h2>
            <p className="mt-2 text-muted-foreground">
              Submit a track to create your first datasheet
            </p>
            <Link href="/form" className="mt-6">
              <Button className="glow-primary">
                <Plus className="mr-2 h-4 w-4" />
                Create First Track
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Album Index */}
            <nav className="glass-card rounded-2xl p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Quick Navigation</h2>
              <div className="flex flex-wrap gap-2">
                {albums.map((album) => (
                  <a
                    key={album.id}
                    href={`#album-${album.album_number}`}
                    className="glass rounded-lg px-4 py-2 text-sm font-medium transition-all hover:bg-primary/10 hover:text-primary"
                  >
                    Album {album.album_number}
                    <span className="ml-2 text-muted-foreground">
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
