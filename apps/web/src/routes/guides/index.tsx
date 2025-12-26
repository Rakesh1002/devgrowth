import { createFileRoute, Link } from '@tanstack/react-router';
import { guides, categories, type Guide } from '../../data/guides';
import { Navigation, Footer } from '../../components/landing';
import { NewsletterForm } from '../../components/NewsletterForm';

export const Route = createFileRoute('/guides/')({
  component: GuidesIndex,
  head: () => ({
    meta: [
      { title: 'Free Marketing Guides for Solopreneurs | DevGrowth' },
      { 
        name: 'description', 
        content: 'Comprehensive marketing guides for indie hackers and solo founders. GTM strategy, SEO, content marketing, and growth tactics. All free, no signup required.' 
      },
      { name: 'keywords', content: 'marketing guides, solopreneur marketing, indie hacker, GTM strategy, SEO guide, content marketing, startup growth' },
      { property: 'og:title', content: 'Free Marketing Guides for Solopreneurs | DevGrowth' },
      { property: 'og:description', content: 'Comprehensive marketing guides for indie hackers and solo founders. GTM strategy, SEO, content marketing, and growth tactics.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Free Marketing Guides for Solopreneurs' },
      { name: 'twitter:description', content: 'Comprehensive marketing guides for indie hackers and solo founders.' },
    ],
  }),
});

function GuideCard({ guide }: { guide: Guide }) {
  const categoryInfo = categories[guide.category];
  
  return (
    <Link
      to="/guides/$slug"
      params={{ slug: guide.slug }}
      className="group block bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20 hover:border-dracula-purple/50 transition-all duration-300 hover:shadow-lg hover:shadow-dracula-purple/10 overflow-hidden"
    >
      {/* Category Badge */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-dracula-purple/20 text-dracula-purple">
            {categoryInfo.name}
          </span>
          <span className="text-dracula-comment text-sm">
            {guide.readTime} min read
          </span>
        </div>
        
        {/* Title */}
        <h3 className="text-xl font-semibold text-dracula-foreground group-hover:text-dracula-purple transition-colors mb-3">
          {guide.title}
        </h3>
        
        {/* Excerpt */}
        <p className="text-dracula-comment text-sm leading-relaxed mb-4">
          {guide.excerpt}
        </p>
        
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {guide.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 text-xs rounded bg-dracula-background text-dracula-comment"
            >
              #{tag}
            </span>
          ))}
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-dracula-purple/10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-dracula-purple to-dracula-pink" />
            <span className="text-sm text-dracula-comment">{guide.author.name}</span>
          </div>
          <span className="text-sm text-dracula-comment">
            {new Date(guide.publishedAt).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </span>
        </div>
      </div>
      
      {/* Hover CTA */}
      <div className="px-6 py-3 bg-dracula-purple/10 group-hover:bg-dracula-purple/20 transition-colors">
        <span className="text-sm font-medium text-dracula-purple group-hover:text-dracula-pink transition-colors flex items-center gap-2">
          Read Guide
          <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

function CategoryFilter({ activeCategory, onCategoryChange }: { 
  activeCategory: string | null; 
  onCategoryChange: (cat: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3 justify-center mb-12">
      <button
        onClick={() => onCategoryChange(null)}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
          activeCategory === null
            ? 'bg-dracula-purple text-dracula-foreground'
            : 'bg-dracula-currentLine/50 text-dracula-comment hover:text-dracula-foreground'
        }`}
      >
        All Guides
      </button>
      {Object.entries(categories).map(([key, cat]) => (
        <button
          key={key}
          onClick={() => onCategoryChange(key)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeCategory === key
              ? 'bg-dracula-purple text-dracula-foreground'
              : 'bg-dracula-currentLine/50 text-dracula-comment hover:text-dracula-foreground'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}

function GuidesIndex() {
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);
  
  const filteredGuides = activeCategory
    ? guides.filter(g => g.category === activeCategory)
    : guides;
  
  // Featured guide (first one or most recent)
  const featuredGuide = guides[0];
  const otherGuides = filteredGuides.filter(g => g.slug !== featuredGuide.slug);
  
  return (
    <>
    <Navigation />
    <div className="min-h-screen bg-dracula-background pt-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-dracula-purple/10 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="text-dracula-foreground">Marketing Guides</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-dracula-purple to-dracula-pink">
              for Solopreneurs
            </span>
          </h1>
          <p className="text-xl text-dracula-comment max-w-3xl mx-auto mb-8">
            Actionable strategies to grow your product without a marketing team.
            No fluff, no theory — just tactics that work.
          </p>
          
          {/* Search (placeholder for future) */}
          <div className="max-w-xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search guides..."
                className="w-full px-6 py-4 rounded-xl bg-dracula-currentLine/50 border border-dracula-purple/20 text-dracula-foreground placeholder-dracula-comment focus:outline-none focus:border-dracula-purple/50"
              />
              <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dracula-comment" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </section>
      
      {/* Category Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CategoryFilter activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      </section>
      
      {/* Featured Guide */}
      {!activeCategory && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <Link
            to="/guides/$slug"
            params={{ slug: featuredGuide.slug }}
            className="group block relative bg-gradient-to-br from-dracula-purple/20 to-dracula-pink/10 rounded-2xl border border-dracula-purple/30 hover:border-dracula-purple/60 transition-all overflow-hidden"
          >
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-dracula-pink text-dracula-foreground">
                FEATURED
              </span>
            </div>
            <div className="p-8 md:p-12">
              <div className="max-w-3xl">
                <span className="text-dracula-purple text-sm font-medium mb-2 block">
                  {categories[featuredGuide.category].name} • {featuredGuide.readTime} min read
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-dracula-foreground group-hover:text-dracula-purple transition-colors mb-4">
                  {featuredGuide.title}
                </h2>
                <p className="text-lg text-dracula-comment mb-6">
                  {featuredGuide.excerpt}
                </p>
                <span className="inline-flex items-center gap-2 text-dracula-purple font-medium group-hover:text-dracula-pink transition-colors">
                  Read Full Guide
                  <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}
      
      {/* Guide Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {otherGuides.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
        
        {filteredGuides.length === 0 && (
          <div className="text-center py-16">
            <p className="text-dracula-comment text-lg">
              No guides found in this category yet. Check back soon!
            </p>
          </div>
        )}
      </section>
      
      {/* Newsletter CTA */}
      <section className="bg-dracula-currentLine/30 border-t border-dracula-purple/20 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-dracula-foreground mb-4">
            Get New Guides in Your Inbox
          </h2>
          <p className="text-dracula-comment mb-8">
            Weekly marketing insights for solopreneurs. No spam, unsubscribe anytime.
          </p>
          <NewsletterForm 
            source="guides-page" 
            className="max-w-md mx-auto" 
            buttonText="Subscribe"
          />
        </div>
      </section>
      
      {/* Related Tools CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-dracula-foreground mb-4">
            Put These Strategies Into Action
          </h2>
          <p className="text-dracula-comment">
            Free tools to implement what you've learned
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: 'GTM Plan Generator', desc: 'AI-powered 30-day launch plan', link: '/tools/gtm-generator', icon: '🚀' },
            { name: 'SEO Checker', desc: 'Instant SEO audit for any URL', link: '/tools/seo-checker', icon: '🔍' },
            { name: 'Blog Post Writer', desc: 'AI-assisted content creation', link: '/tools/blog-writer', icon: '✍️' },
            { name: 'Headline Grader', desc: 'Score and improve your headlines', link: '/tools/headline-grader', icon: '📰' },
          ].map((tool) => (
            <Link
              key={tool.name}
              to={tool.link}
              className="group p-6 bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20 hover:border-dracula-purple/50 transition-all"
            >
              <span className="text-3xl mb-4 block">{tool.icon}</span>
              <h3 className="font-semibold text-dracula-foreground group-hover:text-dracula-purple transition-colors mb-2">
                {tool.name}
              </h3>
              <p className="text-sm text-dracula-comment">{tool.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
    <Footer />
    </>
  );
}

// Add React import for useState
import * as React from 'react';

