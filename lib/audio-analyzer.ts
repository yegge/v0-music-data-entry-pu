// Audio analysis utilities for detecting key, BPM, and time signature

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

export interface AudioAnalysisResult {
  keySignature: string
  bpm: number
  timeSignature: string
}

function correlate(chroma: number[], profile: number[]): number {
  const meanChroma = chroma.reduce((a, b) => a + b, 0) / 12
  const meanProfile = profile.reduce((a, b) => a + b, 0) / 12
  
  let numerator = 0
  let denomChroma = 0
  let denomProfile = 0
  
  for (let i = 0; i < 12; i++) {
    const diffChroma = chroma[i] - meanChroma
    const diffProfile = profile[i] - meanProfile
    numerator += diffChroma * diffProfile
    denomChroma += diffChroma * diffChroma
    denomProfile += diffProfile * diffProfile
  }
  
  return numerator / Math.sqrt(denomChroma * denomProfile)
}

function rotateArray<T>(arr: T[], n: number): T[] {
  const len = arr.length
  n = ((n % len) + len) % len
  return [...arr.slice(n), ...arr.slice(0, n)]
}

function detectKey(audioData: Float32Array, sampleRate: number): string {
  const fftSize = 4096
  const chroma = new Array(12).fill(0)
  
  // Process audio in chunks
  const numChunks = Math.floor(audioData.length / fftSize)
  
  for (let chunk = 0; chunk < Math.min(numChunks, 100); chunk++) {
    const start = chunk * fftSize
    const slice = audioData.slice(start, start + fftSize)
    
    // Simple pitch detection using autocorrelation
    for (let i = 0; i < slice.length; i++) {
      const frequency = (i * sampleRate) / fftSize
      if (frequency > 20 && frequency < 4000) {
        const noteNum = Math.round(12 * Math.log2(frequency / 440) + 69) % 12
        chroma[noteNum] += Math.abs(slice[i])
      }
    }
  }
  
  // Normalize chroma
  const maxChroma = Math.max(...chroma)
  if (maxChroma > 0) {
    for (let i = 0; i < 12; i++) {
      chroma[i] /= maxChroma
    }
  }
  
  // Find best key match
  let bestKey = 'C'
  let bestCorr = -Infinity
  
  for (let i = 0; i < 12; i++) {
    const majorCorr = correlate(chroma, rotateArray(MAJOR_PROFILE, i))
    const minorCorr = correlate(chroma, rotateArray(MINOR_PROFILE, i))
    
    if (majorCorr > bestCorr) {
      bestCorr = majorCorr
      bestKey = NOTE_NAMES[i] + ' Major'
    }
    if (minorCorr > bestCorr) {
      bestCorr = minorCorr
      bestKey = NOTE_NAMES[i] + ' Minor'
    }
  }
  
  return bestKey
}

function detectBPM(audioData: Float32Array, sampleRate: number): number {
  // Onset detection using energy differences
  const frameSize = 1024
  const hopSize = 512
  const energies: number[] = []
  
  for (let i = 0; i < audioData.length - frameSize; i += hopSize) {
    let energy = 0
    for (let j = 0; j < frameSize; j++) {
      energy += audioData[i + j] * audioData[i + j]
    }
    energies.push(energy)
  }
  
  // Calculate onset strength
  const onsets: number[] = []
  for (let i = 1; i < energies.length; i++) {
    const diff = energies[i] - energies[i - 1]
    onsets.push(Math.max(0, diff))
  }
  
  // Autocorrelation to find periodicity
  const minBPM = 60
  const maxBPM = 200
  const minLag = Math.floor((60 / maxBPM) * (sampleRate / hopSize))
  const maxLag = Math.floor((60 / minBPM) * (sampleRate / hopSize))
  
  let bestBPM = 120
  let bestCorr = 0
  
  for (let lag = minLag; lag <= Math.min(maxLag, onsets.length - 1); lag++) {
    let corr = 0
    for (let i = 0; i < onsets.length - lag; i++) {
      corr += onsets[i] * onsets[i + lag]
    }
    
    const bpm = Math.round((60 * sampleRate) / (lag * hopSize))
    if (corr > bestCorr && bpm >= minBPM && bpm <= maxBPM) {
      bestCorr = corr
      bestBPM = bpm
    }
  }
  
  return bestBPM
}

function detectTimeSignature(bpm: number): string {
  // Common time signatures based on feel
  // This is a simplified heuristic - real detection would need more analysis
  if (bpm >= 100 && bpm <= 160) {
    return '4/4'
  } else if (bpm >= 70 && bpm < 100) {
    return '4/4'
  } else if (bpm >= 160 && bpm <= 200) {
    return '4/4'
  } else if (bpm < 70) {
    return '6/8'
  }
  return '4/4'
}

export async function analyzeAudio(audioFile: File): Promise<AudioAnalysisResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer
        const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
        const audioData = audioBuffer.getChannelData(0) // Get first channel
        const sampleRate = audioBuffer.sampleRate
        
        const keySignature = detectKey(audioData, sampleRate)
        const bpm = detectBPM(audioData, sampleRate)
        const timeSignature = detectTimeSignature(bpm)
        
        await audioContext.close()
        
        resolve({
          keySignature,
          bpm,
          timeSignature,
        })
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read audio file'))
    reader.readAsArrayBuffer(audioFile)
  })
}
