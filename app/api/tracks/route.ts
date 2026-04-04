import { createClient } from '@/lib/supabase/server'
import { type NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const data = await request.json()

    const {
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
    } = data

    // Check if album exists, if not create it
    let { data: album } = await supabase
      .from('albums')
      .select('id')
      .eq('album_number', albumNumber)
      .single()

    if (!album) {
      const { data: newAlbum, error: albumError } = await supabase
        .from('albums')
        .insert({ album_number: albumNumber })
        .select('id')
        .single()

      if (albumError) {
        console.error('Album creation error:', albumError)
        return NextResponse.json({ error: 'Failed to create album' }, { status: 500 })
      }
      album = newAlbum
    }

    // Check if track already exists for this album
    const { data: existingTrack } = await supabase
      .from('tracks')
      .select('id')
      .eq('album_id', album.id)
      .eq('track_number', trackNumber)
      .eq('is_archived', false)
      .single()

    if (existingTrack) {
      return NextResponse.json({ 
        error: 'Track already exists. Use update instead.',
        existingTrackId: existingTrack.id 
      }, { status: 409 })
    }

    // Create the track
    const { data: track, error: trackError } = await supabase
      .from('tracks')
      .insert({
        album_id: album.id,
        track_number: trackNumber,
        track_title: trackTitle,
        title_type: titleType,
        audio_pathname: audioPathname,
        audio_url: audioUrl,
        key_signature: keySignature,
        bpm: bpm ? parseInt(bpm) : null,
        time_signature: timeSignature,
        commentary,
        guitar_tuning: guitarTuning,
        bass_tuning: bassTuning,
      })
      .select('id')
      .single()

    if (trackError) {
      console.error('Track creation error:', trackError)
      return NextResponse.json({ error: 'Failed to create track' }, { status: 500 })
    }

    // Add track notes if any
    if (trackNotes && trackNotes.length > 0) {
      const notesWithTrackId = trackNotes.map((note: { timestamp: number; text: string }) => ({
        track_id: track.id,
        timestamp_seconds: note.timestamp,
        note_text: note.text,
      }))

      await supabase.from('track_notes').insert(notesWithTrackId)
    }

    return NextResponse.json({ 
      success: true, 
      trackId: track.id,
      albumId: album.id 
    })
  } catch (error) {
    console.error('Track submission error:', error)
    return NextResponse.json({ error: 'Failed to submit track' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: albums, error } = await supabase
      .from('albums')
      .select(`
        *,
        tracks (
          *,
          track_notes (*)
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Fetch error:', error)
      return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 })
    }

    return NextResponse.json({ albums })
  } catch (error) {
    console.error('Fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
