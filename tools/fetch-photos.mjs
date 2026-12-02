#!/usr/bin/env node
/*
  Downloads the stock vehicle photos listed in src/data/photos.json into
  assets/images/ so the site serves its own copies instead of loading them
  from Unsplash and Pexels.

    node tools/fetch-photos.mjs        # skips photos already downloaded
    python3 tools/images.py            # then make the responsive copies

  Needs Node 18+ (for fetch). Both licences allow this: free for commercial
  use, no permission needed. Sources are listed in assets/images/CREDITS.md.
*/
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const list = JSON.parse(readFileSync(join(root, 'src/data/photos.json'), 'utf8'))
const WIDTH = 2400

const url = (p) =>
  p.source === 'pexels'
    ? `https://images.pexels.com/photos/${p.key}/pexels-photo-${p.key}.jpeg?auto=compress&cs=srgb&w=${WIDTH}`
    : `https://images.unsplash.com/photo-${p.key}?w=${WIDTH}&q=90&fm=jpg`

let failed = 0
for (const [id, p] of Object.entries(list)) {
  const dest = join(root, 'assets/images', `${p.local}.jpg`)
  if (existsSync(dest)) {
    console.log(`${id}: already there`)
    continue
  }
  try {
    const res = await fetch(url(p))
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    mkdirSync(dirname(dest), { recursive: true })
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
    console.log(`${id}: saved ${p.local}.jpg`)
  } catch (e) {
    failed++
    console.error(`${id}: ${e.message}`)
  }
}
if (failed) process.exit(1)
console.log('\nNow run: python3 tools/images.py')
