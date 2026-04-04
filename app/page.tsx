import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FileText, Disc, Music, ArrowRight, Waves, Guitar, Mic2, Archive } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center">
          <div className="mb-8 flex justify-center">
            <div className="glass-card glow-primary flex h-24 w-24 items-center justify-center rounded-3xl">
              <Music className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Music Track Datasheet System
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
            Collect and organize track data with audio analysis, waveform visualization, 
            tuning charts, and commentary. Generate HTML datasheets for your albums.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/form">
              <Button size="lg" className="gap-2 glow-primary">
                <FileText className="h-5 w-5" />
                New Track Entry
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/datasheets">
              <Button size="lg" variant="outline" className="gap-2 glass border-border/50">
                <Disc className="h-5 w-5" />
                View Datasheets
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Features</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Waves className="h-6 w-6" />}
              title="Audio Analysis"
              description="Automatic detection of key signature, BPM, and time signature from uploaded M4A files."
            />
            <FeatureCard
              icon={<Music className="h-6 w-6" />}
              title="Waveform Visualization"
              description="Interactive waveform display with the ability to add timestamped notes at any point."
            />
            <FeatureCard
              icon={<Guitar className="h-6 w-6" />}
              title="Tuning Charts"
              description="Guitar and bass tuning reference charts with common tuning presets."
            />
            <FeatureCard
              icon={<Mic2 className="h-6 w-6" />}
              title="Voice Dictation"
              description="Hands-free commentary input using speech recognition for detailed track notes."
            />
            <FeatureCard
              icon={<Archive className="h-6 w-6" />}
              title="Version Archive"
              description="Track updates automatically archive previous versions for reference."
            />
            <FeatureCard
              icon={<Disc className="h-6 w-6" />}
              title="Album Organization"
              description="Tracks are automatically grouped by album number for easy navigation."
            />
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="border-t border-border/50 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-4 text-2xl font-bold text-foreground">Get Started</h2>
          <p className="mb-10 text-muted-foreground">
            Create your first track datasheet in minutes
          </p>
          <div className="mx-auto max-w-md">
            <div className="glass-card rounded-2xl p-6">
              <div className="space-y-4 text-left">
                <Step number={1} text="Enter album and track information" />
                <Step number={2} text="Upload an M4A audio file for analysis" />
                <Step number={3} text="Review waveform and add notes if needed" />
                <Step number={4} text="Set instrument tunings and add commentary" />
                <Step number={5} text="Submit to create the datasheet" />
              </div>
            </div>
          </div>
          <Link href="/form" className="mt-10 inline-block">
            <Button size="lg" className="glow-primary">
              Start Creating
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="glass-card rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:glow-accent">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mb-2 font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-medium text-primary ring-2 ring-primary/30">
        {number}
      </span>
      <span className="text-foreground">{text}</span>
    </div>
  )
}
