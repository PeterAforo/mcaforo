/**
 * Site content: the editable text and images of the public pages.
 *
 * This file is client-safe. It holds two things:
 *   - PAGES: the field definitions the admin form is built from
 *   - DEFAULTS: the current wording and photos, used to seed the database and
 *     as a fallback whenever a value has not been saved yet
 *
 * Stored values are merged over DEFAULTS (objects key by key, lists replace
 * the default list as a whole), so a page always has everything it needs.
 *
 * Storage: see lib/site-content/server.ts.
 */

const u = (id: string, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`

/* ------------------------------------------------------------------ */
/* Field definitions                                                   */
/* ------------------------------------------------------------------ */

interface FieldBase {
  key: string
  label: string
  help?: string
}

export type Field =
  | (FieldBase & { kind: 'text'; placeholder?: string })
  | (FieldBase & { kind: 'textarea'; rows?: number })
  | (FieldBase & { kind: 'image' })
  | (FieldBase & { kind: 'toggle' })
  | (FieldBase & { kind: 'select'; options: { value: string; label: string }[] })
  | (FieldBase & { kind: 'strings'; itemLabel?: string; max?: number })
  | (FieldBase & {
      kind: 'list'
      itemLabel: string
      /** Field shown as each item's title in the collapsed row. */
      titleKey?: string
      fields: Field[]
      min?: number
      max?: number
    })

export interface ManagedElsewhere {
  label: string
  href: string
  note: string
}

export interface SectionDef {
  key: string
  title: string
  description?: string
  fields: Field[]
  /** Content in this section that lives in another admin screen. */
  elsewhere?: ManagedElsewhere[]
}

export interface PageDef {
  key: SiteContentPage
  title: string
  description: string
  /** Public URL, for the "View page" link. */
  path?: string
  sections: SectionDef[]
}

/* Reusable field groups */

const heroFields = (opts: { image?: boolean } = {}): Field[] => [
  { kind: 'text', key: 'eyebrow', label: 'Small label above the headline' },
  { kind: 'text', key: 'headline', label: 'Headline' },
  {
    kind: 'text',
    key: 'headlineAccent',
    label: 'Headline ending (gold italic)',
    help: 'Shown right after the headline, in gold italics.',
  },
  { kind: 'textarea', key: 'intro', label: 'Intro paragraph', rows: 3 },
  ...(opts.image
    ? ([
        { kind: 'image', key: 'image', label: 'Photo' },
        { kind: 'text', key: 'imageAlt', label: 'Photo description (for screen readers)' },
        {
          kind: 'text',
          key: 'imageFocus',
          label: 'Photo focus point',
          help: 'Which part of the photo stays in view when it is cropped, e.g. "center 30%".',
        },
      ] as Field[])
    : []),
]

const ctaFields = (opts: { primaryHref?: boolean; secondaryHref?: boolean } = {}): Field[] => [
  { kind: 'text', key: 'heading', label: 'Heading' },
  {
    kind: 'textarea',
    key: 'text',
    label: 'Text',
    rows: 2,
    help: 'You can write {phone}, {email} or {address} and the contact details from Site settings are filled in.',
  },
  { kind: 'text', key: 'primaryLabel', label: 'Main button text' },
  ...(opts.primaryHref ? ([{ kind: 'text', key: 'primaryHref', label: 'Main button link' }] as Field[]) : []),
  { kind: 'text', key: 'secondaryLabel', label: 'Second button text' },
  ...(opts.secondaryHref
    ? ([{ kind: 'text', key: 'secondaryHref', label: 'Second button link' }] as Field[])
    : []),
]

const authFields: Field[] = [
  { kind: 'text', key: 'eyebrow', label: 'Small label' },
  { kind: 'text', key: 'headline', label: 'Headline' },
  { kind: 'textarea', key: 'description', label: 'Text under the headline', rows: 2 },
  {
    kind: 'text',
    key: 'mobileHeadline',
    label: 'Short headline on phones',
    help: 'Shown on the photo banner on small screens.',
  },
  { kind: 'image', key: 'image', label: 'Photo' },
  { kind: 'text', key: 'imageAlt', label: 'Photo description (for screen readers)' },
  {
    kind: 'text',
    key: 'imageFocus',
    label: 'Photo focus point (large screens)',
    help: 'e.g. "center", "56% center" or "center 30%".',
  },
  { kind: 'text', key: 'mobileFocus', label: 'Photo focus point (phones)' },
]

const CARD_OPTIONS = [
  { value: 'none', label: 'No card' },
  { value: 'school', label: 'School dashboard card' },
  { value: 'hospital', label: 'Clinic card' },
  { value: 'web', label: 'Website card' },
]

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

export type SiteContentPage =
  | 'home'
  | 'about'
  | 'services'
  | 'products'
  | 'projects'
  | 'contact'
  | 'blog'
  | 'auth'
  | 'global'

export const PAGES: PageDef[] = [
  {
    key: 'home',
    title: 'Home',
    description: 'The slideshow at the top, and every section below it.',
    path: '/',
    sections: [
      {
        key: 'hero',
        title: 'Slideshow',
        description: 'The full-screen photo slides at the top of the home page.',
        fields: [
          {
            kind: 'list',
            key: 'slides',
            label: 'Slides',
            itemLabel: 'Slide',
            titleKey: 'label',
            min: 1,
            max: 6,
            fields: [
              { kind: 'text', key: 'label', label: 'Short name (shown under the progress bar)' },
              { kind: 'text', key: 'eyebrow', label: 'Small label above the headline' },
              { kind: 'text', key: 'titleLine1', label: 'Headline, first line' },
              { kind: 'text', key: 'titleLine2', label: 'Headline, second line (gold italic)' },
              { kind: 'textarea', key: 'text', label: 'Text under the headline', rows: 2 },
              { kind: 'image', key: 'image', label: 'Background photo' },
              { kind: 'text', key: 'alt', label: 'Photo description (for screen readers)' },
              {
                kind: 'text',
                key: 'focus',
                label: 'Photo focus point',
                help: 'Which part of the photo stays in view, e.g. "center 35%".',
              },
              {
                kind: 'select',
                key: 'card',
                label: 'Floating card (large screens)',
                options: CARD_OPTIONS,
                help: 'The card text is edited in the three card sections below.',
              },
            ],
          },
          { kind: 'text', key: 'primaryLabel', label: 'WhatsApp button text' },
          { kind: 'text', key: 'secondaryLabel', label: 'Second button text' },
          { kind: 'text', key: 'secondaryHref', label: 'Second button link' },
          { kind: 'text', key: 'liveLabel', label: 'Badge on the floating cards', help: 'e.g. "Live".' },
        ],
      },
      {
        key: 'cardSchool',
        title: 'Slideshow card: school dashboard',
        description: 'An example dashboard so visitors can picture the school system.',
        fields: [
          { kind: 'text', key: 'title', label: 'Card title' },
          { kind: 'text', key: 'sub', label: 'Card subtitle' },
          { kind: 'text', key: 'metricLabel', label: 'Main figure label' },
          { kind: 'text', key: 'metricValue', label: 'Main figure', help: 'Amounts are in cedis, e.g. "GH₵ 184,250".' },
          { kind: 'text', key: 'metricNote', label: 'Note under the figure' },
          { kind: 'text', key: 'tile1Label', label: 'Left box label' },
          { kind: 'text', key: 'tile1Value', label: 'Left box value' },
          { kind: 'text', key: 'tile2Label', label: 'Right box label' },
          { kind: 'text', key: 'tile2Value', label: 'Right box value' },
        ],
      },
      {
        key: 'cardHospital',
        title: 'Slideshow card: clinic',
        fields: [
          { kind: 'text', key: 'title', label: 'Card title' },
          { kind: 'text', key: 'sub', label: 'Card subtitle' },
          { kind: 'text', key: 'metricLabel', label: 'Main figure label' },
          { kind: 'text', key: 'metricValue', label: 'Main figure' },
          { kind: 'text', key: 'metricNote', label: 'Note under the figure' },
          {
            kind: 'list',
            key: 'rows',
            label: 'Appointments',
            itemLabel: 'Appointment',
            titleKey: 'time',
            max: 3,
            fields: [
              { kind: 'text', key: 'time', label: 'Time' },
              { kind: 'text', key: 'text', label: 'Patient and visit' },
            ],
          },
        ],
      },
      {
        key: 'cardWebsite',
        title: 'Slideshow card: website',
        fields: [
          { kind: 'text', key: 'title', label: 'Card title' },
          { kind: 'text', key: 'sub', label: 'Card subtitle' },
          { kind: 'text', key: 'stat1Label', label: 'First figure label' },
          { kind: 'text', key: 'stat1Value', label: 'First figure' },
          { kind: 'text', key: 'stat2Label', label: 'Second figure label' },
          { kind: 'text', key: 'stat2Value', label: 'Second figure' },
          { kind: 'text', key: 'message', label: 'Message strip' },
        ],
      },
      {
        key: 'audience',
        title: 'Who we serve strip',
        fields: [
          { kind: 'text', key: 'intro', label: 'Text on the left' },
          {
            kind: 'list',
            key: 'items',
            label: 'Groups',
            itemLabel: 'Group',
            titleKey: 'label',
            max: 6,
            fields: [
              { kind: 'text', key: 'label', label: 'Name' },
              { kind: 'text', key: 'icon', label: 'Icon name', help: 'A Lucide icon name, e.g. Store, School, Church.' },
            ],
          },
        ],
      },
      {
        key: 'offerings',
        title: 'What we build',
        description:
          'Exactly four cards. The 1st and 3rd are small cards, the 2nd is the large photo card, the 4th is the wide strip.',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
          { kind: 'textarea', key: 'intro', label: 'Intro', rows: 2 },
          { kind: 'text', key: 'featureBadge', label: 'Badge on the large photo card' },
          { kind: 'image', key: 'featureImage', label: 'Photo on the large card' },
          { kind: 'text', key: 'featureImageAlt', label: 'Photo description' },
          {
            kind: 'list',
            key: 'items',
            label: 'Cards',
            itemLabel: 'Card',
            titleKey: 'title',
            min: 4,
            max: 4,
            fields: [
              { kind: 'text', key: 'title', label: 'Title' },
              { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
              { kind: 'strings', key: 'points', label: 'Bullet points', max: 3 },
              { kind: 'text', key: 'href', label: 'Link' },
              { kind: 'text', key: 'icon', label: 'Icon name', help: 'A Lucide icon name, e.g. Globe.' },
            ],
          },
        ],
      },
      {
        key: 'why',
        title: 'Why McAforo',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
          { kind: 'textarea', key: 'text', label: 'Text', rows: 3 },
          { kind: 'image', key: 'image1', label: 'Tall photo (left)' },
          { kind: 'text', key: 'image1Alt', label: 'Tall photo description' },
          { kind: 'image', key: 'image2', label: 'Top right photo' },
          { kind: 'text', key: 'image2Alt', label: 'Top right photo description' },
          { kind: 'image', key: 'image3', label: 'Bottom right photo' },
          { kind: 'text', key: 'image3Alt', label: 'Bottom right photo description' },
          {
            kind: 'list',
            key: 'reasons',
            label: 'Reasons',
            itemLabel: 'Reason',
            titleKey: 'title',
            max: 6,
            fields: [
              { kind: 'text', key: 'title', label: 'Title' },
              { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
            ],
          },
        ],
      },
      {
        key: 'process',
        title: 'How it works',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
        ],
        elsewhere: [
          { label: 'Process steps', href: '/admin/content/process-steps', note: 'The numbered steps.' },
        ],
      },
      {
        key: 'blog',
        title: 'From the blog',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
          { kind: 'text', key: 'linkLabel', label: 'Link text' },
        ],
        elsewhere: [{ label: 'Blog', href: '/admin/blog', note: 'The three latest articles.' }],
      },
      {
        key: 'cta',
        title: 'Closing call to action',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          ...ctaFields({ secondaryHref: true }),
          { kind: 'image', key: 'image', label: 'Photo' },
          { kind: 'text', key: 'imageAlt', label: 'Photo description' },
        ],
      },
    ],
  },
  {
    key: 'about',
    title: 'About',
    description: 'The About page.',
    path: '/about',
    sections: [
      { key: 'hero', title: 'Top of the page', fields: heroFields({ image: true }) },
      {
        key: 'stats',
        title: 'Figures strip',
        fields: [],
        elsewhere: [{ label: 'Stats', href: '/admin/content/stats', note: 'The four figures under the photo.' }],
      },
      {
        key: 'story',
        title: 'Our story',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
          { kind: 'strings', key: 'paragraphs', label: 'Paragraphs', itemLabel: 'Paragraph' },
          { kind: 'textarea', key: 'highlight', label: 'Closing paragraph (darker text)', rows: 2 },
        ],
      },
      {
        key: 'focus',
        title: 'What we focus on',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
          {
            kind: 'list',
            key: 'items',
            label: 'Focus areas',
            itemLabel: 'Area',
            titleKey: 'title',
            max: 6,
            fields: [
              { kind: 'text', key: 'title', label: 'Title' },
              { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
            ],
          },
        ],
      },
      {
        key: 'values',
        title: 'How we work',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          { kind: 'text', key: 'heading', label: 'Heading' },
        ],
        elsewhere: [{ label: 'Values', href: '/admin/content/values', note: 'The four promises with icons.' }],
      },
      { key: 'cta', title: 'Closing call to action', fields: ctaFields({ secondaryHref: true }) },
    ],
  },
  {
    key: 'services',
    title: 'Services',
    description: 'The Services page around the list of services.',
    path: '/services',
    sections: [
      {
        key: 'hero',
        title: 'Top of the page',
        fields: heroFields(),
        elsewhere: [{ label: 'Services', href: '/admin/content/services', note: 'The service cards.' }],
      },
      {
        key: 'cards',
        title: 'Service cards',
        fields: [{ kind: 'text', key: 'linkLabel', label: 'Link text on each card' }],
      },
      { key: 'cta', title: 'Closing call to action', fields: ctaFields({ primaryHref: true, secondaryHref: true }) },
    ],
  },
  {
    key: 'products',
    title: 'Products',
    description: 'The Products page around the list of ready-made systems.',
    path: '/products',
    sections: [
      {
        key: 'hero',
        title: 'Top of the page',
        fields: heroFields(),
        elsewhere: [{ label: 'Products', href: '/admin/content/products', note: 'Each system, its photo and features.' }],
      },
      {
        key: 'cards',
        title: 'Product buttons',
        fields: [
          { kind: 'text', key: 'demoLabel', label: 'Demo request button' },
          { kind: 'text', key: 'liveDemoLabel', label: 'Live demo button (when a demo link is set)' },
        ],
      },
      {
        key: 'cta',
        title: 'Closing call to action',
        description: 'The second button opens WhatsApp.',
        fields: ctaFields({ primaryHref: true }),
      },
    ],
  },
  {
    key: 'projects',
    title: 'Projects',
    description: 'The Projects page around the list of projects.',
    path: '/projects',
    sections: [
      {
        key: 'hero',
        title: 'Top of the page',
        fields: heroFields(),
        elsewhere: [
          {
            label: 'Portfolio',
            href: '/admin/content/portfolio',
            note: 'Each project, its photo, tags and results.',
          },
        ],
      },
      {
        key: 'list',
        title: 'Project cards',
        fields: [
          {
            kind: 'toggle',
            key: 'showClientDetails',
            label: 'Show client names and results',
            help: 'Leave off while the projects are samples. Turn on once they are real case studies.',
          },
          { kind: 'text', key: 'sampleLabel', label: 'Label shown instead of the client name' },
          { kind: 'textarea', key: 'notice', label: 'Notice above the projects (while client names are hidden)', rows: 2 },
          { kind: 'text', key: 'resultsLabel', label: 'Results heading' },
        ],
      },
      { key: 'cta', title: 'Closing call to action', fields: ctaFields({ primaryHref: true, secondaryHref: true }) },
    ],
  },
  {
    key: 'contact',
    title: 'Contact',
    description: 'The Contact page and quote form.',
    path: '/contact',
    sections: [
      { key: 'hero', title: 'Top of the page', fields: heroFields() },
      {
        key: 'info',
        title: 'Contact details panel',
        fields: [
          { kind: 'text', key: 'heading', label: 'Heading' },
          { kind: 'text', key: 'text', label: 'Text' },
          { kind: 'text', key: 'emailLabel', label: 'Email label' },
          { kind: 'text', key: 'phoneLabel', label: 'Phone label' },
          { kind: 'text', key: 'locationLabel', label: 'Location label' },
          { kind: 'text', key: 'whatsappHeading', label: 'WhatsApp box heading' },
          { kind: 'textarea', key: 'whatsappText', label: 'WhatsApp box text', rows: 2 },
        ],
        elsewhere: [
          { label: 'Site settings', href: '/admin/settings/site', note: 'Phone, email, address and WhatsApp link.' },
        ],
      },
      {
        key: 'form',
        title: 'Quote form',
        fields: [
          { kind: 'text', key: 'heading', label: 'Heading' },
          { kind: 'text', key: 'text', label: 'Text' },
          { kind: 'strings', key: 'serviceOptions', label: '"What do you need?" choices', itemLabel: 'Choice' },
          { kind: 'text', key: 'submitLabel', label: 'Send button' },
          { kind: 'text', key: 'successTitle', label: 'Message after sending: title' },
          { kind: 'text', key: 'successText', label: 'Message after sending: text' },
        ],
      },
    ],
  },
  {
    key: 'blog',
    title: 'Blog',
    description: 'The heading of the blog list.',
    path: '/blog',
    sections: [
      {
        key: 'hero',
        title: 'Top of the page',
        fields: [
          { kind: 'text', key: 'title', label: 'Title' },
          { kind: 'textarea', key: 'subtitle', label: 'Subtitle', rows: 2 },
          { kind: 'text', key: 'emptyText', label: 'Text when there are no posts' },
        ],
        elsewhere: [{ label: 'Blog', href: '/admin/blog', note: 'The articles.' }],
      },
    ],
  },
  {
    key: 'auth',
    title: 'Sign-in pages',
    description: 'The photo panel on the login, sign-up and password pages.',
    path: '/login',
    sections: [
      {
        key: 'login',
        title: 'Log in',
        fields: [
          ...authFields,
          {
            kind: 'strings',
            key: 'chips',
            label: 'Floating labels on the photo',
            itemLabel: 'Label',
            max: 3,
            help: 'Shown on wide screens. Up to three.',
          },
        ],
      },
      {
        key: 'signup',
        title: 'Create account',
        fields: [
          ...authFields,
          { kind: 'strings', key: 'chips', label: 'Floating labels on the photo', itemLabel: 'Label', max: 3 },
        ],
      },
      { key: 'forgot', title: 'Forgot password', fields: authFields },
      { key: 'reset', title: 'Choose a new password', fields: authFields },
    ],
  },
  {
    key: 'global',
    title: 'Header & footer',
    description: 'Text shown on every page.',
    sections: [
      {
        key: 'header',
        title: 'Header',
        fields: [
          { kind: 'text', key: 'quoteLabel', label: 'Quote button text' },
          { kind: 'text', key: 'quoteHref', label: 'Quote button link' },
          { kind: 'text', key: 'loginLabel', label: 'Client login link text' },
          { kind: 'text', key: 'whatsappLabel', label: 'WhatsApp button text (phone menu)' },
        ],
        elsewhere: [{ label: 'Menus', href: '/admin/menus', note: 'The page links in the header and footer.' }],
      },
      {
        key: 'footer',
        title: 'Footer',
        fields: [
          { kind: 'textarea', key: 'blurb', label: 'Short description under the logo', rows: 2 },
          { kind: 'text', key: 'whatsappLabel', label: 'WhatsApp button text' },
          { kind: 'text', key: 'buildHeading', label: 'First column heading' },
          {
            kind: 'list',
            key: 'buildLinks',
            label: 'First column links',
            itemLabel: 'Link',
            titleKey: 'label',
            max: 8,
            fields: [
              { kind: 'text', key: 'label', label: 'Text' },
              { kind: 'text', key: 'href', label: 'Link' },
            ],
          },
          { kind: 'text', key: 'companyHeading', label: 'Second column heading' },
          { kind: 'text', key: 'contactHeading', label: 'Contact column heading' },
          { kind: 'text', key: 'copyright', label: 'Copyright line', help: 'The © and year are added for you.' },
        ],
        elsewhere: [
          { label: 'Site settings', href: '/admin/settings/site', note: 'Phone, email, address and WhatsApp link.' },
        ],
      },
    ],
  },
]

export function getPageDef(key: string): PageDef | undefined {
  return PAGES.find((p) => p.key === key)
}

/* ------------------------------------------------------------------ */
/* Current content (defaults + seed)                                   */
/* ------------------------------------------------------------------ */

export type HeroCard = 'none' | 'school' | 'hospital' | 'web'

const home = {
  hero: {
    slides: [
      {
        label: 'Schools',
        eyebrow: 'School management system',
        titleLine1: 'Run your school',
        titleLine2: 'without the paperwork.',
        text: 'Admissions, fees, results and parent communication in one simple system your staff will actually use.',
        image: u('1653566031471-85365f8d0ae0', 1800),
        alt: 'Two young students working together on a computer',
        focus: '65% 40%',
        card: 'school' as HeroCard,
      },
      {
        label: 'Hospitals',
        eyebrow: 'Hospital management system',
        titleLine1: 'Better care starts',
        titleLine2: 'with better records.',
        text: 'Patient records, appointments, pharmacy and billing for hospitals and clinics across Ghana.',
        image: u('1576091160550-2173dba999ef', 1800),
        alt: 'A doctor updating patient records on a laptop',
        focus: 'center 50%',
        card: 'hospital' as HeroCard,
      },
      {
        label: 'Websites',
        eyebrow: 'Business websites',
        titleLine1: 'A website that makes',
        titleLine2: 'people trust you.',
        text: 'Fast, professional websites for businesses and churches, with WhatsApp and call buttons built in.',
        image: u('1531482615713-2afd69097998', 1800),
        alt: 'Young developers reviewing code together',
        focus: '60% 35%',
        card: 'web' as HeroCard,
      },
      {
        label: 'Made in Ghana',
        eyebrow: 'Web & software studio · Tema',
        titleLine1: 'Built in Ghana,',
        titleLine2: 'for the people we know.',
        text: 'A local team, clear quotes in cedis, and real support on WhatsApp and phone.',
        image: u('1573167101669-476636b96cea', 1800),
        alt: 'A young African team working at laptops in a modern office',
        focus: 'center 45%',
        card: 'none' as HeroCard,
      },
    ],
    primaryLabel: 'Chat with us on WhatsApp',
    secondaryLabel: 'See our work',
    secondaryHref: '/projects',
    liveLabel: 'Live',
  },
  cardSchool: {
    title: 'School dashboard',
    sub: 'Second term · Week 7',
    metricLabel: 'Fees collected',
    metricValue: 'GH₵ 184,250',
    metricNote: '↑ 12% vs last term',
    tile1Label: 'Attendance',
    tile1Value: '96.4%',
    tile2Label: 'Reports sent',
    tile2Value: '412 parents',
  },
  cardHospital: {
    title: 'Clinic today',
    sub: 'Outpatients · Morning',
    metricLabel: 'Patients seen',
    metricValue: '128',
    metricNote: 'Average wait 14 min',
    rows: [
      { time: '09:30', text: 'A. Mensah · Consultation' },
      { time: '09:45', text: 'K. Owusu · Lab results' },
    ],
  },
  cardWebsite: {
    title: 'Your website',
    sub: 'This week',
    stat1Label: 'Visitors',
    stat1Value: '2,431',
    stat2Label: 'WhatsApp chats',
    stat2Value: '37',
    message: 'New enquiry: “Do you deliver to Kumasi?”',
  },
  audience: {
    intro: 'Built for the organisations that keep Ghana running',
    items: [
      { icon: 'Store', label: 'Businesses & SMEs' },
      { icon: 'School', label: 'Schools' },
      { icon: 'Church', label: 'Churches' },
      { icon: 'Stethoscope', label: 'Hospitals & clinics' },
    ],
  },
  offerings: {
    eyebrow: 'What we build',
    heading: 'Four things, done properly.',
    intro:
      'We keep our focus narrow so every project gets our full attention, from the first conversation to long after launch.',
    featureBadge: 'Most requested',
    featureImage: u('1653566031285-8e198bca09d5'),
    featureImageAlt: 'A student using a school system on a laptop',
    items: [
      {
        icon: 'Globe',
        title: 'Business websites',
        text: 'A fast, professional website that makes people trust you and makes it easy to reach you.',
        points: ['Mobile-first design', 'WhatsApp and call buttons', 'Easy to update yourself'],
        href: '/services',
      },
      {
        icon: 'GraduationCap',
        title: 'School management system',
        text: 'Admissions, fees, results, attendance and parent communication, all in one place.',
        points: ['Report cards in minutes', 'Fee tracking & SMS reminders', 'Parent & teacher portals'],
        href: '/products',
      },
      {
        icon: 'HeartPulse',
        title: 'Hospital management system',
        text: 'Patient records, appointments, pharmacy and billing for hospitals and clinics.',
        points: ['Digital patient records', 'Billing & insurance claims', 'Pharmacy & lab modules'],
        href: '/products',
      },
      {
        icon: 'Layers',
        title: 'Custom software',
        text: 'When off-the-shelf tools don’t fit, we build software around the way you already work.',
        points: ['Inventory & sales systems', 'Membership & donations', 'Dashboards & reports'],
        href: '/services',
      },
    ],
  },
  why: {
    eyebrow: 'Why McAforo',
    heading: 'Technology that works the way Ghana works.',
    text: 'Most of our clients come to us through referrals. That only happens when people feel looked after, so that’s how we work.',
    image1: u('1573164713712-03790a178651'),
    image1Alt: 'Two young women with laptops beside a server room',
    image2: u('1612299273045-362a39972259', 900),
    image2Alt: 'A smiling developer working on a laptop',
    image3: u('1528901166007-3784c7dd3653'),
    image3Alt: 'A developer pointing at code on a laptop screen',
    reasons: [
      { title: 'A local team you can meet', text: 'We’re in Tema. Visit us, or we’ll come to you.' },
      { title: 'Clear quotes in cedis', text: 'You know the full price before we start. No surprises.' },
      { title: 'Support on WhatsApp and phone', text: 'Real people who answer, in the channels you already use.' },
      { title: 'We train your staff', text: 'Hands-on training so your team is confident from day one.' },
    ],
  },
  process: {
    eyebrow: 'How it works',
    heading: 'Simple from start to finish.',
  },
  blog: {
    eyebrow: 'From the blog',
    heading: 'Practical advice for growing organisations.',
    linkLabel: 'All articles',
  },
  cta: {
    eyebrow: 'Let’s talk',
    heading: 'Tell us what you need. We’ll take it from there.',
    text: 'A friendly first conversation, a clear quote in cedis, and no obligation.',
    primaryLabel: 'WhatsApp us',
    secondaryLabel: 'Request a quote',
    secondaryHref: '/contact',
    image: u('1573164574511-73c773193279'),
    imageAlt: 'A team meeting around laptops in a modern office',
  },
}

const about = {
  hero: {
    eyebrow: 'About McAforo',
    headline: 'A Ghanaian team building technology for',
    headlineAccent: 'the people we know.',
    intro:
      "We're a web and software studio in Tema. We build websites, school and hospital management systems, and custom software for businesses, schools, churches and hospitals across Ghana.",
    image: u('1573164574397-dd250bc8a598', 2000),
    imageAlt: 'Young professionals working at laptops in a bright office',
    imageFocus: 'center 40%',
  },
  stats: {},
  story: {
    eyebrow: 'Our story',
    heading: "Good technology shouldn't be out of reach.",
    paragraphs: [
      'Too many schools still track fees in exercise books. Clinics lose patient files. Small businesses miss customers because nobody can find them online.',
      'We started McAforo to fix that with tools built for how things actually work here: prices in cedis, support on WhatsApp, training for your staff, and systems that keep working when the internet is slow.',
    ],
    highlight:
      "Most of our clients come to us through referrals. We take that as the best sign we're doing the job right.",
  },
  focus: {
    eyebrow: 'What we focus on',
    heading: 'Three things, done properly.',
    items: [
      {
        title: 'Websites',
        text: 'Fast, professional websites for businesses, churches and schools, with WhatsApp and call buttons built in.',
      },
      {
        title: 'School & hospital systems',
        text: 'Ready-made management systems we set up, adapt and support, so you can go digital without starting from scratch.',
      },
      {
        title: 'Custom builds',
        text: 'Software designed around the way your organisation already works, from inventory to membership and donations.',
      },
    ],
  },
  values: {
    eyebrow: 'How we work',
    heading: 'What you can expect from us.',
  },
  cta: {
    heading: "Come and meet us, or we'll come to you.",
    text: "We're at {address}. Call {phone} or send us a WhatsApp message.",
    primaryLabel: 'WhatsApp us',
    secondaryLabel: 'See our work',
    secondaryHref: '/projects',
  },
}

const services = {
  hero: {
    eyebrow: 'Services',
    headline: 'Everything you need to',
    headlineAccent: 'go digital.',
    intro:
      'Websites, management systems and custom software, plus the hosting, training and support that keep them working.',
  },
  cards: { linkLabel: 'Explore Service' },
  cta: {
    heading: 'Not sure what you need?',
    text: "Tell us about your organisation and we'll recommend the simplest solution that works, with a clear quote in cedis.",
    primaryLabel: 'Talk to us',
    primaryHref: '/contact',
    secondaryLabel: 'See our work',
    secondaryHref: '/projects',
  },
}

const products = {
  hero: {
    eyebrow: 'Ready-made systems',
    headline: 'Systems that run your',
    headlineAccent: 'school, church or hospital.',
    intro:
      'Proven management systems we set up for you, adapt to how you work, and support after launch. Hosted online, so you can use them from any phone or laptop.',
  },
  cards: { demoLabel: 'Request Demo', liveDemoLabel: 'Live Demo' },
  cta: {
    heading: 'Want to see it working?',
    text: "We'll walk you through a live demo and give you a clear price in cedis.",
    primaryLabel: 'Request a Demo',
    primaryHref: '/contact',
    secondaryLabel: 'Chat on WhatsApp',
  },
}

const projects = {
  hero: {
    eyebrow: 'Our work',
    headline: "Work we're",
    headlineAccent: 'proud of.',
    intro: 'The kinds of websites and systems we build for businesses, schools, churches and hospitals.',
  },
  list: {
    showClientDetails: false,
    sampleLabel: 'Sample project',
    notice:
      'These are sample projects showing the kind of work we do. Full client case studies are coming soon.',
    resultsLabel: 'Key Results',
  },
  cta: {
    heading: 'Ready to start your project?',
    text: "Tell us what you need and we'll send a clear plan and quote in cedis.",
    primaryLabel: 'Get a quote',
    primaryHref: '/contact',
    secondaryLabel: 'Explore Services',
    secondaryHref: '/services',
  },
}

const contact = {
  hero: {
    eyebrow: 'Contact',
    headline: 'Tell us what you need.',
    headlineAccent: "We'll take it from there.",
    intro:
      "Whether it's a new website, a school or hospital system, or something custom, we'll listen, give you a clear quote in cedis, and explain exactly what you'll get.",
  },
  info: {
    heading: 'Get in Touch',
    text: 'Call, email, WhatsApp or visit our office in Tema.',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    locationLabel: 'Location',
    whatsappHeading: 'Prefer WhatsApp?',
    whatsappText: "It's the quickest way to reach us. Send a message and a real person will reply.",
  },
  form: {
    heading: 'Request a quote',
    text: 'A few details help us give you an accurate price.',
    serviceOptions: [
      'Business website',
      'School management system',
      'Hospital management system',
      'Church management system',
      'Custom software',
      'Website maintenance & support',
      'Other',
    ],
    submitLabel: 'Send request',
    successTitle: 'Message sent!',
    successText: "We'll get back to you as soon as possible.",
  },
}

const blog = {
  hero: {
    title: 'Blog',
    subtitle: 'Insights, tutorials, and updates on technology, business automation, and digital transformation.',
    emptyText: 'Blog posts coming soon. Check back later for insights and updates.',
  },
}

const auth = {
  login: {
    eyebrow: 'Client portal & admin',
    headline: 'Your projects, invoices and support, in one place.',
    description: 'Websites, school and hospital systems, built and looked after in Tema, Ghana.',
    mobileHeadline: 'Projects, invoices and support in one place.',
    image: u('1653566031535-bcf33e1c2893', 2000),
    imageAlt: 'A team reviewing a project on laptops',
    imageFocus: 'center',
    mobileFocus: 'center 35%',
    chips: ['School fees in GH₵', 'Reports sent', 'Project on track'],
  },
  signup: {
    eyebrow: 'Create your account',
    headline: 'Start your project with McAforo.',
    description:
      'One account for your website, school or hospital system: follow progress, pay invoices and reach our team in Tema.',
    mobileHeadline: 'Start your project with McAforo.',
    image: u('1573162915955-6a8ba9d2fe20', 2000),
    imageAlt: 'A young woman working on a laptop by an office window',
    imageFocus: '60% center',
    mobileFocus: 'center 30%',
    chips: ['Track milestones', 'Pay invoices online', 'Talk to support'],
  },
  forgot: {
    eyebrow: 'Account help',
    headline: "Let's get you back in.",
    description: "It happens to everyone. We'll email you a secure link so you can choose a new password.",
    mobileHeadline: "Let's get you back in.",
    image: u('1604933762021-54a5858c9832', 1600),
    imageAlt: 'A young woman working on a laptop at her desk',
    imageFocus: 'center 35%',
    mobileFocus: 'center 25%',
  },
  reset: {
    eyebrow: 'Account help',
    headline: 'A fresh start for your account.',
    description:
      "Choose a new password and you'll be back to your projects, invoices and support in a moment.",
    mobileHeadline: 'Choose a new password.',
    image: u('1604933762021-54a5858c9832', 1600),
    imageAlt: 'A young woman working on a laptop at her desk',
    imageFocus: 'center 35%',
    mobileFocus: 'center 25%',
  },
}

const global = {
  header: {
    quoteLabel: 'Get a quote',
    quoteHref: '/contact',
    loginLabel: 'Client login',
    whatsappLabel: 'Chat on WhatsApp',
  },
  footer: {
    blurb: 'Websites and management systems for Ghanaian businesses, schools, churches and hospitals.',
    whatsappLabel: 'Chat with us on WhatsApp',
    buildHeading: 'What we build',
    buildLinks: [
      { label: 'Business websites', href: '/services' },
      { label: 'School management system', href: '/products' },
      { label: 'Hospital management system', href: '/products' },
      { label: 'Custom software', href: '/services' },
    ],
    companyHeading: 'Company',
    contactHeading: 'Talk to us',
    copyright: 'McAforo. Made in Tema, Ghana.',
  },
}

export const DEFAULTS = { home, about, services, products, projects, contact, blog, auth, global }

export type SiteContent = typeof DEFAULTS
export type PageContent<K extends SiteContentPage> = SiteContent[K]

/* ------------------------------------------------------------------ */
/* Collections seeded alongside (existing models)                      */
/* ------------------------------------------------------------------ */

/** Home "How it works" steps, stored in the ProcessStep collection. */
export const DEFAULT_PROCESS_STEPS = [
  { title: 'Talk to us', description: 'A call, a WhatsApp message or a visit. Tell us what you need.' },
  { title: 'Proposal & quote', description: 'A clear plan, timeline and fixed price in cedis.' },
  { title: 'Build & review', description: 'You see progress every week and give feedback as we go.' },
  { title: 'Launch & support', description: 'We go live, train your team and stay on hand afterwards.' },
]

/**
 * Projects page items, stored in the Portfolio collection. Tags, icon and
 * highlights live in Portfolio.results as { tags, highlights, icon }.
 * These are sample projects (dummy client names and figures).
 */
export const DEFAULT_PROJECTS = [
  {
    slug: 'ghanatech-ecommerce',
    client: 'GhanaTech Solutions',
    title: 'E-Commerce Platform',
    description:
      'Full-stack e-commerce solution with payment integration, inventory management, and real-time order tracking.',
    heroImage: 'https://images.unsplash.com/photo-1620831468075-db24ca183258?w=900&q=80&auto=format&fit=crop',
    tags: ['Web Development', 'Payment Integration', 'Cloud Hosting'],
    icon: 'Globe',
    highlights: ['200% increase in online sales', '50% reduction in order processing time'],
  },
  {
    slug: 'accra-medical-hms',
    client: 'Accra Medical Center',
    title: 'Hospital Management System',
    description:
      'Comprehensive patient management and appointment scheduling system with electronic health records and billing.',
    heroImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
    tags: ['Software Development', 'Database Design', 'Training'],
    icon: 'Database',
    highlights: ['40% faster patient check-in', '99.9% uptime achieved'],
  },
  {
    slug: 'farmconnect-mobile',
    client: 'FarmConnect Ghana',
    title: 'Mobile Farming App',
    description:
      'Mobile application connecting farmers with buyers and providing market insights, weather data, and best practices.',
    heroImage: 'https://images.unsplash.com/photo-1540058404349-2e5fabf32d75?w=900&q=80&auto=format&fit=crop',
    tags: ['Mobile App', 'API Development', 'UI/UX Design'],
    icon: 'Smartphone',
    highlights: ['5,000+ active farmers', '30% better market prices'],
  },
  {
    slug: 'edufirst-lms',
    client: 'EduFirst Academy',
    title: 'Learning Management System',
    description:
      'Online learning platform with video courses, assessments, certifications, and student progress tracking.',
    heroImage: 'https://images.unsplash.com/photo-1758876201901-68f8f413bf4c?w=900&q=80&auto=format&fit=crop',
    tags: ['Web Development', 'Cloud Hosting', 'Content Management'],
    icon: 'Code2',
    highlights: ['10,000+ students enrolled', '95% course completion rate'],
  },
  {
    slug: 'tema-logistics-tracking',
    client: 'Tema Port Authority',
    title: 'Logistics Tracking System',
    description:
      'Real-time cargo tracking and logistics management with automated notifications and reporting dashboards.',
    heroImage: 'https://images.unsplash.com/photo-1562910859-be83f1df7b56?w=900&q=80&auto=format&fit=crop',
    tags: ['Software Development', 'API Integration', 'Data Analytics'],
    icon: 'Globe',
    highlights: ['60% faster cargo processing', 'Real-time visibility for 100+ clients'],
  },
  {
    slug: 'grace-church-platform',
    client: 'Grace Community Church',
    title: 'Church Management Platform',
    description:
      'Complete church management solution with member database, donation tracking, and communication tools.',
    heroImage: 'https://images.unsplash.com/photo-1655720357872-ce227e4164ba?w=900&q=80&auto=format&fit=crop',
    tags: ['Web Development', 'Mobile App', 'Payment Integration'],
    icon: 'Database',
    highlights: ['3,000+ members managed', '50% increase in online donations'],
  },
]

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/**
 * Merge saved values over defaults. Objects merge key by key; arrays and
 * scalars replace the default. Values of the wrong shape are ignored.
 */
export function mergeContent<T>(defaults: T, stored: unknown): T {
  if (stored === undefined || stored === null) return defaults
  if (Array.isArray(defaults)) return (Array.isArray(stored) ? stored : defaults) as T
  if (isPlainObject(defaults)) {
    if (!isPlainObject(stored)) return defaults
    const out: Record<string, unknown> = { ...stored }
    for (const k of Object.keys(defaults)) {
      out[k] = mergeContent((defaults as Record<string, unknown>)[k], stored[k])
    }
    return out as T
  }
  if (typeof defaults === 'boolean') return (typeof stored === 'boolean' ? stored : defaults) as T
  if (typeof defaults === 'string') return (typeof stored === 'string' ? stored : defaults) as T
  return stored as T
}

export interface ContactDetails {
  phone: string
  email: string
  address: string
  whatsapp: string
}

/** Replace {phone}, {email} and {address} with the live contact details. */
export function fillContact(text: string, c: ContactDetails): string {
  return text
    .replace(/\{phone\}/g, c.phone)
    .replace(/\{email\}/g, c.email)
    .replace(/\{address\}/g, c.address)
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
