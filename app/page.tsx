import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FileText, Disc, Music, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
              <Music className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Music Track Datasheet System
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Collect and organize track data with audio analysis, waveform visualization, 
            tuning charts, and commentary. Generate HTML datasheets for your albums.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/form">
              <Button size="lg" className="gap-2">
                <FileText className="h-5 w-5" />
                New Track Entry
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/datasheets">
              <Button size="lg" variant="outline" className="gap-2">
                <Disc className="h-5 w-5" />
                View Datasheets
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-8 text-center text-2xl font-bold text-foreground">Features</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              title="Audio Analysis"
              description="Automatic detection of key signature, BPM, and time signature from uploaded M4A files."
            />
            <FeatureCard
              title="Waveform Visualization"
              description="Interactive waveform display with the ability to add timestamped notes at any point."
            />
            <FeatureCard
              title="Tuning Charts"
              description="Guitar and bass tuning reference charts with common tuning presets."
            />
            <FeatureCard
              title="Voice Dictation"
              description="Hands-free commentary input using speech recognition for detailed track notes."
            />
            <FeatureCard
              title="Version Archive"
              description="Track updates automatically archive previous versions for reference."
            />
            <FeatureCard
              title="Album Organization"
              description="Tracks are automatically grouped by album number for easy navigation."
            />
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="border-t border-border bg-card py-16">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-4 text-2xl font-bold text-foreground">Get Started</h2>
          <p className="mb-6 text-muted-foreground">
            Create your first track datasheet in minutes
          </p>
          <div className="mx-auto max-w-md space-y-4 text-left">
            <Step number={1} text="Enter album and track information" />
            <Step number={2} text="Upload an M4A audio file for analysis" />
            <Step number={3} text="Review waveform and add notes if needed" />
            <Step number={4} text="Set instrument tunings and add commentary" />
            <Step number={5} text="Submit to create the datasheet" />
          </div>
          <Link href="/form" className="mt-8 inline-block">
            <Button size="lg">
              Start Creating
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  )
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h3 className="mb-2 font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
        {number}
      </span>
      <span className="text-foreground">{text}</span>
    </div>
  )
}
