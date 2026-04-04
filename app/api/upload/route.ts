import { put } from '@vercel/blob'
import { type NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type - only accept m4a
    if (!file.type.includes('audio') && !file.name.endsWith('.m4a')) {
      return NextResponse.json({ error: 'Only M4A audio files are accepted' }, { status: 400 })
    }

    // Upload to Vercel Blob with private access
    const blob = await put(`audio/${Date.now()}-${file.name}`, file, {
      access: 'private',
    })

    return NextResponse.json({ 
      pathname: blob.pathname,
      url: blob.url 
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
