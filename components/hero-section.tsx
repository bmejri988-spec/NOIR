export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_49.5%,var(--border)_49.5%,var(--border)_50.5%,transparent_50.5%)] bg-size-[120px_100%] opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="space-y-8">
          <p className="text-sm font-medium tracking-[0.4em] uppercase text-primary">
            New Collection 2026
          </p>

          <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-light tracking-tight text-foreground text-balance">
            Redefine Your
            <br />
            <span className="italic">Presence</span>
          </h1>

          <p className="mx-auto max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            Minimal luxury streetwear for the modern individual. Crafted with
            precision, designed for those who stand apart.
          </p>
        </div>
      </div>
    </section>
  );
}
