/*
  Runs before every build (npm run build). Photos the client uploads in the
  content manager land in public/photos/uploads/ at full size (phone photos are
  5-8 MB). This makes a web-sized copy of each one (WebP, at most 1280 px wide,
  turned the right way up) in public/photos/uploads/web/ and points
  src/content/site.json at the copies, so the client never has to resize
  anything. Photos that are already small WebP files are left alone.

  A photo that cannot be read (for example an iPhone HEIC file) keeps its
  original address and is listed as a warning; the build still goes ahead.
*/
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
const contentFile = join(root, 'src/content/site.json')
const PREFIX = '/photos/uploads/'
const WEB = '/photos/uploads/web/'
const MAX_WIDTH = 1280
const SMALL = 450 * 1024 // a WebP under this size is already fine

const content = JSON.parse(readFileSync(contentFile, 'utf8'))
const done = new Map()
let changed = 0

async function optimize(path) {
  if (done.has(path)) return done.get(path)
  let out = path
  const file = join(root, 'public', path)
  if (!path.startsWith(WEB) && existsSync(file)) {
    const small = extname(path).toLowerCase() === '.webp' && statSync(file).size <= SMALL
    if (!small) {
      try {
        const bytes = readFileSync(file)
        const hash = createHash('sha1').update(bytes).digest('hex').slice(0, 8)
        const name = basename(path, extname(path)).replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60)
        out = `${WEB}${name}-${hash}.webp`
        const target = join(root, 'public', out)
        if (!existsSync(target)) {
          mkdirSync(join(root, 'public', WEB), { recursive: true })
          await sharp(bytes)
            .rotate() // follow the camera's orientation
            .resize({ width: MAX_WIDTH, withoutEnlargement: true })
            .webp({ quality: 70 })
            .toFile(target)
          console.log(`photo: ${path} -> ${out} (${Math.round(statSync(target).size / 1024)} KB)`)
        }
      } catch (e) {
        console.warn(`photo: could not resize ${path} (${e.message}); it is used as uploaded`)
        out = path
      }
    }
  } else if (!existsSync(file)) {
    console.warn(`photo: ${path} is in site.json but not in public/`)
  }
  done.set(path, out)
  return out
}

async function walk(node) {
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) node[i] = await visit(node[i])
  } else if (node && typeof node === 'object') {
    for (const k of Object.keys(node)) node[k] = await visit(node[k])
  }
  return node
}
async function visit(v) {
  if (typeof v === 'string' && v.startsWith(PREFIX)) {
    const out = await optimize(v)
    if (out !== v) changed++
    return out
  }
  return walk(v)
}

await walk(content)
if (changed) {
  writeFileSync(contentFile, JSON.stringify(content, null, 2) + '\n')
  console.log(`photos: ${changed} address(es) in site.json now point at web-sized copies`)
} else {
  console.log('photos: nothing to resize')
}
