import { useState, useRef, useEffect } from 'react'
import {
  Terminal,
  Sparkles,
  Send,
  Copy,
  Check,
  Loader2,
  MessageSquare,
  Zap,
  FileText,
  AtSign,
  Hash,
} from 'lucide-react'
import { cn } from '../../lib/utils'

interface QuickCommandBarProps {
  onCommand?: (command: string) => Promise<string>
  suggestions?: string[]
  placeholder?: string
}

const defaultSuggestions = [
  'gtm today',
  'generate reddit post',
  'generate tweet',
  'check streak',
  'what should I do next?',
]

const commandIcons: Record<string, React.ReactNode> = {
  generate: <Sparkles className="h-3.5 w-3.5" />,
  gtm: <Terminal className="h-3.5 w-3.5" />,
  check: <FileText className="h-3.5 w-3.5" />,
  what: <MessageSquare className="h-3.5 w-3.5" />,
}

export function QuickCommandBar({
  onCommand,
  suggestions = defaultSuggestions,
  placeholder = 'Ask anything or type a command...',
}: QuickCommandBarProps) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [output, setOutput] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Filter suggestions based on input
  const filteredSuggestions = suggestions.filter((s) =>
    s.toLowerCase().includes(input.toLowerCase())
  )

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = async (command: string = input) => {
    if (!command.trim() || !onCommand || isLoading) return

    setIsLoading(true)
    setShowSuggestions(false)

    try {
      const result = await onCommand(command.trim())
      setOutput(result)
    } catch (error) {
      setOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsLoading(false)
      setInput('')
    }
  }

  const handleCopy = async () => {
    if (!output) return
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
    if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  const getCommandIcon = (command: string) => {
    const firstWord = command.split(' ')[0].toLowerCase()
    return commandIcons[firstWord] || <Zap className="h-3.5 w-3.5" />
  }

  return (
    <div ref={containerRef} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-2">
        <Terminal className="h-4 w-4 text-violet-400" />
        <span className="text-sm font-medium text-zinc-300">Quick Commands</span>
        <span className="text-xs text-zinc-600 ml-auto">Press Enter to run</span>
      </div>

      {/* Input area */}
      <div className="p-4">
        <div className="relative">
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-800/50 border border-zinc-700 focus-within:border-violet-500/50 transition-colors">
            <span className="text-violet-400">$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setShowSuggestions(true)
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="flex-1 bg-transparent text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none font-mono"
            />
            <button
              onClick={() => handleSubmit()}
              disabled={!input.trim() || isLoading}
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500 text-white hover:bg-violet-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Suggestions dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && !output && (
            <div className="absolute top-full left-0 right-0 mt-2 py-2 rounded-xl bg-zinc-800 border border-zinc-700 shadow-xl z-10">
              {filteredSuggestions.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(suggestion)
                    handleSubmit(suggestion)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-zinc-700/50 transition-colors"
                >
                  <span className="text-violet-400">{getCommandIcon(suggestion)}</span>
                  <span className="text-sm text-zinc-300 font-mono">{suggestion}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Output area */}
        {output && (
          <div className="mt-4 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700">
            <div className="flex items-start justify-between gap-4">
              <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-mono overflow-x-auto">
                {output}
              </pre>
              <button
                onClick={handleCopy}
                className="flex-shrink-0 p-2 rounded-lg hover:bg-zinc-700 transition-colors"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4 text-zinc-500" />
                )}
              </button>
            </div>
            <button
              onClick={() => setOutput(null)}
              className="mt-3 text-xs text-zinc-500 hover:text-zinc-400 transition-colors"
            >
              Clear output
            </button>
          </div>
        )}
      </div>

      {/* Quick action chips */}
      <div className="px-4 pb-4">
        <div className="flex flex-wrap gap-2">
          {['Today', 'Generate', 'Streak', 'Help'].map((chip) => (
            <button
              key={chip}
              onClick={() => {
                const commands: Record<string, string> = {
                  Today: 'gtm today',
                  Generate: 'generate reddit post',
                  Streak: 'check streak',
                  Help: 'help',
                }
                handleSubmit(commands[chip])
              }}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-medium hover:bg-zinc-700 hover:text-zinc-300 transition-colors disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* IDE integration hint */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-800/30">
        <p className="text-xs text-zinc-500 flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-violet-400" />
          <span>
            For faster access, use{' '}
            <code className="px-1.5 py-0.5 rounded bg-zinc-800 text-violet-400">
              devgrowth-mcp
            </code>{' '}
            in Cursor
          </span>
        </p>
      </div>
    </div>
  )
}

