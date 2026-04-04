'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

const GUITAR_TUNINGS = [
  { name: 'Standard', notes: ['E', 'A', 'D', 'G', 'B', 'E'] },
  { name: 'Drop D', notes: ['D', 'A', 'D', 'G', 'B', 'E'] },
  { name: 'Drop C', notes: ['C', 'G', 'C', 'F', 'A', 'D'] },
  { name: 'Drop B', notes: ['B', 'F#', 'B', 'E', 'G#', 'C#'] },
  { name: 'Drop A', notes: ['A', 'E', 'A', 'D', 'F#', 'B'] },
  { name: 'Open G', notes: ['D', 'G', 'D', 'G', 'B', 'D'] },
  { name: 'Open D', notes: ['D', 'A', 'D', 'F#', 'A', 'D'] },
  { name: 'Open E', notes: ['E', 'B', 'E', 'G#', 'B', 'E'] },
  { name: 'DADGAD', notes: ['D', 'A', 'D', 'G', 'A', 'D'] },
  { name: 'Half Step Down', notes: ['Eb', 'Ab', 'Db', 'Gb', 'Bb', 'Eb'] },
  { name: 'Full Step Down', notes: ['D', 'G', 'C', 'F', 'A', 'D'] },
  { name: 'C Standard', notes: ['C', 'F', 'Bb', 'Eb', 'G', 'C'] },
  { name: 'B Standard', notes: ['B', 'E', 'A', 'D', 'F#', 'B'] },
]

const BASS_TUNINGS = [
  { name: 'Standard', notes: ['E', 'A', 'D', 'G'] },
  { name: 'Drop D', notes: ['D', 'A', 'D', 'G'] },
  { name: 'Drop C', notes: ['C', 'G', 'C', 'F'] },
  { name: 'Drop B', notes: ['B', 'F#', 'B', 'E'] },
  { name: 'Drop A', notes: ['A', 'E', 'A', 'D'] },
  { name: 'Half Step Down', notes: ['Eb', 'Ab', 'Db', 'Gb'] },
  { name: 'Full Step Down', notes: ['D', 'G', 'C', 'F'] },
  { name: 'C Standard', notes: ['C', 'F', 'Bb', 'Eb'] },
  { name: 'B Standard', notes: ['B', 'E', 'A', 'D'] },
  { name: '5-String Standard', notes: ['B', 'E', 'A', 'D', 'G'] },
]

interface TuningChartProps {
  guitarTuning: string
  bassTuning: string
  onGuitarTuningChange: (tuning: string) => void
  onBassTuningChange: (tuning: string) => void
  readOnly?: boolean
}

function TuningDisplay({ 
  label, 
  notes, 
  stringCount 
}: { 
  label: string
  notes: string[]
  stringCount: number 
}) {
  return (
    <div className="space-y-2">
      <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
      <div className="flex gap-1">
        {notes.map((note, index) => (
          <div
            key={index}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-sm font-medium"
          >
            {note}
          </div>
        ))}
        {/* Show empty slots for consistent layout */}
        {Array.from({ length: Math.max(0, stringCount - notes.length) }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-dashed border-border/50"
          />
        ))}
      </div>
      <div className="flex gap-1">
        {notes.map((_, index) => (
          <div key={index} className="w-10 text-center text-xs text-muted-foreground">
            {stringCount === 4 ? index + 1 : notes.length - index}
          </div>
        ))}
      </div>
    </div>
  )
}

export function TuningChart({
  guitarTuning,
  bassTuning,
  onGuitarTuningChange,
  onBassTuningChange,
  readOnly = false,
}: TuningChartProps) {
  const selectedGuitarTuning = GUITAR_TUNINGS.find((t) => t.name === guitarTuning) || GUITAR_TUNINGS[0]
  const selectedBassTuning = BASS_TUNINGS.find((t) => t.name === bassTuning) || BASS_TUNINGS[0]

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Instrument Tuning</h3>
      
      <div className="grid gap-6 md:grid-cols-2">
        {/* Guitar Tuning */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
              <rect x="2" y="6" width="20" height="12" rx="2" />
            </svg>
            <Label className="text-sm font-medium">Guitar</Label>
          </div>
          
          {!readOnly ? (
            <Select value={guitarTuning} onValueChange={onGuitarTuningChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select tuning" />
              </SelectTrigger>
              <SelectContent>
                {GUITAR_TUNINGS.map((tuning) => (
                  <SelectItem key={tuning.name} value={tuning.name}>
                    {tuning.name} ({tuning.notes.join('-')})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="rounded border border-border bg-muted/50 px-3 py-2 text-sm">
              {guitarTuning}
            </div>
          )}
          
          <TuningDisplay 
            label="String notes (low to high)" 
            notes={selectedGuitarTuning.notes} 
            stringCount={6}
          />
        </div>

        {/* Bass Tuning */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 3v18M15 3v18" />
              <rect x="2" y="6" width="20" height="12" rx="2" />
            </svg>
            <Label className="text-sm font-medium">Bass</Label>
          </div>
          
          {!readOnly ? (
            <Select value={bassTuning} onValueChange={onBassTuningChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select tuning" />
              </SelectTrigger>
              <SelectContent>
                {BASS_TUNINGS.map((tuning) => (
                  <SelectItem key={tuning.name} value={tuning.name}>
                    {tuning.name} ({tuning.notes.join('-')})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="rounded border border-border bg-muted/50 px-3 py-2 text-sm">
              {bassTuning}
            </div>
          )}
          
          <TuningDisplay 
            label="String notes (low to high)" 
            notes={selectedBassTuning.notes} 
            stringCount={5}
          />
        </div>
      </div>
    </div>
  )
}

export { GUITAR_TUNINGS, BASS_TUNINGS }
