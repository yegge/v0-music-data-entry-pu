'use client'

import { TrackForm } from '@/components/track-form'
import { Button } from '@/components/ui/button'
import { FileText } from 'lucide-react'
import Link from 'next/link'
import { Toaster } from 'sonner'

export default function FormPage() {
  return (
    <main className="min-h-screen bg-background">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Track Entry Form</h1>
            <p className="text-sm text-muted-foreground">
              Enter track data to create a datasheet
            </p>
          </div>
          <Link href="/datasheets">
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              View Datasheets
            </Button>
          </Link>
        </div>
      </header>

      {/* Form */}
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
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
