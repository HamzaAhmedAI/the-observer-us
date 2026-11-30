/* ============================================================
   Page-view tracking — increments viewCount on published articles.
   POST /api/track/view  { category, slug }
   Fire-and-forget; best-effort, never throws to the caller.

   BATCHED (2026-11-30, Neon compute quota): views accumulate in
   memory and flush to Postgres at most every 30 minutes, only
   when there is something pending — a page view itself never
   touches the DB. Pending counts are lost on a server restart;
   acceptable for a vanity counter (GA4 is the real analytics).
   ============================================================ */

import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { logger } from '@/lib/logger'

const FLUSH_INTERVAL_MS = 30 * 60 * 1000

type PendingView = { category: string; slug: string; count: number }

const pending = new Map<string, PendingView>()
let flushing = false

async function flushPendingViews(): Promise<void> {
  if (flushing || pending.size === 0) return
  flushing = true
  const batch = Array.from(pending.values())
  pending.clear()
  try {
    const payload = await getPayload({ config })
    for (const item of batch) {
      try {
        const found = await payload.find({
          collection: 'articles',
          where: {
            slug: { equals: item.slug },
            'category.slug': { equals: item.category },
            _status: { equals: 'published' },
          } as import('payload').Where,
          depth: 0,
          limit: 1,
          overrideAccess: true,
        })
        const doc = found.docs[0] as { id?: string | number; viewCount?: number } | undefined
        if (!doc?.id) continue
        await payload.update({
          collection: 'articles',
          id: doc.id,
          data: { viewCount: (doc.viewCount ?? 0) + item.count },
          overrideAccess: true,
          // A view-count bump is not a publish: skip the revalidate/
          // notify hook so flushes don't churn page caches.
          context: { skipPublishHook: true },
        })
      } catch (err) {
        logger.warn('[track/view] flush item failed', { error: (err as Error).message })
      }
    }
  } catch (err) {
    logger.warn('[track/view] flush failed', { error: (err as Error).message })
  } finally {
    flushing = false
  }
}

const flushTimer = setInterval(() => {
  void flushPendingViews()
}, FLUSH_INTERVAL_MS)
if (typeof flushTimer.unref === 'function') flushTimer.unref()

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { category?: string; slug?: string }
    if (!body.category || !body.slug) {
      return NextResponse.json({ ok: false, error: 'category+slug required' }, { status: 400 })
    }

    const key = `${body.category}/${body.slug}`
    const existing = pending.get(key)
    if (existing) {
      existing.count += 1
    } else {
      pending.set(key, { category: body.category, slug: body.slug, count: 1 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    logger.warn('[track/view] failed', { error: (err as Error).message })
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
