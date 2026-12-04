'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Send, Loader2, ArrowRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { Turnstile } from '@/components/ui/turnstile'
import { siteConfig } from '@/lib/config/site'

const services = [
  'Business website',
  'School management system',
  'Hospital management system',
  'Church management system',
  'Custom software',
  'Website maintenance & support',
  'Other',
]

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const formLoadedAt = useRef(Date.now())
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      company: formData.get('company'),
      service: formData.get('service'),
      message: formData.get('message'),
      website: formData.get('website'),
      formLoadedAt: formLoadedAt.current,
      'cf-turnstile-response': turnstileToken,
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        toast({
          title: 'Message sent!',
          description: "We'll get back to you as soon as possible.",
        })
        e.currentTarget.reset()
      } else {
        throw new Error('Failed to send message')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-25" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Contact</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Tell us what you need.{' '}
              <span className="italic font-normal text-gold">
                We&apos;ll take it from there.
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              Whether it&apos;s a new website, a school or hospital system, or something custom,
              we&apos;ll listen, give you a clear quote in cedis, and explain exactly what you&apos;ll get.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="container relative z-10">
          <div className="grid gap-12 lg:grid-cols-3">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-heading text-2xl font-medium text-foreground mb-2">Get in Touch</h2>
                <p className="text-sm text-muted-foreground">
                  Call, email, WhatsApp or visit our office in Tema.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { icon: Mail, label: 'Email', value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
                  { icon: Phone, label: 'Phone', value: siteConfig.contact.phone, href: `tel:${siteConfig.contact.phone.replace(/\s/g, '')}` },
                  { icon: MapPin, label: 'Location', value: siteConfig.contact.address, href: null },
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:border-border transition-all duration-300"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                      <item.icon className="h-5 w-5 text-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.label}</p>
                      {item.href ? (
                        <a href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm text-muted-foreground">{item.value}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              <a href={siteConfig.contact.whatsapp} className="block rounded-2xl bg-primary p-6 text-primary-foreground transition-colors hover:bg-primary/90">
                <h3 className="font-display text-xl">Prefer WhatsApp?</h3>
                <p className="mt-1.5 text-sm text-primary-foreground/75">
                  It&apos;s the quickest way to reach us. Send a message and a real person will reply.
                </p>
              </a>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="rounded-2xl border border-border bg-card p-8">
                <h2 className="font-heading text-xl font-medium text-foreground mb-1">Request a quote</h2>
                <p className="text-sm text-muted-foreground mb-8">
                  A few details help us give you an accurate price.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Honeypot — invisible to humans, bots fill it in */}
                  <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-foreground/80">Full Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="Your name"
                        required
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-border/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-foreground/80">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@company.com"
                        required
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-border/50"
                      />
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-foreground/80">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+233 00 000 0000"
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-border/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company" className="text-foreground/80">Organization</Label>
                      <Input
                        id="company"
                        name="company"
                        placeholder="Business, school, church or hospital"
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-border/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="service" className="text-foreground/80">What do you need?</Label>
                    <Select name="service">
                      <SelectTrigger className="bg-background border-border text-foreground">
                        <SelectValue placeholder="Choose one" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((service) => (
                          <SelectItem key={service} value={service}>
                            {service}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-foreground/80">Project Details *</Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Tell us a little about your organisation and what you want to achieve..."
                      rows={5}
                      required
                      className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-border/50"
                    />
                  </div>

                  <Turnstile onToken={setTurnstileToken} />

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 hover:shadow-lg hover:shadow-black/5 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send request
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}
