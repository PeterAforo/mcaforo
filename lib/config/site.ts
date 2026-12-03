export const siteConfig = {
  name: 'McAforo',
  tagline: 'Websites and systems that help your organisation run better.',
  description:
    'McAforo builds professional websites, school and hospital management systems, and custom software for businesses, schools, churches and hospitals across Ghana.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://mcaforo.com',
  contact: {
    email: 'hello@mcaforo.com',
    phone: '+233 24 911 6439',
    whatsapp: 'https://wa.me/233249116439',
    address: 'D75, Salamander Close, Lashibi, Tema-Ghana',
  },
  social: {
    linkedin: '#',
    twitter: '#',
    facebook: '#',
    instagram: '#',
  },
} as const

export const navigation = {
  main: [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Products', href: '/products' },
    { name: 'Projects', href: '/projects' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact' },
  ],
  footer: {
    solutions: [
      { name: 'Construction AI', href: '/solutions/construction-ai' },
      { name: 'Healthcare AI', href: '/solutions/healthcare-ai' },
      { name: 'Smart Infrastructure', href: '/solutions/smart-infrastructure' },
      { name: 'Enterprise Automation', href: '/solutions/enterprise-automation' },
      { name: 'IoT & Telemetry', href: '/solutions/iot-telemetry' },
    ],
    company: [
      { name: 'About', href: '/about' },
      { name: 'Careers', href: '/careers' },
      { name: 'Case Studies', href: '/case-studies' },
      { name: 'Insights', href: '/insights' },
      { name: 'Investors', href: '/investors' },
      { name: 'Contact', href: '/contact' },
    ],
    platforms: [
      { name: 'Construction AI OS', href: '/ai-systems#construction' },
      { name: 'Hospital AI OS', href: '/ai-systems#healthcare' },
      { name: 'Smart Infrastructure Platform', href: '/ai-systems#infrastructure' },
      { name: 'AI Automation Suite', href: '/ai-systems#automation' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
    ],
  },
} as const

export const industries = [
  {
    title: 'Construction AI',
    description: 'Predictive project management, resource optimization, and safety intelligence for construction.',
    icon: 'Building2',
    href: '/industries/construction',
  },
  {
    title: 'Healthcare AI',
    description: 'Intelligent hospital systems, patient flow optimization, and diagnostic support.',
    icon: 'Heart',
    href: '/industries/healthcare',
  },
  {
    title: 'Smart Infrastructure',
    description: 'IoT-powered monitoring, predictive maintenance, and digital twin systems.',
    icon: 'Network',
    href: '/industries/infrastructure',
  },
  {
    title: 'IoT & Telemetry',
    description: 'Real-time sensor networks, edge computing, and operational data streams.',
    icon: 'Cpu',
    href: '/industries/iot',
  },
  {
    title: 'Government Digitization',
    description: 'Citizen service platforms, digital governance, and public sector automation.',
    icon: 'Landmark',
    href: '/industries/government',
  },
  {
    title: 'Agriculture Technology',
    description: 'Precision farming, supply chain intelligence, and climate-adaptive systems.',
    icon: 'Sprout',
    href: '/industries/agriculture',
  },
  {
    title: 'Enterprise Automation',
    description: 'Workflow intelligence, process mining, and AI-driven operational efficiency.',
    icon: 'Zap',
    href: '/industries/enterprise',
  },
] as const

export const platforms = [
  {
    title: 'Construction AI OS',
    description: 'End-to-end intelligence for construction lifecycle management — from planning to handover.',
    metrics: ['40% faster delivery', '60% fewer delays', 'Real-time visibility'],
    color: '#0066FF',
  },
  {
    title: 'Hospital AI OS',
    description: 'Operational intelligence for modern healthcare — patient flow, resource allocation, predictive care.',
    metrics: ['30% efficiency gain', 'Predictive alerts', 'Smart scheduling'],
    color: '#10B981',
  },
  {
    title: 'Smart Infrastructure Platform',
    description: 'Monitor, predict, and optimize infrastructure assets with IoT and AI-powered analytics.',
    metrics: ['Real-time monitoring', 'Predictive maintenance', 'Digital twins'],
    color: '#8B5CF6',
  },
  {
    title: 'AI Automation Suite',
    description: 'Enterprise-grade automation combining AI agents, workflow engines, and decision intelligence.',
    metrics: ['80% task automation', 'AI-driven decisions', 'Scalable workflows'],
    color: '#00D4FF',
  },
] as const

export const labsFocusAreas = [
  { title: 'AI Agents', description: 'Autonomous systems that reason, plan, and execute complex tasks.' },
  { title: 'Robotics', description: 'Physical automation for construction, logistics, and manufacturing.' },
  { title: 'Digital Twins', description: 'Virtual replicas of physical assets for simulation and optimization.' },
  { title: 'Edge AI', description: 'On-device intelligence for low-latency, offline-capable systems.' },
  { title: 'Smart Cities', description: 'Integrated urban intelligence systems for African metropolises.' },
  { title: 'Predictive Infrastructure', description: 'AI models that anticipate failures before they occur.' },
  { title: 'Cybersecurity', description: 'AI-powered threat detection and autonomous defense systems.' },
] as const

export const whyMcAforo = [
  { title: 'AI-First Engineering', description: 'Every system we build starts with intelligence at its core.' },
  { title: 'African Operational Expertise', description: 'Deep understanding of infrastructure challenges across the continent.' },
  { title: 'Infrastructure-Scale Thinking', description: 'We architect systems designed for national and continental impact.' },
  { title: 'Industry-Specific Intelligence', description: 'Purpose-built AI trained on domain-specific operational data.' },
  { title: 'Automation-Driven Systems', description: 'Eliminating manual processes through intelligent automation.' },
  { title: 'Enterprise-Ready Architecture', description: 'Production-grade systems with security, scale, and reliability built in.' },
] as const
