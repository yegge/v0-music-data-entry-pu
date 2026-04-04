import { createClient } from '@/lib/supabase/server'
import { type NextRequest, NextResponse } from 'next/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const data = await request.json()

    const {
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

    // Get the current track data before archiving
    const { data: currentTrack, error: fetchError } = await supabase
      .from('tracks')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError || !currentTrack) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 })
    }

    // Archive the current version
    const { error: archiveError } = await supabase.from('track_archive').insert({
      original_track_id: currentTrack.id,
      album_id: currentTrack.album_id,
      track_number: currentTrack.track_number,
      track_title: currentTrack.track_title,
      title_type: currentTrack.title_type,
      audio_url: currentTrack.audio_url,
      audio_pathname: currentTrack.audio_pathname,
      key_signature: currentTrack.key_signature,
      bpm: currentTrack.bpm,
      time_signature: currentTrack.time_signature,
      commentary: currentTrack.commentary,
      guitar_tuning: currentTrack.guitar_tuning,
      bass_tuning: currentTrack.bass_tuning,
      original_created_at: currentTrack.created_at,
      original_updated_at: currentTrack.updated_at,
    })

    if (archiveError) {
      console.error('Archive error:', archiveError)
      return NextResponse.json({ error: 'Failed to archive previous version' }, { status: 500 })
    }

    // Update the track
    const { error: updateError } = await supabase
      .from('tracks')
      .update({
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
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      console.error('Update error:', updateError)
      return NextResponse.json({ error: 'Failed to update track' }, { status: 500 })
    }

    // Delete old track notes and add new ones
    await supabase.from('track_notes').delete().eq('track_id', id)

    if (trackNotes && trackNotes.length > 0) {
      const notesWithTrackId = trackNotes.map((note: { timestamp: number; text: string }) => ({
        track_id: id,
        timestamp_seconds: note.timestamp,
        note_text: note.text,
      }))

      await supabase.from('track_notes').insert(notesWithTrackId)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update error:', error)
    return NextResponse.json({ error: 'Failed to update track' }, { status: 500 })
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { data: track, error } = await supabase
      .from('tracks')
      .select(`
        *,
        track_notes (*),
        albums (*)
      `)
      .eq('id', id)
      .single()

    if (error || !track) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 })
    }

    // Get archive history
    const { data: archive } = await supabase
      .from('track_archive')
      .select('*')
      .eq('original_track_id', id)
      .order('archived_at', { ascending: false })

    return NextResponse.json({ track, archive })
  } catch (error) {
    console.error('Fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch track' }, { status: 500 })
  }
}
