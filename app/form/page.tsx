'use client'

import { TrackForm } from '@/components/track-form'
import { Button } from '@/components/ui/button'
import { FileText, Music } from 'lucide-react'
import Link from 'next/link'
import { Toaster } from 'sonner'

export default function FormPage() {
  return (
    <main className="min-h-screen">
      <Toaster position="top-right" theme="dark" />
      
      {/* Header */}
      <header className="glass border-b border-border/50">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Music className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Track Entry Form</h1>
              <p className="text-sm text-muted-foreground">
                Enter track data to create a datasheet
              </p>
            </div>
          </div>
          <Link href="/datasheets">
            <Button variant="outline" className="glass border-border/50">
              <FileText className="mr-2 h-4 w-4" />
              View Datasheets
            </Button>
          </Link>
        </div>
      </header>

      {/* Form */}
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <TrackForm 
            onSuccess={() => {
              // Form handles reset internally
            }}
          />
        </div>
      </div>
    </main>
  )
}
