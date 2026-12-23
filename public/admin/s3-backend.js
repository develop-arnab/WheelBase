/*
  Saves the editor's text and photos to S3 through the Lambda in aws/template.yaml.
  Used when public/aws.json has an apiUrl. NO LOGIN YET: the sign-in button lets
  anyone in. See docs/S3.md.
*/
/* global createClass, h */
window.createS3Backend = ({ apiUrl, contentUrl }) => {
  const MAX_WIDTH = 1600
  // the editor thinks in repository paths; the bucket has no src/ or public/
  const keyOf = (path) => path.replace(/^\/+/, '').replace(/^(src|public)\//, '')
  const urlOf = (key) => `${contentUrl}/${key.split('/').map(encodeURIComponent).join('/')}`
  const user = { name: 'Test editor' }

  async function api(action, params) {
    const response = await fetch(apiUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, ...params }) })
    const body = await response.json().catch(() => ({}))
    if (!response.ok) throw Object.assign(new Error(body.error || `Storage error ${response.status}`), { status: response.status })
    return body
  }

  // phone photos are 5-8 MB: make them web sized before they leave the browser
  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file
    const image = await createImageBitmap(file)
    const scale = Math.min(1, MAX_WIDTH / image.width)
    if (scale === 1 && file.size < 600 * 1024) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    const smaller = await new Promise((done) => canvas.toBlob(done, file.type, 0.82))
    return smaller && smaller.size < file.size ? smaller : file
  }

  const mediaFile = (key, size) => ({ id: key, name: key.split('/').pop(), path: `public/${key}`, size, url: urlOf(key), displayURL: urlOf(key) })

  async function upload(asset) {
    const key = keyOf(asset.path)
    const file = await shrink(asset.fileObj)
    const type = asset.fileObj.type
    const { url } = await api('sign', { key, type })
    const response = await fetch(url, { method: 'PUT', headers: { 'content-type': type }, body: file })
    if (!response.ok) throw new Error(`Photo upload failed (${response.status})`)
    return mediaFile(key, file.size)
  }

  /* Files say "/photos/..."; the editor gets the bucket's full address, so it can show them */
  const toEditor = (raw) => raw.replaceAll('"/photos/', `"${contentUrl}/photos/`)
  const toFile = (raw) => raw.replaceAll(`"${contentUrl}/photos/`, '"/photos/')
  const entry = ({ key, raw }) => ({ file: { path: `src/${key}`, id: `src/${key}` }, data: toEditor(raw) })
  const read = async (path) => entry({ key: keyOf(path), ...(await api('read', { key: keyOf(path) })) })

  const SignIn = createClass({
    render() {
      return h(
        'div',
        { style: { minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: '16px', padding: '24px', textAlign: 'center' } },
        h('img', { src: '/brand/compass-pointe-badge-blue.svg', alt: '', width: 120 }),
        h('button', { type: 'button', className: 'button', onClick: () => this.props.onLogin(user) }, 'Sign in'),
        h('p', {}, 'Test sign-in: no password yet. Publishing changes the live website.'),
      )
    },
  })

  return class S3Backend {
    isGitBackend() {
      return false
    }
    status() {
      return Promise.resolve({ auth: { status: true }, api: { status: true, statusPage: '' } })
    }
    authComponent() {
      return SignIn
    }
    authenticate() {
      return Promise.resolve(user)
    }
    restoreUser() {
      return Promise.resolve(user)
    }
    logout() {
      return null
    }
    getToken() {
      return Promise.resolve('')
    }

    async entriesByFolder(folder) {
      return (await api('entries', { folder: keyOf(folder) })).map(entry)
    }
    entriesByFiles(files) {
      return Promise.all(files.map((file) => read(file.path)))
    }
    getEntry(path) {
      return read(path)
    }
    async persistEntry({ dataFiles, assets }) {
      await Promise.all(assets.map(upload))
      await api('save', { files: dataFiles.map((file) => ({ key: keyOf(file.path), raw: toFile(file.raw) })) })
    }

    async getMedia() {
      return (await api('photos')).map((photo) => mediaFile(photo.key, photo.size))
    }
    // also the photos that were on the site before (outside photos/uploads)
    getMediaFile(path) {
      return Promise.resolve(mediaFile(keyOf(path), 0))
    }
    getMediaDisplayURL(displayURL) {
      return Promise.resolve(typeof displayURL === 'string' ? displayURL : displayURL.url)
    }
    persistMedia(asset) {
      return upload(asset)
    }
    deleteFiles(paths) {
      return api('remove', { keys: paths.map(keyOf) })
    }

    // drafts and review steps are not used (publish_mode: simple)
    unpublishedEntries() {
      return Promise.resolve([])
    }
    getDeployPreview() {
      return Promise.resolve(null)
    }
  }
}
