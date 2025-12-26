import { createFileRoute, Link } from '@tanstack/react-router';
import { comparisons, devgrowth } from '../../data/comparisons';
import { Navigation, Footer } from '../../components/landing';

export const Route = createFileRoute('/compare/')({
  component: CompareIndex,
  head: () => ({
    meta: [
      { title: 'DevGrowth Comparisons | vs Notion, Jasper, Linear & More' },
      { 
        name: 'description', 
        content: 'Compare DevGrowth with popular marketing and productivity tools. See how we stack up against Notion, Jasper, Linear, Monday.com and more for solopreneur marketing.' 
      },
      { name: 'keywords', content: 'devgrowth comparison, notion alternative, jasper alternative, marketing tool comparison, solopreneur tools' },
      { property: 'og:title', content: 'DevGrowth Comparisons | Find Your Perfect Tool' },
      { property: 'og:description', content: 'Compare DevGrowth with popular marketing and productivity tools.' },
    ],
  }),
});

function CompareIndex() {
  return (
    <>
    <Navigation />
    <div className="min-h-screen bg-dracula-background pt-16">
      {/* Hero */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-dracula-purple/10 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-dracula-foreground">How DevGrowth Compares to</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-dracula-purple to-dracula-pink">
              Popular Tools
            </span>
          </h1>
          <p className="text-xl text-dracula-comment max-w-3xl mx-auto">
            Honest comparisons to help you choose the right tool for your solopreneur journey.
          </p>
        </div>
      </section>
      
      {/* DevGrowth Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="p-8 bg-gradient-to-br from-dracula-purple/20 to-dracula-pink/10 rounded-2xl border border-dracula-purple/30">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-dracula-purple to-dracula-pink flex items-center justify-center text-white font-bold text-xl">
                  D
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-dracula-foreground">{devgrowth.name}</h2>
                  <p className="text-dracula-comment">{devgrowth.tagline}</p>
                </div>
              </div>
              <p className="text-dracula-comment mb-6">
                {devgrowth.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {devgrowth.features.filter(f => f.available).map(f => (
                  <span key={f.name} className="px-3 py-1 text-sm rounded-full bg-dracula-green/20 text-dracula-green">
                    ✓ {f.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="md:w-64 flex flex-col justify-center">
              <div className="p-6 bg-dracula-background rounded-xl border border-dracula-purple/20">
                <p className="text-sm text-dracula-comment mb-2">Starting at</p>
                <p className="text-3xl font-bold text-dracula-foreground mb-2">Free</p>
                <p className="text-sm text-dracula-comment mb-4">No credit card required</p>
                <Link
                  to="/tools"
                  className="block w-full py-3 text-center bg-gradient-to-r from-dracula-purple to-dracula-pink text-dracula-foreground font-medium rounded-lg hover:opacity-90 transition-opacity"
                >
                  Try Free Tools
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Comparison Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="text-2xl font-bold text-dracula-foreground mb-8 text-center">
          Compare With Popular Alternatives
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {comparisons.map((comparison) => (
            <Link
              key={comparison.slug}
              to="/compare/$slug"
              params={{ slug: comparison.slug }}
              className="group block p-6 bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20 hover:border-dracula-purple/50 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-dracula-purple to-dracula-pink flex items-center justify-center text-white font-bold">
                  D
                </div>
                <span className="text-dracula-comment">vs</span>
                <div className="w-10 h-10 rounded-lg bg-dracula-currentLine flex items-center justify-center text-dracula-foreground font-bold">
                  {comparison.product2.name.charAt(0)}
                </div>
              </div>
              
              <h3 className="text-lg font-semibold text-dracula-foreground group-hover:text-dracula-purple transition-colors mb-2">
                DevGrowth vs {comparison.product2.name}
              </h3>
              
              <p className="text-sm text-dracula-comment mb-4">
                {comparison.product2.tagline}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-dracula-purple/10">
                <span className="text-xs text-dracula-comment">
                  {comparison.category}
                </span>
                <span className="text-sm text-dracula-purple group-hover:text-dracula-pink transition-colors flex items-center gap-1">
                  Compare
                  <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      
      {/* Why Compare CTA */}
      <section className="bg-dracula-currentLine/30 border-t border-dracula-purple/20 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-dracula-foreground mb-4">
            Not Sure Which Tool Is Right for You?
          </h2>
          <p className="text-dracula-comment mb-8">
            Try our free tools and see how DevGrowth can help your solopreneur journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/tools"
              className="px-6 py-3 bg-gradient-to-r from-dracula-purple to-dracula-pink text-dracula-foreground font-medium rounded-lg hover:opacity-90 transition-opacity"
            >
              Explore Free Tools
            </Link>
            <Link
              to="/guides"
              className="px-6 py-3 bg-dracula-currentLine text-dracula-foreground font-medium rounded-lg border border-dracula-purple/30 hover:border-dracula-purple/50 transition-colors"
            >
              Read Marketing Guides
            </Link>
          </div>
        </div>
      </section>
    </div>
    <Footer />
    </>
  );
}
