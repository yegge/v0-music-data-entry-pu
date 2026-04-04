-- Albums table
CREATE TABLE IF NOT EXISTS albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_number TEXT NOT NULL UNIQUE,
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tracks table
CREATE TABLE IF NOT EXISTS tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
  track_number TEXT NOT NULL,
  track_title TEXT NOT NULL,
  title_type TEXT NOT NULL CHECK (title_type IN ('working', 'official')),
  audio_url TEXT,
  audio_pathname TEXT,
  key_signature TEXT,
  bpm INTEGER,
  time_signature TEXT,
  commentary TEXT,
  guitar_tuning TEXT DEFAULT 'Standard',
  bass_tuning TEXT DEFAULT 'Standard',
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(album_id, track_number, is_archived)
);

-- Track notes for waveform annotations
CREATE TABLE IF NOT EXISTS track_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  timestamp_seconds FLOAT NOT NULL,
  note_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Track archive for storing previous versions
CREATE TABLE IF NOT EXISTS track_archive (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_track_id UUID NOT NULL,
  album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
  track_number TEXT NOT NULL,
  track_title TEXT NOT NULL,
  title_type TEXT NOT NULL,
  audio_url TEXT,
  audio_pathname TEXT,
  key_signature TEXT,
  bpm INTEGER,
  time_signature TEXT,
  commentary TEXT,
  guitar_tuning TEXT,
  bass_tuning TEXT,
  archived_at TIMESTAMPTZ DEFAULT NOW(),
  original_created_at TIMESTAMPTZ,
  original_updated_at TIMESTAMPTZ
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_tracks_album_id ON tracks(album_id);
CREATE INDEX IF NOT EXISTS idx_tracks_archived ON tracks(is_archived);
CREATE INDEX IF NOT EXISTS idx_track_notes_track_id ON track_notes(track_id);
CREATE INDEX IF NOT EXISTS idx_track_archive_album_id ON track_archive(album_id);
CREATE INDEX IF NOT EXISTS idx_track_archive_original_track_id ON track_archive(original_track_id);

-- Disable RLS for simplicity (no auth required for this app)
ALTER TABLE albums DISABLE ROW LEVEL SECURITY;
ALTER TABLE tracks DISABLE ROW LEVEL SECURITY;
ALTER TABLE track_notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE track_archive DISABLE ROW LEVEL SECURITY;
