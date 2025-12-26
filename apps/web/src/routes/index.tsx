import { createFileRoute } from '@tanstack/react-router'
import { Navigation } from '../components/landing/Navigation'
import { HeroSection } from '../components/landing/HeroSection'
import { ProblemSection } from '../components/landing/ProblemSection'
import { GuideSection } from '../components/landing/GuideSection'
import { PlanSection } from '../components/landing/PlanSection'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { TransformationSection } from '../components/landing/TransformationSection'
import { SocialProofSection } from '../components/landing/SocialProofSection'
import { CTASection } from '../components/landing/CTASection'
import { Footer } from '../components/landing/Footer'

export const Route = createFileRoute('/')({
  component: LandingPage,
  head: () => ({
    meta: [
      {
        title: 'DevGrowth - Marketing OS for Solopreneurs | AI-Powered GTM Strategy',
      },
      {
        name: 'description',
        content: 'The complete marketing operating system for technical founders. Get your AI-powered GTM Canvas, 30-day launch roadmap, and free marketing tools. Stop guessing, start growing.',
      },
      {
        name: 'keywords',
        content: 'marketing for developers, go-to-market strategy, solopreneur marketing tools, indie hacker marketing, saas marketing automation, gtm plan generator, marketing os, founder marketing guide',
      },
      // Open Graph
      {
        property: 'og:title',
        content: 'DevGrowth - Marketing OS for Solopreneurs',
      },
      {
        property: 'og:description',
        content: 'AI-powered GTM strategy, 30-day launch roadmap, and free marketing tools for technical founders.',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content: 'https://devgrowth.app',
      },
      {
        property: 'og:image',
        content: 'https://devgrowth.app/og-image.png',
      },
      // Twitter Card
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
      {
        name: 'twitter:title',
        content: 'DevGrowth - Marketing OS for Solopreneurs',
      },
      {
        name: 'twitter:description',
        content: 'Stop guessing, start growing. AI-powered marketing for technical founders.',
      },
      {
        name: 'twitter:image',
        content: 'https://devgrowth.app/og-image.png',
      },
      // Additional SEO
      {
        name: 'robots',
        content: 'index, follow',
      },
      {
        name: 'author',
        content: 'DevGrowth',
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://devgrowth.app',
      },
    ],
  }),
})

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0d0d14] text-[#f8f8f2] overflow-x-hidden">
      {/* Fixed Navigation */}
      <Navigation />

      {/* Noise texture overlay for premium feel */}
      <div 
        className="fixed inset-0 pointer-events-none z-40 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Main content */}
      <main>
        {/* 1. Hero - Above the fold with problem statement */}
        <HeroSection />

        {/* 2. Problem - External, Internal, Philosophical */}
        <ProblemSection />

        {/* 3. Guide - DevGrowth as the empathetic expert */}
        <GuideSection />

        {/* 4. The Plan - Simple 3-step process */}
        <PlanSection />

        {/* 5. Features - What you get */}
        <FeaturesSection />

        {/* 6. Transformation - Before/After */}
        <TransformationSection />

        {/* 7. Social Proof - Testimonials and stats */}
        <SocialProofSection />

        {/* 8. Final CTA - Stakes + Action */}
        <CTASection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Schema.org structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'DevGrowth',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            description: 'Marketing OS for Solopreneurs - AI-powered GTM strategy and launch roadmap for technical founders.',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.8',
              ratingCount: '127',
            },
          }),
        }}
      />
    </div>
  )
}
