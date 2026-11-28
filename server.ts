import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { db, initSchema } from './src/server/db.ts';
import { createRateLimiter } from './src/server/rateLimit.ts';
import { publicRouter } from './src/server/routes/public.ts';
import { authAndCrmRouter } from './src/server/routes/authAndCrm.ts';
import { warehouseAndOrdersRouter } from './src/server/routes/warehouseAndOrders.ts';
import { financeAndReturnsRouter } from './src/server/routes/financeAndReturns.ts';
import { fleetAndNotificationsRouter } from './src/server/routes/fleetAndNotifications.ts';
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildStructuredGraph,
  DEFAULT_SITE_ORIGIN,
  resolveRouteKeyFromPath,
  ROUTE_SEO_META,
  RouteSeoEntry,
} from './src/seo/routeMeta.ts';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function resolveRequestOrigin(req: express.Request): string {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (configured && configured.startsWith('http')) return configured;
  const host = req.get('host');
  if (host) return `${req.protocol}://${host}`;
  return DEFAULT_SITE_ORIGIN;
}

const LEGACY_301_REDIRECTS: Record<string, string> = {
  '/fulfilment-services-kenya': '/ecommerce-fulfilment',
  '/ecommerce-fulfilment-kenya': '/ecommerce-fulfilment',
  '/third-party-logistics-kenya': '/3pl-fulfilment-kenya',
  '/warehousing-kenya': '/warehousing',
  '/order-picking-and-packing': '/order-fulfilment-nairobi',
  '/courier-and-delivery-kenya': '/courier-services',
  '/last-mile-delivery-kenya': '/nationwide-delivery-kenya',
  '/cash-on-delivery-kenya': '/cod-settlements',
  '/merchant-payments-and-remittance-kenya': '/cod-settlements',
  '/returns-management': '/warehousing',
  '/international-businesses-entering-kenya': '/international-ecommerce-fulfilment/',
  '/about-nfc': '/about',
  '/become-a-merchant': '/international-ecommerce-fulfilment/',
  '/request-a-quote': '/contact',
  '/fulfilment-companies-kenya': '/3pl-fulfilment-kenya',
  '/fulfilment-costs-kenya': '/resources/courier-vs-full-service-ecommerce-fulfilment',
  '/faqs': '/resources',
  '/resources/ecommerce-fulfilment-kenya-guide': '/resources/how-ecommerce-fulfilment-works-in-kenya',
};

function isPortalPath(reqPath: string): boolean {
  return (
    reqPath === '/admin' ||
    reqPath.startsWith('/admin/') ||
    reqPath === '/merchant' ||
    reqPath.startsWith('/merchant/') ||
    reqPath === '/driver' ||
    reqPath.startsWith('/driver/')
  );
}

function buildSsrFallbackMarkup(entry: RouteSeoEntry): string {
  if (entry.noindex) {
    return '<div id="root"></div>';
  }
  const faqHtml =
    entry.faqs && entry.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2><dl>${entry.faqs
          .map((f) => `<dt>${escapeHtml(f.q)}</dt><dd>${escapeHtml(f.a)}</dd>`)
          .join('')}</dl></section>`
      : '';

  return `<div id="root"><header><a href="/">Nairobi Fulfilment Center (NFC)</a><nav><a href="/international-ecommerce-fulfilment/">International Fulfilment</a><a href="/switch-to-nfc/">Switch to NFC</a><a href="/book-courier">Book Courier</a><a href="/technology">Technology</a><a href="/integrations">Integrations</a><a href="/resources">Knowledge Centre</a><a href="/contact">Contact</a></nav></header><main><h1>${escapeHtml(
    entry.title
  )}</h1><p>${escapeHtml(entry.description)}</p><p>Nairobi Fulfilment Center — Enterprise Road, Industrial Area, Nairobi, Kenya. Serving all 47 Kenyan counties.</p>${faqHtml}</main></div>`;
}

function injectRouteSeoIntoHtml(
  rawHtml: string,
  reqPath: string,
  origin: string
): { html: string; statusCode: number } {
  const portal = isPortalPath(reqPath);
  const routeKey = portal ? 'login' : resolveRouteKeyFromPath(reqPath);
  const entry = ROUTE_SEO_META[routeKey] || ROUTE_SEO_META['not-found'];
  const statusCode = !portal && routeKey === 'not-found' ? 404 : 200;

  const canonicalPath = portal ? reqPath : entry.path;
  const canonical = `${origin}${canonicalPath}`;
  const ogImage = `${origin}${entry.ogImage}`;
  const robotsValue =
    portal || entry.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const jsonLd = JSON.stringify(buildStructuredGraph(entry, origin)).replaceAll('</script', '<\\/script');
  const ogType = entry.articleMeta ? 'article' : 'website';

  const updatedHead = rawHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(entry.title)}</title>`)
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="${robotsValue}" />`
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(entry.description)}" />`
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
      `<meta name="keywords" content="${escapeHtml(entry.keywords.join(', '))}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeHtml(canonical)}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${ogType}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${escapeHtml(canonical)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(entry.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(entry.description)}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image:alt" content="${escapeHtml(entry.ogImageAlt)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(entry.title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeHtml(entry.description)}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
    )
    .replace(
      /<script id="nfc-route-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="nfc-route-jsonld" type="application/ld+json">${jsonLd}</script>`
    )
    .replace(/<div id="root"><\/div>/, portal ? '<div id="root"></div>' : buildSsrFallbackMarkup(entry));

  return { html: updatedHead, statusCode };
}

async function startServer() {
  initSchema();

  const pruneExpiredSessions = () => {
    try {
      db.prepare("DELETE FROM sessions WHERE datetime(expires_at) <= datetime('now')").run();
    } catch {
      // ignore if table busy
    }
  };
  pruneExpiredSessions();
  const sessionPruneInterval = setInterval(pruneExpiredSessions, 60 * 60 * 1000);
  sessionPruneInterval.unref?.();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '4mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
    next();
  });

  // Canonical trailing-slash and legacy live URL 301 redirects
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    if (req.path === '/international-ecommerce-fulfilment') {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect(301, `/international-ecommerce-fulfilment/${qs}`);
    }
    if (req.path === '/switch-to-nfc') {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect(301, `/switch-to-nfc/${qs}`);
    }
    const normalized = req.path.replace(/\/+$/, '') || '/';
    const target = LEGACY_301_REDIRECTS[normalized];
    if (target && target !== req.path) {
      return res.redirect(301, target);
    }
    return next();
  });

  app.get('/api/health', (_req, res) => {
    try {
      db.prepare('SELECT 1 as ok').get();
      res.json({
        status: 'ok',
        service: 'nairobi-fulfilment-center',
        db: 'connected',
        uptimeSec: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'unavailable' });
    }
  });

  app.get('/llms.txt', (req, res) => {
    const origin = resolveRequestOrigin(req);
    res.type('text/plain; charset=utf-8').send(buildLlmsTxt(origin));
  });

  app.get('/llms-full.txt', (req, res) => {
    const origin = resolveRequestOrigin(req);
    res.type('text/plain; charset=utf-8').send(buildLlmsFullTxt(origin));
  });

  app.get('/robots.txt', (req, res) => {
    const origin = resolveRequestOrigin(req);
    res.type('text/plain; charset=utf-8').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /merchant',
        'Disallow: /driver',
        'Disallow: /login',
        'Disallow: /api/',
        '',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /merchant',
        'Disallow: /driver',
        'Disallow: /login',
        'Disallow: /api/',
        '',
        'User-agent: GPTBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /merchant',
        'Disallow: /driver',
        'Disallow: /login',
        'Disallow: /api/',
        '',
        'User-agent: ChatGPT-User',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /merchant',
        'Disallow: /driver',
        'Disallow: /login',
        'Disallow: /api/',
        '',
        'User-agent: PerplexityBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /merchant',
        'Disallow: /driver',
        'Disallow: /login',
        'Disallow: /api/',
        '',
        'User-agent: ClaudeBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /merchant',
        'Disallow: /driver',
        'Disallow: /login',
        'Disallow: /api/',
        '',
        `Sitemap: ${origin}/sitemap.xml`,
        `# LLMs Context: ${origin}/llms.txt`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveRequestOrigin(req);
    const today = new Date().toISOString().slice(0, 10);
    const entries = Object.values(ROUTE_SEO_META).filter((r) => !r.noindex);
    const urls = entries
      .map((entry) => {
        const priority =
          entry.key === 'home'
            ? '1.0'
            : [
                'international',
                'switch-to-nfc',
                'book-courier',
                'ecommerce-fulfilment',
                '3pl-fulfilment-kenya',
                'warehousing',
                'cod-settlements',
              ].includes(entry.key)
            ? '0.9'
            : entry.key.startsWith('corridor:')
            ? '0.85'
            : '0.8';
        return [
          '  <url>',
          `    <loc>${origin}${entry.path}</loc>`,
          `    <lastmod>${today}</lastmod>`,
          '    <changefreq>weekly</changefreq>',
          `    <priority>${priority}</priority>`,
          '    <image:image>',
          `      <image:loc>${origin}${entry.ogImage}</image:loc>`,
          `      <image:title>${escapeHtml(entry.ogImageAlt)}</image:title>`,
          '    </image:image>',
          '  </url>',
        ].join('\n');
      })
      .join('\n');

    res
      .type('application/xml; charset=utf-8')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>`
      );
  });

  const authRateLimit = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 25,
    keyPrefix: 'auth',
    message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
  });
  const publicLeadRateLimit = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 35,
    keyPrefix: 'public_submit',
    message: 'Submission limit reached. Please wait a few minutes before submitting again.',
  });
  const trackRateLimit = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 60,
    keyPrefix: 'track',
    message: 'Too many tracking requests. Please pause briefly and retry.',
  });

  app.use('/api/auth/login', authRateLimit);
  app.use('/api/auth/bootstrap-admin', authRateLimit);
  app.use('/api/public/merchant-application', publicLeadRateLimit);
  app.use('/api/public/courier-booking', publicLeadRateLimit);
  app.use('/api/public/track', trackRateLimit);

  app.use('/api/public', publicRouter);
  app.use('/api', authAndCrmRouter);
  app.use('/api', warehouseAndOrdersRouter);
  app.use('/api', financeAndReturnsRouter);
  app.use('/api', fleetAndNotificationsRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[NFC Server Error]', err);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src') ||
        req.path.startsWith('/node_modules') ||
        req.path.startsWith('/assets') ||
        req.path.includes('.')
      ) {
        return next();
      }
      const accept = req.headers.accept || '';
      if (!accept.includes('text/html') && !accept.includes('*/*')) {
        return next();
      }
      try {
        const template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        const { html: seoHtml, statusCode } = injectRouteSeoIntoHtml(
          template,
          req.path,
          resolveRequestOrigin(req)
        );
        const transformed = await vite.transformIndexHtml(req.originalUrl, seoHtml);
        return res.status(statusCode).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        return next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        const template = fs.readFileSync(indexFile, 'utf-8');
        const { html: seoHtml, statusCode } = injectRouteSeoIntoHtml(
          template,
          req.path,
          resolveRequestOrigin(req)
        );
        res.status(statusCode).set({ 'Content-Type': 'text/html' }).end(seoHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Nairobi Fulfilment Center server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NFC server:', err);
  process.exit(1);
});
