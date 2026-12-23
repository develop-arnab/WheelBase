/*
  Saves the editor's text and photos to S3 through the Lambda in aws/template.yaml.
  Used when public/aws.json has an apiUrl. See docs/S3.md.

  THE SIGN-IN IS A PLACEHOLDER: the emails and password below are readable by
  anyone who opens this file, and the Lambda accepts requests without them.
  Replace with real login (checked by the Lambda) before going live.
*/
/* global createClass, h */
const ALLOWED_EMAILS = ['amukherjee@aiseservices.com', 'patrick@compasspointerentals.com', 'info.dwptllc@gmail.com']
const PASSWORD = 'Testing123'
const allowed = (email) => ALLOWED_EMAILS.includes(String(email || '').trim().toLowerCase())

window.createS3Backend = ({ apiUrl, contentUrl }) => {
  const MAX_WIDTH = 1600
  // the editor thinks in repository paths; the bucket has no src/ or public/
  const keyOf = (path) => path.replace(/^\/+/, '').replace(/^(src|public)\//, '')
  const urlOf = (key) => `${contentUrl}/${key.split('/').map(encodeURIComponent).join('/')}`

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
    getInitialState() {
      return { email: '', password: '', show: false, error: '' }
    },
    submit(event) {
      event.preventDefault()
      const email = this.state.email.trim().toLowerCase()
      if (!allowed(email) || this.state.password !== PASSWORD) return this.setState({ error: 'That email or password is not right.' })
      this.props.onLogin({ email, name: email })
    },
    render() {
      const { email, password, show, error } = this.state
      const set = (key) => (event) => this.setState({ [key]: event.target.value, error: '' })
      const field = (label, props) => h('label', { className: 'login__field' }, h('span', {}, label), h('input', { required: true, ...props }))
      return h(
        'div',
        { className: 'login' },
        h(
          'section',
          { className: 'login__photo' },
          h('img', { className: 'login__logo', src: '/brand/compass-pointe-horizontal-white.svg', alt: 'Compass Pointe Rentals' }),
          h('div', {}, h('p', { className: 'login__headline' }, 'Your fleet, your website.'), h('p', {}, 'Update vehicles, photos and page text for your Nantucket rentals.')),
        ),
        h(
          'main',
          { className: 'login__side' },
          h(
            'form',
            { className: 'login__form', onSubmit: this.submit },
            h('img', { src: '/brand/compass-pointe-badge-blue.svg', alt: '', className: 'login__badge' }),
            h('h1', {}, 'Sign in'),
            h('p', { className: 'login__intro' }, 'Website manager'),
            field('Email', { type: 'email', autoComplete: 'username', value: email, onChange: set('email'), placeholder: 'you@company.com' }),
            field('Password', { type: show ? 'text' : 'password', autoComplete: 'current-password', value: password, onChange: set('password') }),
            h('label', { className: 'login__show' }, h('input', { type: 'checkbox', checked: show, onChange: () => this.setState({ show: !show }) }), 'Show password'),
            error ? h('p', { className: 'login__error', role: 'alert' }, error) : null,
            h('button', { type: 'submit', className: 'login__submit' }, 'Sign in'),
            h('a', { className: 'login__back', href: '/' }, 'Back to the website'),
          ),
        ),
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
    authenticate(user) {
      return Promise.resolve(user)
    }
    restoreUser(user) {
      return allowed(user && user.email) ? Promise.resolve(user) : Promise.reject(new Error('Please sign in'))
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
