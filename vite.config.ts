import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/*
  /admin/ is a plain page in public/. Vite does not open a folder's index.html
  from there by itself (it would show the website instead), so point it there.
*/
const admin: Connect.NextHandleFunction = (request, _res, next) => {
  const req = request as { url?: string }
  if (req.url) req.url = req.url.replace(/^\/admin\/?(?=$|\?)/, '/admin/index.html')
  next()
}
const adminPage: Plugin = {
  name: 'admin-page',
  configureServer: (server) => void server.middlewares.use(admin),
  configurePreviewServer: (server) => void server.middlewares.use(admin),
}

export default defineConfig({
  plugins: [react(), adminPage],
  server: { port: 5173, open: true },
})
