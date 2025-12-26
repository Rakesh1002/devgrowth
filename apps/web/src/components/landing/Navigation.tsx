import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'

const navLinks = [
  { label: 'Free Tools', href: '/tools' },
  { label: 'Guides', href: '/guides' },
  { label: 'Compare', href: '/compare' },
  { label: 'Dashboard', href: '/dashboard' },
]

const toolsDropdown = [
  { label: 'Headline Grader', href: '/tools/headline-grader' },
  { label: 'SEO Checker', href: '/tools/seo-checker' },
  { label: 'Blog Writer', href: '/tools/blog-writer' },
  { label: 'GTM Generator', href: '/tools/gtm-generator' },
  { label: 'All Tools', href: '/tools' },
]

export function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0d0d14]/80 backdrop-blur-xl border-b border-[#44475a]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#bd93f9] to-[#ff79c6] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">D</span>
            </div>
            <span className="text-lg font-bold text-[#f8f8f2]">DevGrowth</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {/* Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => setToolsOpen(!toolsOpen)}
                onBlur={() => setTimeout(() => setToolsOpen(false), 200)}
                className="flex items-center gap-1 px-4 py-2 text-[#6272a4] hover:text-[#f8f8f2] transition-colors rounded-lg hover:bg-[#282a36]"
              >
                Free Tools
                <ChevronDown className={`w-4 h-4 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {toolsOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#282a36] border border-[#44475a] rounded-lg shadow-xl py-2">
                  {toolsDropdown.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="block px-4 py-2 text-sm text-[#6272a4] hover:text-[#f8f8f2] hover:bg-[#44475a] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="px-4 py-2 text-[#6272a4] hover:text-[#f8f8f2] transition-colors rounded-lg hover:bg-[#282a36]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/onboarding"
              className="px-4 py-2 text-sm text-[#f8f8f2] hover:text-[#8be9fd] transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/tools"
              className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-[#bd93f9] to-[#ff79c6] text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Try Free
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-[#6272a4] hover:text-[#f8f8f2] transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-[#1a1b26] border-t border-[#44475a]">
          <div className="px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 text-[#6272a4] hover:text-[#f8f8f2] hover:bg-[#282a36] rounded-lg transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-[#44475a] space-y-2">
              <Link
                to="/onboarding"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 text-[#6272a4] hover:text-[#f8f8f2] hover:bg-[#282a36] rounded-lg transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/tools"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 text-center font-medium bg-gradient-to-r from-[#bd93f9] to-[#ff79c6] text-white rounded-lg"
              >
                Try Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

