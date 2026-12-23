const { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3')
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
// WHEN_REQUIRED: keeps a checksum of an empty body out of upload addresses
const s3 = new S3Client({ requestChecksumCalculation: 'WHEN_REQUIRED' })
const Bucket = process.env.BUCKET
const TEXT = /^content\/[\w-]+\/[\p{L}\p{N}_-]+\.json$/u
const PHOTO = /^photos\/(?!.*\.\.)[\p{L}\p{N}_ ./()~-]+\.(jpe?g|png|webp|gif|avif)$/iu
const check = (key, rule) => {
  if (typeof key !== 'string' || !rule.test(key)) throw Object.assign(new Error('Not allowed: ' + key), { status: 400 })
  return key
}

async function list(Prefix) {
  const found = []
  let ContinuationToken
  do {
    const page = await s3.send(new ListObjectsV2Command({ Bucket, Prefix, ContinuationToken }))
    found.push(...(page.Contents || []))
    ContinuationToken = page.NextContinuationToken
  } while (ContinuationToken)
  return found
}
const read = async (Key) => (await s3.send(new GetObjectCommand({ Bucket, Key }))).Body.transformToString()
const write = (Key, Body) => s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType: 'application/json', CacheControl: 'no-cache' }))
const entries = async (prefix) =>
  Promise.all((await list(prefix)).map(async ({ Key }) => ({ key: Key, raw: await read(Key) })))

// the website reads this one file
async function rebuild() {
  const all = await entries('content/')
  await write('content.json', JSON.stringify(Object.fromEntries(all.map((e) => [e.key.slice(8, -5), JSON.parse(e.raw)]))))
}

const actions = {
  entries: ({ folder }) => entries(check(folder, /^content\/[\w-]+$/) + '/'),
  read: async ({ key }) => ({ raw: await read(check(key, TEXT)) }),
  photos: async () => (await list('photos/uploads/')).map((o) => ({ key: o.Key, size: o.Size })),
  sign: async ({ key, type }) => {
    check(key, PHOTO)
    if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(type)) throw Object.assign(new Error('Not a photo'), { status: 400 })
    return { url: await getSignedUrl(s3, new PutObjectCommand({ Bucket, Key: key, ContentType: type }), { expiresIn: 300 }) }
  },
  save: async ({ files }) => {
    for (const f of files) { check(f.key, TEXT); JSON.parse(f.raw) }
    for (const f of files) await write(f.key, f.raw)
    await rebuild()
    return { saved: files.length }
  },
  remove: async ({ keys }) => {
    keys.forEach((k) => check(k, k.startsWith('content/') ? TEXT : PHOTO))
    for (const Key of keys) await s3.send(new DeleteObjectCommand({ Bucket, Key }))
    if (keys.some((k) => k.startsWith('content/'))) await rebuild()
    return { removed: keys.length }
  },
}

exports.handler = async (event) => {
  const reply = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body
    const { action, ...params } = JSON.parse(raw || '{}')
    if (!Object.hasOwn(actions, action)) return reply(400, { error: 'Unknown action' })
    return reply(200, await actions[action](params))
  } catch (error) {
    console.error(error)
    // the editor needs a real 404 to tell that a new vehicle's name is free
    return reply(error.name === 'NoSuchKey' ? 404 : error.status || 500, { error: error.message })
  }
}
