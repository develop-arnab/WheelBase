/*
  Fills the S3 bucket once with the text in src/content/ and the photos in
  public/photos/. Run after putting the stack's addresses in public/aws.json:
    npm run seed
  It will not overwrite a bucket that already has content (add -- --force to do so).
*/
import { readdirSync, readFileSync } from 'node:fs'
import { extname } from 'node:path'

const { apiUrl, contentUrl } = JSON.parse(readFileSync('public/aws.json', 'utf8'))
if (!apiUrl || !contentUrl) throw new Error('Put apiUrl and contentUrl in public/aws.json first (see docs/S3.md)')

const api = async (action, params) => {
  const response = await fetch(apiUrl, { method: 'POST', body: JSON.stringify({ action, ...params }) })
  const body = await response.json()
  if (!response.ok) throw new Error(`${action}: ${body.error || body.Message || response.status}`)
  return body
}
const filesIn = (dir) => readdirSync(dir, { recursive: true }).map((f) => `${dir}/${f.replaceAll('\\', '/')}`)

const existing = await fetch(`${contentUrl}/content.json`)
if (existing.ok && !process.argv.includes('--force')) {
  console.log('The bucket already has content; nothing changed. To replace it: npm run seed -- --force')
  process.exit(0)
}

const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' }
let count = 0
for (const path of filesIn('public/photos')) {
  const type = types[extname(path).toLowerCase()]
  if (!type) continue
  const { url } = await api('sign', { key: path.slice('public/'.length), type })
  const put = await fetch(url, { method: 'PUT', headers: { 'content-type': type }, body: readFileSync(path) })
  if (!put.ok) throw new Error(`upload of ${path} failed: ${put.status} ${await put.text()}`)
  count++
}
console.log(`${count} photos uploaded`)

const files = filesIn('src/content')
  .filter((f) => f.endsWith('.json'))
  .map((path) => ({ key: path.slice('src/'.length), raw: readFileSync(path, 'utf8') }))
await api('save', { files })
console.log(`${files.length} content files saved`)
