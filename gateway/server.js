require('dotenv').config();
const http = require('http');
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const PORT = process.env.PORT || 8080;
const WEB_TARGET = process.env.WEB_TARGET || 'http://localhost:3000';
const ADMIN_TARGET = process.env.ADMIN_TARGET || 'http://localhost:3001';
const API_TARGET = process.env.API_TARGET || 'http://localhost:5000';

const app = express();
app.set('strict routing', true);

// Vite's `base: '/admin/'` only serves index.html for the exact base path
// (with trailing slash) -- redirect the bare path so typing /admin works too.
app.get('/admin', (req, res) => res.redirect(308, '/admin/'));

// pathFilter (not Express path-mounting) so the matched prefix is preserved
// on the forwarded request instead of being stripped by `app.use(path, ...)`.
const apiProxy = createProxyMiddleware({ pathFilter: '/api', target: API_TARGET, changeOrigin: true });
const adminProxy = createProxyMiddleware({
  pathFilter: '/admin',
  target: ADMIN_TARGET,
  changeOrigin: true,
  ws: true,
});
const webProxy = createProxyMiddleware({ target: WEB_TARGET, changeOrigin: true, ws: true });

// Order matters: more specific filters before the catch-all web proxy.
app.use(apiProxy);
app.use(adminProxy);
app.use(webProxy);

const server = http.createServer(app);

// Vite's HMR runs over a websocket, which Express can't route on `upgrade` itself.
server.on('upgrade', (req, socket, head) => {
  if (req.url.startsWith('/admin')) {
    adminProxy.upgrade(req, socket, head);
  } else {
    webProxy.upgrade(req, socket, head);
  }
});

server.listen(PORT, () => {
  console.log(`Gateway running at http://localhost:${PORT}`);
  console.log(`  /        -> ${WEB_TARGET}`);
  console.log(`  /admin   -> ${ADMIN_TARGET}`);
  console.log(`  /api     -> ${API_TARGET}`);
});
