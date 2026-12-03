'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react'

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number; color: string }[] = []

    const colors = ['rgba(0,102,255,', 'rgba(139,92,246,', 'rgba(0,212,255,', 'rgba(16,185,129,']

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }

    const init = () => {
      resize()
      const w = canvas.offsetWidth
      const h = canvas.offsetHeight
      particles = Array.from({ length: 100 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2.5 + 0.5,
        opacity: Math.random() * 0.7 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }))
    }

    const draw = () => {
      const w = canvas.offsetWidth
      const h = canvas.offsetHeight
      ctx.clearRect(0, 0, w, h)

      particles.forEach((p, i) => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `${p.color}${p.opacity})`
        ctx.fill()

        for (let j = i + 1; j < particles.length; j++) {
          const dx = p.x - particles[j].x
          const dy = p.y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 100) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `${p.color}${0.08 * (1 - dist / 100)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      })

      animationId = requestAnimationFrame(draw)
    }

    init()
    draw()
    window.addEventListener('resize', init)
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', init)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />
}

export function CinematicHero() {
  const scrollToContent = () => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
  }

  return (
    <section className="relative min-h-dvh w-full overflow-hidden bg-hero-gradient">
      {/* Animated grid */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-60 animate-grid-fade" />

      {/* Radial glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-radial-glow opacity-70" />
      <div className="absolute top-20 right-[15%] w-80 h-80 rounded-full bg-[#0066FF]/10 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-32 left-[10%] w-96 h-96 rounded-full bg-[#8B5CF6]/10 blur-[140px] animate-pulse-glow [animation-delay:1.5s]" />
      <div className="absolute top-[30%] right-[5%] w-64 h-64 rounded-full bg-[#00D4FF]/8 blur-[100px] animate-float" />
      <div className="absolute bottom-[20%] right-[30%] w-48 h-48 rounded-full bg-[#10B981]/8 blur-[80px] animate-float-slow" />

      {/* Particle canvas */}
      <ParticleCanvas />

      {/* Main content */}
      <div className="relative z-10 container flex flex-col items-center justify-center min-h-dvh text-center px-4 pt-24 pb-16">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#0066FF]/30 bg-[#0066FF]/10 backdrop-blur-sm animate-border-glow">
            <Sparkles className="h-4 w-4 text-[#00D4FF]" />
            <span className="text-sm font-medium text-[#00D4FF]">
              Africa&apos;s AI Infrastructure Company
            </span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight max-w-5xl"
        >
          <span className="text-white">Building Africa&apos;s</span>
          <br />
          <span className="bg-gradient-to-r from-[#0066FF] via-[#8B5CF6] to-[#00D4FF] bg-clip-text text-transparent bg-[size:200%] animate-text-gradient">
            AI Infrastructure Future.
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-6 sm:mt-8 text-lg sm:text-xl text-white/60 max-w-3xl leading-relaxed"
        >
          McAforo designs intelligent systems, AI-powered platforms and smart
          infrastructure that help industries operate smarter, grow faster and serve
          Africa&apos;s future.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-10 sm:mt-12 flex flex-col sm:flex-row gap-4"
        >
          <Link
            href="/solutions"
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:shadow-[#0066FF]/25"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#0066FF] to-[#8B5CF6] animate-gradient-shift bg-[size:200%]" />
            <span className="relative z-10">Explore Our Ecosystem</span>
            <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white border border-white/20 bg-white/5 backdrop-blur-sm rounded-xl hover:bg-white/10 hover:border-[#0066FF]/40 transition-all duration-300"
          >
            Partner With McAforo
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="mt-16 sm:mt-20 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10"
        >
          {[
            { value: '7+', label: 'Industries Served', color: '#0066FF' },
            { value: '4', label: 'AI Platforms', color: '#8B5CF6' },
            { value: '99.9%', label: 'System Uptime', color: '#10B981' },
            { value: '50yr', label: 'Vision Horizon', color: '#00D4FF' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl lg:text-4xl font-heading font-bold" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="mt-1 text-xs sm:text-sm text-white/50">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollToContent}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-white/40 hover:text-[#00D4FF] transition-colors"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="text-xs font-medium uppercase tracking-widest">Discover</span>
        <ChevronDown className="h-5 w-5" />
      </motion.button>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#030014] to-transparent" />
    </section>
  )
}
