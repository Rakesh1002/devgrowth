import { Link } from '@tanstack/react-router'
import { Github, Twitter, Mail, Heart } from 'lucide-react'

const footerLinks = {
  product: [
    { label: 'Free Tools', href: '/tools' },
    { label: 'GTM Canvas', href: '/onboarding' },
    { label: 'Integrations', href: '/integrations' },
    { label: 'Dashboard', href: '/dashboard' },
  ],
  resources: [
    { label: 'Marketing Guides', href: '/guides' },
    { label: 'Tool Comparisons', href: '/compare' },
    { label: 'GTM Strategy Guide', href: '/guides/go-to-market-strategy-solopreneurs' },
    { label: 'SEO for SaaS', href: '/guides/seo-for-saas-startups' },
  ],
  tools: [
    { label: 'Headline Grader', href: '/tools/headline-grader' },
    { label: 'SEO Audit', href: '/tools/seo-checker' },
    { label: 'Blog Writer', href: '/tools/blog-writer' },
    { label: 'GTM Plan Generator', href: '/tools/gtm-generator' },
  ],
  compare: [
    { label: 'vs Notion', href: '/compare/devgrowth-vs-notion' },
    { label: 'vs Jasper', href: '/compare/devgrowth-vs-jasper' },
    { label: 'vs Linear', href: '/compare/devgrowth-vs-linear' },
    { label: 'vs Monday.com', href: '/compare/devgrowth-vs-monday' },
  ],
}

const socialLinks = [
  { icon: Twitter, href: 'https://twitter.com/devgrowthapp', label: 'Twitter' },
  { icon: Github, href: 'https://github.com/devgrowth', label: 'GitHub' },
  { icon: Mail, href: 'mailto:hello@devgrowth.app', label: 'Email' },
]

export function Footer() {
  return (
    <footer className="bg-[#0d0d14] border-t border-[#44475a]">
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Main footer grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Brand column */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-[#bd93f9] to-[#ff79c6] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">D</span>
              </div>
              <span className="text-xl font-bold text-[#f8f8f2]">DevGrowth</span>
            </Link>
            <p className="text-sm text-[#6272a4] mb-4">
              The Marketing OS for Solopreneurs. Stop guessing, start growing.
            </p>
            {/* Social links */}
            <div className="flex gap-3">
              {socialLinks.map((social, i) => {
                const Icon = social.icon
                return (
                  <a
                    key={i}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-10 h-10 flex items-center justify-center bg-[#282a36] border border-[#44475a] rounded-lg text-[#6272a4] transition-all duration-300 hover:text-[#f8f8f2] hover:border-[#bd93f9]"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-[#f8f8f2] mb-4">Product</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link, i) => (
                <li key={i}>
                  <Link 
                    to={link.href}
                    className="text-sm text-[#6272a4] hover:text-[#8be9fd] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-[#f8f8f2] mb-4">Resources</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link, i) => (
                <li key={i}>
                  <Link 
                    to={link.href}
                    className="text-sm text-[#6272a4] hover:text-[#8be9fd] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="font-semibold text-[#f8f8f2] mb-4">Free Tools</h4>
            <ul className="space-y-3">
              {footerLinks.tools.map((link, i) => (
                <li key={i}>
                  <Link 
                    to={link.href}
                    className="text-sm text-[#6272a4] hover:text-[#8be9fd] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Compare */}
          <div>
            <h4 className="font-semibold text-[#f8f8f2] mb-4">Compare</h4>
            <ul className="space-y-3">
              {footerLinks.compare.map((link, i) => (
                <li key={i}>
                  <Link 
                    to={link.href}
                    className="text-sm text-[#6272a4] hover:text-[#8be9fd] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#44475a]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[#6272a4]">
              © {new Date().getFullYear()} DevGrowth. All rights reserved.
            </p>
            <p className="text-sm text-[#6272a4] flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-[#ff79c6] fill-[#ff79c6]" /> for indie hackers and solopreneurs
            </p>
          </div>
        </div>
      </div>

      {/* Gradient line at bottom */}
      <div className="h-1 bg-gradient-to-r from-[#bd93f9] via-[#ff79c6] to-[#8be9fd]" />
    </footer>
  )
}

