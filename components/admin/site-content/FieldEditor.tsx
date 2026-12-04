'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ImageIcon, Library, Plus, Trash2, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { MediaPicker } from '@/components/admin/MediaPicker'
import { mediaUrl } from '@/lib/media/url'
import type { MediaItem } from '@/lib/media/client'
import type { Field } from '@/lib/site-content/schema'
import { cn } from '@/lib/utils'

type Obj = Record<string, unknown>

/** A blank value for a field, used when adding a list item. */
export function blankValue(field: Field): unknown {
  switch (field.kind) {
    case 'toggle':
      return false
    case 'select':
      return field.options[0]?.value ?? ''
    case 'strings':
    case 'list':
      return []
    default:
      return ''
  }
}

function blankItem(fields: Field[]): Obj {
  return Object.fromEntries(fields.map((f) => [f.key, blankValue(f)]))
}

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr
  const next = arr.slice()
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it)
  return next
}

/* ------------------------------------------------------------------ */

function FieldLabel({ field, htmlFor }: { field: Field; htmlFor?: string }) {
  return (
    <div className="mb-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-foreground">
        {field.label}
      </label>
      {field.help && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{field.help}</p>}
    </div>
  )
}

const inputClass = 'bg-card focus-visible:ring-gold/40 focus-visible:border-gold'

export function FieldEditor({
  field,
  value,
  onChange,
  idPrefix,
}: {
  field: Field
  value: unknown
  onChange: (v: unknown) => void
  idPrefix: string
}) {
  const id = `${idPrefix}-${field.key}`

  switch (field.kind) {
    case 'text':
      return (
        <div>
          <FieldLabel field={field} htmlFor={id} />
          <Input
            id={id}
            className={inputClass}
            value={typeof value === 'string' ? value : ''}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )
    case 'textarea':
      return (
        <div>
          <FieldLabel field={field} htmlFor={id} />
          <Textarea
            id={id}
            className={inputClass}
            rows={field.rows ?? 3}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )
    case 'toggle':
      return (
        <div className="flex items-start justify-between gap-6 rounded-xl border border-border bg-sand/40 px-4 py-3">
          <div>
            <label htmlFor={id} className="text-[13px] font-medium text-foreground">
              {field.label}
            </label>
            {field.help && <p className="mt-0.5 text-xs text-muted-foreground">{field.help}</p>}
          </div>
          <Switch id={id} checked={value === true} onCheckedChange={(v) => onChange(v)} />
        </div>
      )
    case 'select':
      return (
        <div>
          <FieldLabel field={field} htmlFor={id} />
          <select
            id={id}
            value={typeof value === 'string' ? value : field.options[0]?.value}
            onChange={(e) => onChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
          >
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )
    case 'image':
      return <ImageField field={field} id={id} value={typeof value === 'string' ? value : ''} onChange={onChange} />
    case 'strings':
      return <StringsField field={field} id={id} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />
    case 'list':
      return (
        <ListField
          field={field}
          idPrefix={id}
          value={Array.isArray(value) ? (value as Obj[]) : []}
          onChange={onChange}
        />
      )
  }
}

/* ------------------------------------------------------------------ */

export function ImageField({
  field,
  id,
  value,
  onChange,
}: {
  field: Field
  id: string
  value: string
  onChange: (v: unknown) => void
}) {
  const [open, setOpen] = useState(false)
  const [broken, setBroken] = useState(false)

  return (
    <div>
      <FieldLabel field={field} htmlFor={id} />
      <div className="flex gap-4">
        <div className="relative flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-sand/60">
          {value && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setBroken(true)}
              onLoad={() => setBroken(false)}
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-muted-foreground/60" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
              <Library className="mr-1.5 h-4 w-4" />
              Choose from library
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}>
                <X className="mr-1 h-4 w-4" />
                Remove
              </Button>
            )}
          </div>
          <Input
            id={id}
            className={cn(inputClass, 'text-xs')}
            placeholder="…or paste an image link"
            value={value}
            onChange={(e) => {
              setBroken(false)
              onChange(e.target.value)
            }}
          />
          {broken && <p className="text-xs text-destructive">This link doesn’t load as an image.</p>}
        </div>
      </div>
      <MediaPicker
        open={open}
        onOpenChange={setOpen}
        accept="image"
        title={`Choose: ${field.label}`}
        onSelect={(m) => {
          const item = Array.isArray(m) ? m[0] : (m as MediaItem)
          const url = mediaUrl(item, 'lg') ?? mediaUrl(item, 'original')
          if (url) {
            setBroken(false)
            onChange(url)
          }
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */

function RowButtons({
  index,
  count,
  onMove,
  onRemove,
  canRemove,
}: {
  index: number
  count: number
  onMove: (to: number) => void
  onRemove: () => void
  canRemove: boolean
}) {
  return (
    <div className="flex shrink-0 items-center">
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label="Move up">
        <ArrowUp className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label="Move down">
        <ArrowDown className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-destructive"
        disabled={!canRemove}
        onClick={onRemove}
        aria-label="Remove"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}

function StringsField({
  field,
  id,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: 'strings' }>
  id: string
  value: string[]
  onChange: (v: unknown) => void
}) {
  const atMax = field.max !== undefined && value.length >= field.max
  const long = value.some((v) => v.length > 80)
  return (
    <div>
      <FieldLabel field={field} htmlFor={`${id}-0`} />
      <div className="space-y-2">
        {value.map((v, i) => (
          <div key={i} className="flex items-start gap-2">
            {long ? (
              <Textarea
                id={`${id}-${i}`}
                rows={3}
                className={inputClass}
                value={v}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
              />
            ) : (
              <Input
                id={`${id}-${i}`}
                className={inputClass}
                value={v}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
              />
            )}
            <RowButtons
              index={i}
              count={value.length}
              onMove={(to) => onChange(move(value, i, to))}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
              canRemove
            />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" disabled={atMax} onClick={() => onChange([...value, ''])}>
          <Plus className="mr-1 h-4 w-4" />
          Add {(field.itemLabel ?? 'item').toLowerCase()}
        </Button>
      </div>
    </div>
  )
}

function ListField({
  field,
  idPrefix,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: 'list' }>
  idPrefix: string
  value: Obj[]
  onChange: (v: unknown) => void
}) {
  const [open, setOpen] = useState<number | null>(value.length === 1 ? 0 : null)
  const min = field.min ?? 0
  const atMax = field.max !== undefined && value.length >= field.max
  const fixed = field.min !== undefined && field.min === field.max

  return (
    <div>
      <div className="mb-2 flex items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-foreground">{field.label}</p>
          {field.help && <p className="mt-0.5 text-xs text-muted-foreground">{field.help}</p>}
        </div>
        <span className="text-xs text-muted-foreground">
          {value.length} {value.length === 1 ? field.itemLabel.toLowerCase() : `${field.itemLabel.toLowerCase()}s`}
        </span>
      </div>
      <div className="space-y-2">
        {value.map((item, i) => {
          const isOpen = open === i
          const title = (field.titleKey && typeof item[field.titleKey] === 'string' && (item[field.titleKey] as string)) || ''
          return (
            <div key={i} className={cn('rounded-xl border bg-card transition-colors', isOpen ? 'border-gold/50 shadow-sm' : 'border-border')}>
              <div className="flex items-center gap-2 py-1.5 pl-3 pr-1.5">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand font-display text-xs text-foreground">
                    {i + 1}
                  </span>
                  <span className="truncate text-sm text-foreground">
                    {title || <span className="text-muted-foreground">{field.itemLabel} {i + 1}</span>}
                  </span>
                  <ChevronDown className={cn('ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
                </button>
                <RowButtons
                  index={i}
                  count={value.length}
                  onMove={(to) => {
                    onChange(move(value, i, to))
                    if (isOpen) setOpen(to)
                  }}
                  onRemove={() => {
                    onChange(value.filter((_, j) => j !== i))
                    setOpen(null)
                  }}
                  canRemove={value.length > min}
                />
              </div>
              {isOpen && (
                <div className="space-y-4 border-t border-border px-4 py-4">
                  {field.fields.map((sub) => (
                    <FieldEditor
                      key={sub.key}
                      field={sub}
                      idPrefix={`${idPrefix}-${i}`}
                      value={item[sub.key]}
                      onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...x, [sub.key]: v } : x)))}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {!fixed && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={atMax}
            onClick={() => {
              onChange([...value, blankItem(field.fields)])
              setOpen(value.length)
            }}
          >
            <Plus className="mr-1 h-4 w-4" />
            Add {field.itemLabel.toLowerCase()}
          </Button>
        )}
      </div>
    </div>
  )
}
