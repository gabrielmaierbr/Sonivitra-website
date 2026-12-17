# Sonivitra Website

Official static website for [Sonivitra](https://github.com/gabrielmaierbr/Sonivitra): native music widgets, dynamic islands, synchronized lyrics and a real-time audio spectrum for Windows 11.

Live at **https://sonivitra.gmaier.com.br**.

## What is in it

| Page | Portuguese | English | Spanish |
|---|---|---|---|
| Home (live dynamic island, highlights, download) | `/pt/` | `/en/` | `/es/` |
| Ready-made styles gallery (filter, search, `.rs` download) | `/pt/estilos/` | `/en/styles/` | `/es/estilos/` |
| User guide, including the `.rs` format | `/pt/guia/` | `/en/guide/` | `/es/guia/` |
| Release notes (read from GitHub Releases at build time) | `/pt/novidades/` | `/en/changelog/` | `/es/novedades/` |
| Privacy | `/pt/privacidade/` | `/en/privacy/` | `/es/privacidad/` |
| About and credits | `/pt/sobre/` | `/en/about/` | `/es/acerca/` |

## Stack

- **Astro 5** with static output and no runtime framework
- **Custom CSS** with the Aurora design tokens (dark, light and high-contrast)
- **TypeScript** for build-time data: the styles catalog and GitHub Releases
- **No third-party requests:** no analytics, cookies, external fonts or CDNs

## Requirements

- Node.js 22 or newer
- npm

## Commands

```bash
npm install          # install dependencies
npm run dev          # local dev server at http://localhost:4321
npm run build        # build the static site into dist/
npm run preview      # serve the built site locally
npm run check        # Astro and TypeScript diagnostics
npm run sync:presets # copy the styles catalog from ../Sonivitra Programa
```

### Styles catalog

`npm run sync:presets` reads the official catalog from the program checkout next to this folder (`../Sonivitra Programa`): the embedded `.rs` styles, their groups and their names in the three languages. It writes:

- `public/presets/{widgets,islands}/*.rs`: the files offered for download
- `src/data/presets-catalog.json`: the data the gallery is built from

Run it whenever the program's catalog changes, then commit the result.

### Release data

At build time the site reads the latest releases from the GitHub API to show the version, download links, SHA-256 sums and release notes. Set `GITHUB_TOKEN` to avoid the API rate limit (the deploy workflow does this automatically).

## Project structure

```text
public/            static files: icons, Open Graph images, .rs presets, _headers
scripts/           sync-presets.mjs (catalog), generate-assets.mjs (icons and OG images)
src/components/    page sections and shared components
src/data/          catalog, icons and release loaders
src/i18n/          translations (pt, en, es) and localized routes
src/layouts/       base HTML layout (meta tags, theme, language links)
src/pages/         routes for each language
src/styles/        Aurora design system
```

## Deployment

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main`, on manual runs, and when a `release-published` repository dispatch arrives (so a new program release refreshes the download page).

## License

GNU General Public License v3.0 or later. See [LICENSE](./LICENSE).
