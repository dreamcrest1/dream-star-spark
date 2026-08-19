// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.

import { writeFileSync } from "fs"
import { resolve } from "path"

import { productPath } from "../src/lib/productSlug"

const BASE_URL = "https://dreamstarsolution.com"

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY

interface SitemapEntry {
  path: string
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"
  priority?: string
}

const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/products", changefreq: "daily", priority: "0.9" },
  { path: "/categories", changefreq: "weekly", priority: "0.8" },
  { path: "/ai-tools", changefreq: "daily", priority: "0.8" },
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/contact", changefreq: "yearly", priority: "0.5" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
]

// SEO category landing pages (keep in sync with src/lib/seoCategories.ts)
const extraSlugs = [
  "group-buy-tools",
  "toolsurf-alternative",
  "flikover-alternative",
  "toolszap-alternative",
  "seotooladda-alternative",
]

const categorySlugs = [
  "ott-subscriptions",
  "international-ott",
  "writing-tools",
  "software-keys",
  "cloud-services",
  "video-editing",
  "seo-tools",
  "lead-generation",
]

async function fetchRows(table: string, select: string, filter = ""): Promise<any[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return []
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/${table}?select=${select}${filter}&limit=2000`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } },
    )
    if (!res.ok) return []
    return (await res.json()) as any[]
  } catch {
    return []
  }
}

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  )

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n")
}

async function main() {
  const entries: SitemapEntry[] = [
    ...staticEntries,
    ...[...categorySlugs, ...extraSlugs].map((s) => ({
      path: `/${s}`,
      changefreq: "weekly" as const,
      priority: "0.8",
    })),
  ]

  const products = await fetchRows("products", "id,name")
  for (const p of products) {
    entries.push({ path: productPath(p), changefreq: "weekly", priority: "0.7" })
  }

  const blogs = await fetchRows("blogs", "slug", "&published=eq.true")
  for (const b of blogs) {
    if (b.slug) entries.push({ path: `/blog/${b.slug}`, changefreq: "monthly", priority: "0.6" })
  }

  writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries))
  console.log(`sitemap.xml written (${entries.length} entries)`)
}

main()
