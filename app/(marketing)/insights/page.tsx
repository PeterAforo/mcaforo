'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Clock, Tag } from 'lucide-react'

const featuredInsight = {
  title: 'The Future of AI in African Construction: From Manual Oversight to Predictive Intelligence',
  excerpt: 'How AI-powered systems are transforming construction project management across Africa — reducing delays by 40% and providing real-time visibility into every project stage.',
  category: 'Construction AI',
  readTime: '8 min read',
  date: 'May 2025',
  href: '/insights/ai-african-construction',
}

const insights = [
  {
    title: 'Building Smart Hospitals: AI Operating Systems for Healthcare',
    excerpt: 'Exploring how intelligent hospital platforms can solve Africa\'s healthcare resource allocation challenges.',
    category: 'Healthcare AI',
    readTime: '6 min read',
    date: 'April 2025',
    href: '/insights/smart-hospitals',
  },
  {
    title: 'Edge AI: Deploying Intelligence in Low-Connectivity Environments',
    excerpt: 'Technical strategies for deploying AI systems in environments where reliable internet connectivity cannot be guaranteed.',
    category: 'Edge Computing',
    readTime: '10 min read',
    date: 'March 2025',
    href: '/insights/edge-ai-deployment',
  },
  {
    title: 'Intelligent Infrastructure: The Digital Twin Revolution in Africa',
    excerpt: 'How digital twin technology enables predictive maintenance and asset optimization for African infrastructure.',
    category: 'Smart Infrastructure',
    readTime: '7 min read',
    date: 'March 2025',
    href: '/insights/digital-twin-africa',
  },
  {
    title: 'Enterprise Automation: Beyond RPA to Intelligent Process Orchestration',
    excerpt: 'Why traditional RPA is insufficient for African enterprises and how AI-driven automation delivers real operational transformation.',
    category: 'Automation',
    readTime: '5 min read',
    date: 'February 2025',
    href: '/insights/enterprise-automation',
  },
  {
    title: 'AI-Powered Government: Digitizing Public Services at Scale',
    excerpt: 'Case studies and frameworks for deploying citizen-facing AI systems in African government institutions.',
    category: 'Government AI',
    readTime: '9 min read',
    date: 'January 2025',
    href: '/insights/ai-government-services',
  },
  {
    title: 'Precision Agriculture: AI Systems for African Farming',
    excerpt: 'How predictive models and IoT sensors are enabling climate-adaptive agriculture across the continent.',
    category: 'Agriculture Tech',
    readTime: '6 min read',
    date: 'January 2025',
    href: '/insights/precision-agriculture-ai',
  },
]

const categories = ['All', 'Construction AI', 'Healthcare AI', 'Smart Infrastructure', 'Automation', 'Edge Computing', 'Government AI']

export default function InsightsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] opacity-20" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Insights</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Thought Leadership in{' '}
              <span className="italic font-normal text-gold">
                AI & Infrastructure
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              Deep dives into AI systems, smart infrastructure, and the technology strategies 
              driving Africa&apos;s industrial transformation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="relative py-6 bg-sand/50 border-y border-border">
        <div className="container">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  cat === 'All'
                    ? 'bg-secondary text-foreground border border-border'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Article */}
      <section className="relative py-16 overflow-hidden bg-sand/50">
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Link
              href={featuredInsight.href}
              className="group block relative p-8 sm:p-12 rounded-2xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-500 overflow-hidden"
            >
              <div className="hidden" />
              <div className="relative z-10 max-w-3xl">
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 rounded-md text-xs font-medium bg-secondary text-foreground border border-border">
                    Featured
                  </span>
                  <span className="text-xs text-muted-foreground">{featuredInsight.category}</span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-medium text-foreground mb-4 group-hover:text-foreground transition-colors">
                  {featuredInsight.title}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">{featuredInsight.excerpt}</p>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {featuredInsight.readTime}
                  </span>
                  <span className="text-xs text-muted-foreground">{featuredInsight.date}</span>
                </div>
              </div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="relative py-16 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="container relative z-10">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {insights.map((insight, index) => (
              <motion.div
                key={insight.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <Link
                  href={insight.href}
                  className="group flex flex-col h-full p-6 rounded-2xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-300"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Tag className="h-3.5 w-3.5 text-foreground" />
                    <span className="text-xs font-medium text-foreground">{insight.category}</span>
                  </div>
                  <h3 className="font-heading text-base font-semibold text-foreground mb-3 group-hover:text-foreground transition-colors leading-snug">
                    {insight.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
                    {insight.excerpt}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {insight.readTime}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground mb-4">
              Stay Ahead of the Curve
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get our latest research, case studies, and industry insights delivered monthly.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-border/50 focus:ring-1 focus:ring-black/5 transition-all"
              />
              <button
                type="submit"
                className="px-6 py-3 text-sm font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all"
              >
                Subscribe
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </>
  )
}
