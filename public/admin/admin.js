/*
  The website manager around Decap CMS: the menu, the home page (click a part of
  the site to edit it), and the live preview beside each form. The forms are set
  up in config.yml and styled in admin.css.
*/
/* global CMS, createClass, h */
;(() => {
  const MENU = [
    { items: [['Home', '#/home'], ['Vehicles', '#/collections/vehicles']] },
    {
      title: 'Page sections',
      items: [
        ['Top of the page', '#/collections/sections/entries/top'],
        ['Add-ons', '#/collections/sections/entries/addons'],
        ['How it works', '#/collections/sections/entries/how'],
        ['Bottom banner', '#/collections/sections/entries/closing'],
      ],
    },
    {
      title: 'Settings',
      items: [
        ['Business details', '#/collections/settings/entries/business'],
        ['Booking buttons', '#/collections/settings/entries/booking'],
      ],
    },
  ]
  const $ = (selector) => document.querySelector(selector)

  /* ---------- Menu ---------- */
  $('#rail-nav').innerHTML = MENU.map(
    (group) =>
      `<div class="rail__group">${group.title ? `<h2>${group.title}</h2>` : ''}${group.items.map(([label, href]) => `<a href="${href}">${label}</a>`).join('')}</div>`,
  ).join('')

  /* ---------- A frame showing the site at computer or phone size, scaled to fit ---------- */
  const SIZES = { computer: 1280, phone: 390 }
  function fit(box) {
    const frame = box.querySelector('iframe')
    const size = box.dataset.size
    if (!frame || !box.clientWidth) return
    const width = SIZES[size]
    const scale = Math.min(1, box.clientWidth / width)
    frame.style.width = `${width}px`
    frame.style.height = `${box.clientHeight / scale}px`
    frame.style.transform = `scale(${scale})`
    frame.style.left = `${Math.max(0, (box.clientWidth - width * scale) / 2)}px`
  }

  /* ---------- Home ---------- */
  let updateNote = 'After you publish a change, the website takes a few minutes to update.'
  const home = $('#home')
  const small = window.matchMedia('(max-width: 800px)')
  let homeSize = small.matches ? 'phone' : 'computer'
  function drawHome() {
    home.innerHTML = `
      <header class="home__head">
        <div>
          <h1>Your website</h1>
          <p>Click any part of the page to change its words or photos.</p>
        </div>
        <a class="button" href="#/collections/vehicles/new">Add a vehicle</a>
      </header>
      <section class="window" aria-label="Your website">
        <div class="window__bar">
          <span>${location.host}</span>
          <div class="sizes" role="group" aria-label="Preview size">
            <button type="button" data-size="computer">Computer</button>
            <button type="button" data-size="phone">Phone</button>
          </div>
        </div>
        <div class="site-frame" data-size="${homeSize}"><iframe src="/?cms=home" title="Your website: click a part to edit it"></iframe></div>
      </section>
      <p class="home__note">${updateNote}</p>`
    const box = home.querySelector('.site-frame')
    const pick = (size) => {
      homeSize = box.dataset.size = size
      home.querySelectorAll('button[data-size]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === size))
      fit(box)
    }
    home.querySelectorAll('button[data-size]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.size)))
    new ResizeObserver(() => fit(box)).observe(box)
    pick(homeSize)
  }

  /* ---------- Which page is showing ---------- */
  let signedIn = false
  let startAtHome = ['', '#/', '#/home'].includes(location.hash)
  function route() {
    const { hash } = location
    const atHome = signedIn && hash === '#/home'
    document.body.classList.toggle('is-signed-in', signedIn)
    document.body.classList.toggle('is-home', atHome)
    document.body.classList.toggle('is-editing', /\/(entries\/|new)/.test(hash))
    if (atHome && home.hidden) drawHome()
    if (!atHome) home.innerHTML = ''
    home.hidden = !atHome
    document.querySelectorAll('#rail-nav a').forEach((a) => {
      const href = a.getAttribute('href')
      const on = hash === href || (href === '#/collections/vehicles' && hash.startsWith(href))
      if (on) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
  }
  /* on a phone: the menu opens over the page, and the form and preview take turns */
  const toggle = (button, name, attribute, on) => {
    document.body.classList.toggle(name, on)
    $(button).setAttribute(attribute, on)
  }
  const menu = (on) => toggle('#menu-button', 'menu-open', 'aria-expanded', on)
  const phonePreview = (on) => {
    toggle('#preview-button', 'show-preview', 'aria-pressed', on)
    $('#preview-button').textContent = on ? 'Edit' : 'Preview'
  }
  $('#menu-button').addEventListener('click', () => menu(!document.body.classList.contains('menu-open')))
  $('#preview-button').addEventListener('click', () => phonePreview(!document.body.classList.contains('show-preview')))
  $('#rail').addEventListener('click', (e) => e.target.closest('a') && menu(false))
  document.addEventListener('keydown', (e) => e.key === 'Escape' && menu(false))

  window.addEventListener('hashchange', () => {
    phonePreview(false)
    route()
  })
  // Decap has no "signed in" event: its header or an editor toolbar appears instead
  new MutationObserver(() => {
    const now = !!$('#nc-root [class*="-AppMainContainer"]')
    if (now !== signedIn) {
      signedIn = now
      if (now && startAtHome) location.hash = '#/home'
      if (!now) startAtHome = true
    }
    route()
  }).observe($('#nc-root'), { childList: true, subtree: true })

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.data?.type !== 'cms:open') return
    const [collection, name] = String(e.data.path).split('/')
    location.hash = `#/collections/${collection}/entries/${name}`
  })

  /* ---------- Live preview beside each form ---------- */
  const preview = (pathOf) =>
    createClass({
      getInitialState() {
        return { size: small.matches ? 'phone' : 'computer' }
      },
      componentDidMount() {
        window.addEventListener('message', this.onMessage)
        this.observer = new ResizeObserver(() => fit(this.box))
        this.observer.observe(this.box)
        fit(this.box)
      },
      componentWillUnmount() {
        window.removeEventListener('message', this.onMessage)
        this.observer.disconnect()
      },
      componentDidUpdate() {
        fit(this.box)
        this.send()
      },
      onMessage(e) {
        if (e.origin === location.origin && e.source === this.frame?.contentWindow && e.data?.type === 'cms:ready') {
          this.ready = true
          this.send()
        }
      },
      // photos just uploaded are not on the website yet: show the copy in the browser
      photos(value) {
        if (typeof value === 'string' && value.startsWith('/photos/uploads/')) return String(this.props.getAsset(value) || value)
        if (Array.isArray(value)) return value.map(this.photos)
        if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, this.photos(v)]))
        return value
      },
      send() {
        if (!this.ready) return
        const data = this.photos(this.props.entry.get('data').toJS())
        this.frame.contentWindow.postMessage({ type: 'cms:content', path: pathOf(this.props.entry), data }, location.origin)
      },
      render() {
        const { size } = this.state
        const button = (id, label) => h('button', { type: 'button', key: id, 'aria-pressed': size === id, onClick: () => this.setState({ size: id }) }, label)
        return h(
          'div',
          { className: 'live' },
          h('div', { className: 'window__bar' }, h('span', {}, 'Live preview'), h('div', { className: 'sizes', role: 'group', 'aria-label': 'Preview size' }, button('computer', 'Computer'), button('phone', 'Phone'))),
          h('div', { className: 'site-frame', 'data-size': size, ref: (el) => (this.box = el) }, h('iframe', { src: '/?cms=editor', title: 'Live preview', ref: (el) => (this.frame = el) })),
        )
      },
    })
  CMS.registerPreviewStyle('/admin/admin.css')
  CMS.registerPreviewTemplate('vehicles', preview((entry) => `vehicles/${entry.get('slug') || 'new-vehicle'}`))
  for (const name of ['top', 'addons', 'how', 'closing']) CMS.registerPreviewTemplate(name, preview(() => `sections/${name}`))
  for (const name of ['business', 'booking']) CMS.registerPreviewTemplate(name, preview(() => `settings/${name}`))

  /* ---------- Plain words in place of Decap's ---------- */
  const words = {
    auth: { login: 'Sign in', loggingIn: 'Signing in...' },
    app: { header: { media: 'Photo library' } },
    collection: { collectionTop: { newButton: 'Add a %{collectionLabel}' }, entries: { loadingEntries: 'Loading...', cachingEntries: 'Loading...', noEntries: 'Nothing here yet' } },
    editor: {
      editor: {
        onLeavePage: 'Leave without publishing? Your changes will be lost.',
        onDeletePublishedEntry: 'Delete this from the website?',
        onDeleteWithUnsavedChanges: 'Delete this from the website?',
        confirmLoadBackup: 'You have changes here that were not published. Bring them back?',
      },
      editorToolbar: {
        backCollection: '%{collectionLabel}',
        unsavedChanges: 'Not published yet',
        changesSaved: 'No changes to publish',
        deleteEntry: 'Delete',
        deletePublishedEntry: 'Delete',
      },
      editorWidgets: { image: { choose: 'Choose a photo', chooseMultiple: 'Choose photos', chooseDifferent: 'Change photo', addMore: 'Add photos', removeAll: 'Remove all', remove: 'Remove' } },
    },
    mediaLibrary: { mediaLibraryCard: { draft: 'New' }, mediaLibraryModal: { mediaAssets: 'Photo library', images: 'Photo library', noAssetsFound: 'No photos uploaded yet.', noImagesFound: 'No photos uploaded yet.', chooseSelected: 'Use this photo' }, mediaLibrary: { onDelete: 'Delete this photo? If the website uses it, change that first.' } },
    ui: { default: { goBackToSite: 'Back to the website' }, toast: { entrySaved: 'Published. The website updates in a few minutes.', entryPublished: 'Published. The website updates in a few minutes.' } },
  }
  const merge = (a, b) => {
    for (const k in b) a[k] = b[k] && typeof b[k] === 'object' ? merge({ ...a[k] }, b[k]) : b[k]
    return a
  }

  /* ---------- Start Decap: S3 when public/aws.json has addresses, else config.yml ---------- */
  async function start() {
    const aws = await fetch('/aws.json', { cache: 'no-cache' })
      .then((r) => r.json())
      .catch(() => ({}))
    if (aws.apiUrl && aws.contentUrl) {
      const contentUrl = aws.contentUrl.replace(/\/+$/, '')
      updateNote = 'After you publish a change, refresh the website to see it.'
      words.ui.toast.entrySaved = words.ui.toast.entryPublished = 'Published. Refresh the website to see it.'
      CMS.registerLocale('en', merge({ ...CMS.getLocale('en') }, words))
      CMS.registerBackend('s3', window.createS3Backend({ apiUrl: aws.apiUrl, contentUrl }))
      CMS.init({ config: { backend: { name: 's3' }, local_backend: false } })
    } else {
      CMS.registerLocale('en', merge({ ...CMS.getLocale('en') }, words))
      CMS.init()
    }
  }

  route()
  start()
})()
