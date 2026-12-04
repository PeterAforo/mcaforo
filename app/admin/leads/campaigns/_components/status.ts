export const CAMPAIGN_STATUS: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: 'Draft', cls: 'bg-muted text-foreground border-border' },
  RUNNING: { label: 'Sending', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PAUSED: { label: 'Paused', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  COMPLETED: { label: 'Finished', cls: 'bg-muted text-muted-foreground border-border' },
}

export const RECIPIENT_STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'In sequence', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  INTERESTED: { label: 'Interested', cls: 'bg-gold/10 text-foreground border-gold/40' },
  NOT_NOW: { label: 'Not now', cls: 'bg-muted text-muted-foreground border-border' },
  UNSUBSCRIBED: { label: 'Unsubscribed', cls: 'bg-red-500/10 text-red-700 border-red-500/20' },
  COMPLETED: { label: 'No reply', cls: 'bg-muted text-muted-foreground border-border' },
  FAILED: { label: 'Failed', cls: 'bg-red-500/10 text-red-700 border-red-500/20' },
}
