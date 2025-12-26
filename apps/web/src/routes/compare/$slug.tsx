import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getComparisonBySlug, type Comparison, type ComparisonProduct } from '../../data/comparisons';
import { Navigation, Footer } from '../../components/landing';

export const Route = createFileRoute('/compare/$slug')({
  component: ComparisonPage,
  loader: ({ params }) => {
    const comparison = getComparisonBySlug(params.slug);
    if (!comparison) {
      throw notFound();
    }
    return { comparison };
  },
  head: ({ loaderData }) => {
    const comparison = loaderData?.comparison;
    if (!comparison) {
      return { meta: [{ title: 'Comparison Not Found | DevGrowth' }] };
    }
    return {
      meta: [
        { title: comparison.metaTitle },
        { name: 'description', content: comparison.metaDescription },
        { property: 'og:title', content: comparison.metaTitle },
        { property: 'og:description', content: comparison.metaDescription },
        { property: 'og:type', content: 'article' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [
        { rel: 'canonical', href: `https://devgrowth.app/compare/${comparison.slug}` },
      ],
    };
  },
});

function FeatureComparison({ product1, product2 }: { product1: ComparisonProduct; product2: ComparisonProduct }) {
  // Get all unique features
  const allFeatures = [...new Set([
    ...product1.features.map(f => f.name),
    ...product2.features.map(f => f.name)
  ])];
  
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-dracula-currentLine/50">
            <th className="px-6 py-4 text-left text-sm font-semibold text-dracula-foreground border border-dracula-purple/20">
              Feature
            </th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-dracula-foreground border border-dracula-purple/20">
              <div className="flex items-center justify-center gap-2">
                <div className="w-6 h-6 rounded bg-gradient-to-br from-dracula-purple to-dracula-pink flex items-center justify-center text-white text-xs font-bold">D</div>
                {product1.name}
              </div>
            </th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-dracula-foreground border border-dracula-purple/20">
              <div className="flex items-center justify-center gap-2">
                <div className="w-6 h-6 rounded bg-dracula-currentLine flex items-center justify-center text-dracula-foreground text-xs font-bold">{product2.name.charAt(0)}</div>
                {product2.name}
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          {allFeatures.map((featureName) => {
            const p1Feature = product1.features.find(f => f.name === featureName);
            const p2Feature = product2.features.find(f => f.name === featureName);
            
            return (
              <tr key={featureName} className="hover:bg-dracula-currentLine/30">
                <td className="px-6 py-4 text-sm text-dracula-foreground border border-dracula-purple/20">
                  {featureName}
                </td>
                <td className="px-6 py-4 text-center border border-dracula-purple/20">
                  {p1Feature?.available ? (
                    <div className="flex flex-col items-center">
                      <span className="text-dracula-green text-lg">✓</span>
                      {p1Feature.notes && (
                        <span className="text-xs text-dracula-comment">{p1Feature.notes}</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-dracula-red text-lg">✗</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center border border-dracula-purple/20">
                  {p2Feature?.available ? (
                    <div className="flex flex-col items-center">
                      <span className="text-dracula-green text-lg">✓</span>
                      {p2Feature.notes && (
                        <span className="text-xs text-dracula-comment">{p2Feature.notes}</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-dracula-red text-lg">✗</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ProsConsList({ product }: { product: ComparisonProduct }) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="p-6 bg-dracula-green/5 rounded-xl border border-dracula-green/20">
        <h4 className="text-lg font-semibold text-dracula-green mb-4 flex items-center gap-2">
          <span>👍</span> Pros
        </h4>
        <ul className="space-y-2">
          {product.pros.map((pro, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-dracula-comment">
              <span className="text-dracula-green mt-0.5">+</span>
              {pro}
            </li>
          ))}
        </ul>
      </div>
      <div className="p-6 bg-dracula-red/5 rounded-xl border border-dracula-red/20">
        <h4 className="text-lg font-semibold text-dracula-red mb-4 flex items-center gap-2">
          <span>👎</span> Cons
        </h4>
        <ul className="space-y-2">
          {product.cons.map((con, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-dracula-comment">
              <span className="text-dracula-red mt-0.5">-</span>
              {con}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ProductCard({ product, isDevGrowth = false }: { product: ComparisonProduct; isDevGrowth?: boolean }) {
  return (
    <div className={`p-6 rounded-xl border ${isDevGrowth ? 'bg-gradient-to-br from-dracula-purple/10 to-dracula-pink/5 border-dracula-purple/30' : 'bg-dracula-currentLine/30 border-dracula-purple/20'}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-12 h-12 rounded-xl ${isDevGrowth ? 'bg-gradient-to-br from-dracula-purple to-dracula-pink' : 'bg-dracula-currentLine'} flex items-center justify-center text-white font-bold text-xl`}>
          {product.name.charAt(0)}
        </div>
        <div>
          <h3 className="text-xl font-bold text-dracula-foreground">{product.name}</h3>
          <p className="text-sm text-dracula-comment">{product.tagline}</p>
        </div>
      </div>
      
      <p className="text-dracula-comment text-sm mb-4">
        {product.description}
      </p>
      
      <div className="flex items-center gap-4 mb-4">
        <div>
          <p className="text-xs text-dracula-comment">Pricing</p>
          <p className="text-lg font-semibold text-dracula-foreground">
            {product.pricing.startingPrice || 'Contact sales'}
          </p>
        </div>
        <div>
          <p className="text-xs text-dracula-comment">Rating</p>
          <p className="text-lg font-semibold text-dracula-yellow">
            ★ {product.rating}
          </p>
        </div>
      </div>
      
      <div className="p-4 bg-dracula-background rounded-lg">
        <p className="text-xs text-dracula-comment mb-1">Best For</p>
        <p className="text-sm text-dracula-foreground">{product.bestFor}</p>
      </div>
    </div>
  );
}

function ComparisonPage() {
  const { comparison } = Route.useLoaderData();
  
  return (
    <>
    <Navigation />
    <div className="min-h-screen bg-dracula-background pt-16">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex items-center gap-2 text-sm text-dracula-comment">
          <Link to="/" className="hover:text-dracula-purple transition-colors">Home</Link>
          <span>/</span>
          <Link to="/compare" className="hover:text-dracula-purple transition-colors">Compare</Link>
          <span>/</span>
          <span className="text-dracula-foreground">{comparison.product1.name} vs {comparison.product2.name}</span>
        </nav>
      </div>
      
      {/* Hero */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 text-center">
        <div className="flex items-center justify-center gap-6 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-dracula-purple to-dracula-pink flex items-center justify-center text-white font-bold text-2xl">
            D
          </div>
          <span className="text-2xl text-dracula-comment font-bold">VS</span>
          <div className="w-16 h-16 rounded-2xl bg-dracula-currentLine flex items-center justify-center text-dracula-foreground font-bold text-2xl">
            {comparison.product2.name.charAt(0)}
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-dracula-foreground mb-6">
          {comparison.product1.name} vs {comparison.product2.name}
        </h1>
        
        <p className="text-lg text-dracula-comment max-w-2xl mx-auto">
          {comparison.metaDescription}
        </p>
        
        <p className="text-sm text-dracula-comment mt-4">
          Last updated: January 2025
        </p>
      </header>
      
      {/* Product Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid md:grid-cols-2 gap-8">
          <ProductCard product={comparison.product1} isDevGrowth={true} />
          <ProductCard product={comparison.product2} />
        </div>
      </section>
      
      {/* Introduction */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-dracula-foreground mb-6">Overview</h2>
        <div className="prose prose-invert max-w-none">
          {comparison.intro.split('\n\n').map((p, i) => (
            <p key={i} className="text-dracula-comment leading-relaxed mb-4">{p}</p>
          ))}
        </div>
      </section>
      
      {/* Feature Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-dracula-foreground mb-6">Feature Comparison</h2>
        <FeatureComparison product1={comparison.product1} product2={comparison.product2} />
      </section>
      
      {/* Pros and Cons */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold text-dracula-foreground mb-6">{comparison.product1.name}</h2>
            <ProsConsList product={comparison.product1} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-dracula-foreground mb-6">{comparison.product2.name}</h2>
            <ProsConsList product={comparison.product2} />
          </div>
        </div>
      </section>
      
      {/* When to Choose */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-dracula-foreground mb-8">When to Choose Each</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 bg-gradient-to-br from-dracula-purple/10 to-dracula-pink/5 rounded-xl border border-dracula-purple/30">
            <h3 className="text-lg font-semibold text-dracula-foreground mb-3 flex items-center gap-2">
              <span className="text-xl">🎯</span> Choose {comparison.product1.name} if...
            </h3>
            <p className="text-dracula-comment text-sm">
              {comparison.useCase1}
            </p>
          </div>
          <div className="p-6 bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20">
            <h3 className="text-lg font-semibold text-dracula-foreground mb-3 flex items-center gap-2">
              <span className="text-xl">🎯</span> Choose {comparison.product2.name} if...
            </h3>
            <p className="text-dracula-comment text-sm">
              {comparison.useCase2}
            </p>
          </div>
        </div>
      </section>
      
      {/* Verdict */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="p-8 bg-gradient-to-br from-dracula-purple/20 to-dracula-pink/10 rounded-2xl border border-dracula-purple/30">
          <h2 className="text-2xl font-bold text-dracula-foreground mb-4">Our Verdict</h2>
          <div className="prose prose-invert max-w-none">
            {comparison.verdict.split('**').map((part, i) => (
              i % 2 === 1 
                ? <strong key={i} className="text-dracula-purple">{part}</strong>
                : <span key={i}>{part}</span>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA */}
      <section className="bg-dracula-currentLine/30 border-t border-dracula-purple/20 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-dracula-foreground mb-4">
            Ready to Try DevGrowth?
          </h2>
          <p className="text-dracula-comment mb-8">
            Get started with our free marketing tools — no credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/tools"
              className="px-6 py-3 bg-gradient-to-r from-dracula-purple to-dracula-pink text-dracula-foreground font-medium rounded-lg hover:opacity-90 transition-opacity"
            >
              Try Free Tools
            </Link>
            <Link
              to="/compare"
              className="px-6 py-3 bg-dracula-currentLine text-dracula-foreground font-medium rounded-lg border border-dracula-purple/30 hover:border-dracula-purple/50 transition-colors"
            >
              More Comparisons
            </Link>
          </div>
        </div>
      </section>
    </div>
    <Footer />
    </>
  );
}
