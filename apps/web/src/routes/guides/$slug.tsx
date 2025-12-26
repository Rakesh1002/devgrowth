import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import {
  getGuideBySlug,
  getRelatedGuides,
  categories,
  type Guide,
  type GuideSection,
} from '../../data/guides'
import { Navigation, Footer } from '../../components/landing'
import { NewsletterForm } from '../../components/NewsletterForm'

export const Route = createFileRoute('/guides/$slug')({
  component: GuidePage,
  loader: ({ params }) => {
    const guide = getGuideBySlug(params.slug)
    if (!guide) {
      throw notFound()
    }
    return { guide }
  },
  head: ({ loaderData }) => {
    const guide = loaderData?.guide
    if (!guide) {
      return {
        meta: [{ title: 'Guide Not Found | DevGrowth' }],
      }
    }
    return {
      meta: [
        { title: guide.metaTitle },
        { name: 'description', content: guide.metaDescription },
        { name: 'keywords', content: guide.tags.join(', ') },
        { property: 'og:title', content: guide.metaTitle },
        { property: 'og:description', content: guide.metaDescription },
        { property: 'og:type', content: 'article' },
        { property: 'article:published_time', content: guide.publishedAt },
        { property: 'article:modified_time', content: guide.updatedAt },
        { property: 'article:author', content: guide.author.name },
        { property: 'article:tag', content: guide.tags.join(', ') },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: guide.metaTitle },
        { name: 'twitter:description', content: guide.metaDescription },
      ],
      links: [
        {
          rel: 'canonical',
          href: `https://devgrowth.app/guides/${guide.slug}`,
        },
      ],
    }
  },
})

function TableOfContents({ sections }: { sections: Array<GuideSection> }) {
  return (
    <nav className="sticky top-8 p-6 bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20">
      <h3 className="text-sm font-semibold text-dracula-foreground uppercase tracking-wider mb-4">
        Table of Contents
      </h3>
      <ul className="space-y-2">
        {sections.map((section, index) => (
          <li key={index}>
            <a
              href={`#section-${index}`}
              className="text-sm text-dracula-comment hover:text-dracula-purple transition-colors block py-1"
            >
              {section.heading}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ContentSection({
  section,
  index,
}: {
  section: GuideSection
  index: number
}) {
  return (
    <section id={`section-${index}`} className="scroll-mt-8">
      <h2 className="text-2xl md:text-3xl font-bold text-dracula-foreground mb-6">
        {section.heading}
      </h2>

      {/* Main content with markdown-like rendering */}
      <div className="prose prose-invert max-w-none">
        {section.content.split('\n\n').map((paragraph, pIndex) => {
          // Handle tables
          if (paragraph.includes('|') && paragraph.split('\n').length > 2) {
            return <TableRenderer key={pIndex} content={paragraph} />
          }

          // Handle lists
          if (
            paragraph.startsWith('- ') ||
            paragraph.startsWith('* ') ||
            /^\d+\./.test(paragraph)
          ) {
            return <ListRenderer key={pIndex} content={paragraph} />
          }

          // Handle checkboxes
          if (paragraph.includes('- [ ]') || paragraph.includes('- [x]')) {
            return <CheckboxRenderer key={pIndex} content={paragraph} />
          }

          // Regular paragraph with inline formatting
          return (
            <p
              key={pIndex}
              className="text-dracula-comment leading-relaxed mb-4"
            >
              <FormattedText content={paragraph} />
            </p>
          )
        })}
      </div>

      {/* Tip callout */}
      {section.tip && (
        <div className="mt-6 p-4 bg-dracula-green/10 border-l-4 border-dracula-green rounded-r-lg">
          <div className="flex items-start gap-3">
            <span className="text-xl">💡</span>
            <p className="text-dracula-green text-sm">
              <strong>Pro Tip:</strong> {section.tip}
            </p>
          </div>
        </div>
      )}

      {/* Warning callout */}
      {section.warning && (
        <div className="mt-6 p-4 bg-dracula-orange/10 border-l-4 border-dracula-orange rounded-r-lg">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <p className="text-dracula-orange text-sm">
              <strong>Warning:</strong> {section.warning}
            </p>
          </div>
        </div>
      )}

      {/* Code block */}
      {section.code && (
        <div className="mt-6 rounded-lg overflow-hidden">
          <div className="bg-dracula-currentLine px-4 py-2 border-b border-dracula-purple/20">
            <span className="text-xs text-dracula-comment">Example Code</span>
          </div>
          <pre className="bg-dracula-background p-4 overflow-x-auto">
            <code className="text-sm text-dracula-foreground">
              {section.code}
            </code>
          </pre>
        </div>
      )}
    </section>
  )
}

// Helper components for rendering different content types
function FormattedText({ content }: { content: string }) {
  // Simple inline formatting: **bold**, *italic*, `code`, [link](url)
  const parts = content.split(
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g,
  )

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="text-dracula-foreground font-semibold">
              {part.slice(2, -2)}
            </strong>
          )
        }
        if (
          part.startsWith('*') &&
          part.endsWith('*') &&
          !part.startsWith('**')
        ) {
          return <em key={i}>{part.slice(1, -1)}</em>
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={i}
              className="px-1.5 py-0.5 bg-dracula-currentLine rounded text-dracula-cyan text-sm"
            >
              {part.slice(1, -1)}
            </code>
          )
        }
        const linkMatch = part.match(/\[([^\]]+)\]\(([^)]+)\)/)
        if (linkMatch) {
          return (
            <a
              key={i}
              href={linkMatch[2]}
              className="text-dracula-purple hover:text-dracula-pink underline"
            >
              {linkMatch[1]}
            </a>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}

function ListRenderer({ content }: { content: string }) {
  const lines = content.split('\n').filter((line) => line.trim())
  const isOrdered = /^\d+\./.test(lines[0])

  const ListTag = isOrdered ? 'ol' : 'ul'

  return (
    <ListTag
      className={`mb-4 space-y-2 ${isOrdered ? 'list-decimal' : 'list-disc'} list-inside`}
    >
      {lines.map((line, i) => {
        const cleanLine = line.replace(/^[-*]\s*/, '').replace(/^\d+\.\s*/, '')
        return (
          <li key={i} className="text-dracula-comment">
            <FormattedText content={cleanLine} />
          </li>
        )
      })}
    </ListTag>
  )
}

function CheckboxRenderer({ content }: { content: string }) {
  const lines = content.split('\n').filter((line) => line.trim())

  return (
    <ul className="mb-4 space-y-2">
      {lines.map((line, i) => {
        const isChecked = line.includes('- [x]')
        const text = line.replace(/- \[[x ]\]\s*/, '')
        return (
          <li key={i} className="flex items-start gap-2">
            <span
              className={`mt-1 w-4 h-4 rounded border ${isChecked ? 'bg-dracula-green border-dracula-green text-dracula-background' : 'border-dracula-comment'} flex items-center justify-center text-xs`}
            >
              {isChecked && '✓'}
            </span>
            <span className="text-dracula-comment">
              <FormattedText content={text} />
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function TableRenderer({ content }: { content: string }) {
  const lines = content
    .split('\n')
    .filter((line) => line.trim() && !line.match(/^\|[-:]+/))

  if (lines.length < 2) return null

  const headers = lines[0]
    .split('|')
    .filter((cell) => cell.trim())
    .map((cell) => cell.trim())
  const rows = lines.slice(1).map((line) =>
    line
      .split('|')
      .filter((cell) => cell.trim())
      .map((cell) => cell.trim()),
  )

  return (
    <div className="overflow-x-auto mb-6">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-dracula-currentLine/50">
            {headers.map((header, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left text-sm font-semibold text-dracula-foreground border border-dracula-purple/20"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-dracula-currentLine/30">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className="px-4 py-3 text-sm text-dracula-comment border border-dracula-purple/20"
                >
                  <FormattedText content={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RelatedGuideCard({ guide }: { guide: Guide }) {
  return (
    <Link
      to="/guides/$slug"
      params={{ slug: guide.slug }}
      className="group block p-5 bg-dracula-currentLine/30 rounded-lg border border-dracula-purple/20 hover:border-dracula-purple/50 transition-all"
    >
      <span className="text-xs text-dracula-purple font-medium">
        {categories[guide.category].name}
      </span>
      <h4 className="text-dracula-foreground font-medium group-hover:text-dracula-purple transition-colors mt-1 mb-2">
        {guide.title}
      </h4>
      <p className="text-sm text-dracula-comment line-clamp-2">
        {guide.excerpt}
      </p>
    </Link>
  )
}

function GuidePage() {
  const { guide } = Route.useLoaderData()
  const categoryInfo = categories[guide.category]
  const relatedGuides = getRelatedGuides(guide.relatedGuides)

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-dracula-background pt-16">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav className="flex items-center gap-2 text-sm text-dracula-comment">
            <Link
              to="/"
              className="hover:text-dracula-purple transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              to="/guides"
              className="hover:text-dracula-purple transition-colors"
            >
              Guides
            </Link>
            <span>/</span>
            <span className="text-dracula-foreground">{categoryInfo.name}</span>
          </nav>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="flex items-center gap-4 mb-6">
            <span className="px-3 py-1 text-sm font-medium rounded-full bg-dracula-purple/20 text-dracula-purple">
              {categoryInfo.name}
            </span>
            <span className="text-dracula-comment text-sm">
              {guide.readTime} min read
            </span>
            <span className="text-dracula-comment text-sm">
              Updated{' '}
              {new Date(guide.updatedAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-dracula-foreground leading-tight mb-6">
            {guide.title}
          </h1>

          <p className="text-xl text-dracula-comment leading-relaxed mb-8">
            {guide.excerpt}
          </p>

          {/* Author */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-dracula-purple to-dracula-pink flex items-center justify-center text-white font-bold text-lg">
              {guide.author.name.charAt(0)}
            </div>
            <div>
              <p className="text-dracula-foreground font-medium">
                {guide.author.name}
              </p>
              <p className="text-sm text-dracula-comment">{guide.author.bio}</p>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mt-8">
            {guide.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-sm rounded-full bg-dracula-currentLine text-dracula-comment"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {/* Main Content with Sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="lg:grid lg:grid-cols-[1fr_280px] lg:gap-12">
            {/* Article Content */}
            <article className="space-y-12">
              {guide.sections.map((section, index) => (
                <ContentSection key={index} section={section} index={index} />
              ))}

              {/* CTA Section */}
              <div className="p-8 bg-gradient-to-br from-dracula-purple/20 to-dracula-pink/10 rounded-2xl border border-dracula-purple/30">
                <h3 className="text-2xl font-bold text-dracula-foreground mb-3">
                  {guide.cta.title}
                </h3>
                <p className="text-dracula-comment mb-6">
                  {guide.cta.description}
                </p>
                <Link
                  to={guide.cta.buttonLink}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-dracula-purple to-dracula-pink text-dracula-foreground font-medium rounded-lg hover:opacity-90 transition-opacity"
                >
                  {guide.cta.buttonText}
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Link>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-8 space-y-8">
                <TableOfContents sections={guide.sections} />

                {/* Share */}
                <div className="p-6 bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20">
                  <h3 className="text-sm font-semibold text-dracula-foreground uppercase tracking-wider mb-4">
                    Share This Guide
                  </h3>
                  <div className="flex gap-3">
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(guide.title)}&url=${encodeURIComponent(`https://devgrowth.app/guides/${guide.slug}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-dracula-currentLine rounded-lg hover:bg-dracula-purple/20 transition-colors"
                      aria-label="Share on Twitter"
                    >
                      <svg
                        className="w-5 h-5 text-dracula-comment"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://devgrowth.app/guides/${guide.slug}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-dracula-currentLine rounded-lg hover:bg-dracula-purple/20 transition-colors"
                      aria-label="Share on LinkedIn"
                    >
                      <svg
                        className="w-5 h-5 text-dracula-comment"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(
                          `https://devgrowth.app/guides/${guide.slug}`,
                        )
                      }
                      className="p-3 bg-dracula-currentLine rounded-lg hover:bg-dracula-purple/20 transition-colors"
                      aria-label="Copy link"
                    >
                      <svg
                        className="w-5 h-5 text-dracula-comment"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Related Tools */}
                {guide.relatedTools.length > 0 && (
                  <div className="p-6 bg-dracula-currentLine/30 rounded-xl border border-dracula-purple/20">
                    <h3 className="text-sm font-semibold text-dracula-foreground uppercase tracking-wider mb-4">
                      Related Tools
                    </h3>
                    <ul className="space-y-3">
                      {guide.relatedTools.map((tool) => (
                        <li key={tool}>
                          <Link
                            to={`/tools/${tool}`}
                            className="text-sm text-dracula-comment hover:text-dracula-purple transition-colors flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-dracula-purple" />
                            {tool
                              .split('-')
                              .map(
                                (w) => w.charAt(0).toUpperCase() + w.slice(1),
                              )
                              .join(' ')}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>

        {/* Related Guides */}
        {relatedGuides.length > 0 && (
          <section className="border-t border-dracula-purple/20 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-dracula-foreground mb-8">
                Continue Reading
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedGuides.map((relatedGuide) => (
                  <RelatedGuideCard
                    key={relatedGuide.slug}
                    guide={relatedGuide}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Newsletter */}
        <section className="bg-dracula-currentLine/30 border-t border-dracula-purple/20 py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-dracula-foreground mb-4">
              Found This Helpful?
            </h2>
            <p className="text-dracula-comment mb-8">
              Get more marketing insights delivered to your inbox weekly.
            </p>
            <NewsletterForm
              source={`guide-${guide.slug}`}
              className="max-w-md mx-auto"
              buttonText="Subscribe"
            />
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
