import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { requireCan } from '@/lib/admin-auth'
import { getSecret } from '@/lib/integrations'

const schema = z.object({
  action: z.enum(['generate_blog', 'optimize_seo', 'summarize', 'generate_cta', 'rewrite']),
  content: z.string().optional(),
  topic: z.string().optional(),
  tone: z.string().optional().default('professional'),
  keywords: z.array(z.string()).optional(),
})

// System prompts for different actions
const systemPrompts: Record<string, string> = {
  generate_blog: `You are a content writer for McAforo, an AI infrastructure and intelligent automation company building the operating systems that power Africa's future. Generate a professional blog post draft. Format with markdown headings, paragraphs, and bullet points. Focus on AI, automation, smart infrastructure, and digital transformation topics.`,
  optimize_seo: `You are an SEO expert for McAforo, an AI infrastructure company. Analyze the given content and provide: 1) An optimized meta title (max 60 chars), 2) A meta description (max 160 chars), 3) Suggested keywords, 4) Content improvement suggestions for better SEO ranking. Format as JSON.`,
  summarize: `You are a content editor. Summarize the given content into a concise, engaging excerpt suitable for a card preview or social media post. Keep it under 200 characters.`,
  generate_cta: `You are a conversion copywriter for McAforo, an AI infrastructure company. Generate 3 compelling call-to-action variations for the given context. Each should be concise, action-oriented, and enterprise-focused.`,
  rewrite: `You are a professional content editor for McAforo. Rewrite the given content to match the specified tone while maintaining the core message. Focus on clarity, engagement, and professionalism.`,
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireCan('content.update', 'BlogPost')
    if (!auth.ok) return auth.response

    const body = await request.json()
    const { action, content, topic, tone, keywords } = schema.parse(body)

    const apiKey = await getSecret('OTHER', 'openai', 'apiKey')
    if (!apiKey) {
      // Fallback: generate template-based content when no API key
      return NextResponse.json({
        result: generateFallbackContent(action, topic, content, tone),
        source: 'template',
      })
    }

    const userMessage = buildUserMessage(action, content, topic, tone, keywords)

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompts[action] },
          { role: 'user', content: userMessage },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('OpenAI API error:', error)
      return NextResponse.json({
        result: generateFallbackContent(action, topic, content, tone),
        source: 'template',
      })
    }

    const data = await response.json()
    const result = data.choices[0]?.message?.content || ''

    return NextResponse.json({ result, source: 'ai' })
  } catch (error) {
    console.error('AI content error:', error)
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    )
  }
}

function buildUserMessage(
  action: string,
  content?: string,
  topic?: string,
  tone?: string,
  keywords?: string[]
): string {
  switch (action) {
    case 'generate_blog':
      return `Write a blog post about: ${topic}${keywords?.length ? `\nTarget keywords: ${keywords.join(', ')}` : ''}${tone ? `\nTone: ${tone}` : ''}`
    case 'optimize_seo':
      return `Optimize the SEO for this content:\n\n${content}`
    case 'summarize':
      return `Summarize this content:\n\n${content}`
    case 'generate_cta':
      return `Generate CTAs for: ${topic || content}`
    case 'rewrite':
      return `Rewrite in a ${tone} tone:\n\n${content}`
    default:
      return content || topic || ''
  }
}

function generateFallbackContent(
  action: string,
  topic?: string,
  content?: string,
  tone?: string
): string {
  switch (action) {
    case 'generate_blog':
      return `# ${topic || 'AI Infrastructure in Africa'}\n\n## Introduction\n\nThe rapid advancement of artificial intelligence is reshaping industries across Africa. At McAforo, we're at the forefront of building the intelligent infrastructure that powers this transformation.\n\n## The Opportunity\n\nAfrica's unique challenges — from healthcare access to agricultural optimization — present unprecedented opportunities for AI-driven solutions.\n\n## Our Approach\n\nMcAforo's enterprise-grade AI platforms are designed specifically for the industries that matter most:\n\n- **Construction AI** — Smart project management and predictive analytics\n- **Healthcare AI** — Diagnostic support and patient management systems\n- **Agricultural AI** — Precision farming and supply chain optimization\n\n## Looking Forward\n\nAs we continue to invest in research and development at McAforo Labs, we're building the operating systems that will power Africa's next generation of intelligent enterprises.\n\n---\n\n*Ready to transform your operations with AI? [Contact us](/contact) for a consultation.*`
    case 'optimize_seo':
      return JSON.stringify({
        metaTitle: 'AI Infrastructure Solutions for Africa | McAforo',
        metaDescription: 'Enterprise-grade AI infrastructure and automation solutions for construction, healthcare, and agriculture across Africa.',
        keywords: ['AI infrastructure Africa', 'enterprise AI Ghana', 'intelligent automation', 'smart systems Africa'],
        suggestions: ['Add more internal links', 'Include statistics and data points', 'Add schema markup for the article type'],
      }, null, 2)
    case 'summarize':
      return content?.substring(0, 200) + '...' || 'Content summary placeholder'
    case 'generate_cta':
      return '1. "Schedule Your AI Infrastructure Consultation"\n2. "Transform Your Operations — Get Started Today"\n3. "Discover How AI Can Power Your Enterprise"'
    case 'rewrite':
      return content || 'Rewritten content will appear here'
    default:
      return 'Generated content will appear here'
  }
}
