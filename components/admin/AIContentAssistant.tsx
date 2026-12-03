'use client'

import { useState } from 'react'
import {
  Sparkles,
  FileText,
  Search,
  MessageSquare,
  Zap,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  Loader2,
  X,
} from 'lucide-react'

interface AIContentAssistantProps {
  onInsert?: (content: string) => void
  className?: string
}

const actions = [
  { id: 'generate_blog', label: 'Generate Blog Post', icon: FileText, description: 'AI-powered blog draft generation' },
  { id: 'optimize_seo', label: 'Optimize SEO', icon: Search, description: 'Analyze & improve SEO' },
  { id: 'summarize', label: 'Summarize Content', icon: MessageSquare, description: 'Create concise summary' },
  { id: 'generate_cta', label: 'Generate CTAs', icon: Zap, description: 'Create compelling CTAs' },
  { id: 'rewrite', label: 'Rewrite Content', icon: RefreshCw, description: 'Rewrite in different tone' },
] as const

const tones = ['professional', 'conversational', 'technical', 'inspiring', 'concise']

export function AIContentAssistant({ onInsert, className = '' }: AIContentAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [action, setAction] = useState<string>('generate_blog')
  const [topic, setTopic] = useState('')
  const [content, setContent] = useState('')
  const [tone, setTone] = useState('professional')
  const [keywords, setKeywords] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [source, setSource] = useState<'ai' | 'template'>('ai')

  async function generate() {
    setLoading(true)
    setResult('')
    try {
      const res = await fetch('/api/admin/ai/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          topic: topic || undefined,
          content: content || undefined,
          tone,
          keywords: keywords ? keywords.split(',').map((k) => k.trim()) : undefined,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setResult(data.result)
        setSource(data.source)
      }
    } catch (error) {
      console.error('AI generation failed:', error)
      setResult('Failed to generate content. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:shadow-lg hover:shadow-black/5 transition-all ${className}`}
      >
        <Sparkles className="h-4 w-4" />
        AI Content Assistant
      </button>
    )
  }

  const selectedAction = actions.find((a) => a.id === action)
  const needsContent = ['optimize_seo', 'summarize', 'rewrite'].includes(action)
  const needsTopic = ['generate_blog', 'generate_cta'].includes(action)

  return (
    <div className={`rounded-xl border border-gold/40 bg-card overflow-hidden ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-muted/50">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">AI Content Assistant</span>
          {source === 'template' && result && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-foreground border border-gold/40">Template Mode</span>
          )}
        </div>
        <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Action Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {actions.map((a) => (
            <button
              key={a.id}
              onClick={() => setAction(a.id)}
              className={`p-2 rounded-lg border text-center transition-all ${
                action === a.id
                  ? 'border-gold/40 bg-muted text-muted-foreground'
                  : 'border-border text-muted-foreground hover:bg-muted'
              }`}
            >
              <a.icon className="h-4 w-4 mx-auto mb-1" />
              <span className="text-[10px] font-medium">{a.label}</span>
            </button>
          ))}
        </div>

        {/* Input Fields */}
        {needsTopic && (
          <input
            type="text"
            placeholder="Enter topic or title..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/40"
          />
        )}

        {needsContent && (
          <textarea
            placeholder="Paste your content here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full px-3 py-2.5 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/40 resize-none"
          />
        )}

        <div className="flex gap-3">
          {/* Tone selector */}
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="px-3 py-2 text-sm bg-card border border-border rounded-lg text-foreground focus:outline-none focus:border-gold/40"
          >
            {tones.map((t) => (
              <option key={t} value={t} className="bg-card">
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>

          {action === 'generate_blog' && (
            <input
              type="text"
              placeholder="Keywords (comma-separated)"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="flex-1 px-3 py-2 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/40"
            />
          )}

          <button
            onClick={generate}
            disabled={loading || (!topic && !content)}
            className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-card">
              <span className="text-xs text-muted-foreground">Generated Content</span>
              <div className="flex gap-1">
                <button
                  onClick={copyToClipboard}
                  className="p-1.5 text-muted-foreground hover:text-foreground rounded transition-colors"
                  title="Copy"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-foreground" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                {onInsert && (
                  <button
                    onClick={() => onInsert(result)}
                    className="px-2 py-1 text-[10px] font-medium text-foreground hover:bg-foreground/[0.06] rounded transition-colors"
                  >
                    Insert
                  </button>
                )}
              </div>
            </div>
            <pre className="p-4 text-sm text-foreground/80 whitespace-pre-wrap max-h-[300px] overflow-y-auto">
              {result}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
