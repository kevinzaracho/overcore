# Overcore Landing Page

Marketing landing page for Overcore — Visual Design System Editor for Mantine.

## URLs

- **Production:** `https://overcore.dev`
- **App link:** `https://app.overcore.dev`

## Development

```bash
# From repository root
npm install

# Run landing page only
cd apps/landing
npm run dev
```

The landing page will be available at `https://landing.overcore.test:5400` (or `http://localhost:5400` without certs).

## Build

```bash
npm run build
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_APP_URL` | URL to the main app | `https://app.overcore.dev` |

## Tech Stack

- React 19
- Mantine 8
- Framer Motion
- Vite 7
- TypeScript 5.9

## Structure

```
apps/landing/
├── src/
│   ├── components/     # Header, Footer, Logo
│   ├── sections/       # Hero, Features, ComponentShowcase, etc.
│   ├── styles/         # Global CSS
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Entry point
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
└── index.html
```
