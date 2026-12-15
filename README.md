# Cinebox

[![Live Demo](https://img.shields.io/badge/live_demo-cineboxapp.pages.dev-e50914?style=flat-square)](https://cineboxapp.pages.dev)
[![GitHub stars](https://img.shields.io/github/stars/vincegatchalian26-eng/Cinebox?style=flat-square&color=e50914)](https://github.com/vincegatchalian26-eng/Cinebox/stargazers)

Cinebox is a cinematic streaming interface with a white-and-red light theme, profile onboarding, personalized catalog rows, instant search, a Top 10 row, My List, and a custom HLS-ready player UI.

**Live demo:** [cineboxapp.pages.dev](https://cineboxapp.pages.dev)

> **Frontend source only.** The production API/backend is private and is not included in this repository. The live demo uses that private API for catalog and playback data.

![Cinebox preview](docs/preview.png)

## Features

- **Cinematic light theme** — a bright white-and-red interface with a dark hero and player area for media readability.
- **Profile picker and onboarding** — illustrated avatars, per-profile genre preferences, and one-time onboarding stored locally on the device.
- **Personalized browsing** — recommendation rows, Top 10, movies, series, and animated catalog views.
- **Instant search** — debounced search with genre chips and responsive results.
- **My List and Continue Watching** — saved titles and playback progress kept per profile.
- **Detail modal** — cast, synopsis, ratings, seasons, and episodes.
- **Custom player UI** — HLS.js integration with a compact volume slider, mute, fullscreen, and responsive controls.
- **Mobile-first responsive layout** — tuned for phone, tablet, and desktop widths.

## Tech stack

- HTML5 and vanilla JavaScript
- Tailwind CSS with a custom brand palette
- HLS.js for adaptive playback
- Font Awesome icons
- Cloudflare Pages for the live frontend

The backend/API layer is intentionally not part of this repository.

## Project structure

```text
public/
  index.html          Main application shell
  app.js              Catalog, search, profiles, modal, and player logic
  onboarding.js       Standalone onboarding flow
  logo.png            Wordmark used on dark surfaces
  logo-dark.png       Wordmark used on light surfaces
  avatars/            Profile artwork
  icons/              PWA and favicon assets
  site.webmanifest    Web app manifest
  _headers            Static hosting cache headers
docs/
  preview.png         Repository preview image
```

## Preview locally

The frontend is static, so any static file server works:

```bash
npx serve public
```

or:

```bash
python -m http.server 8080 --directory public
```

Then open `http://localhost:3000` or `http://localhost:8080`.

Because the API is private, a local static preview may show the interface with empty catalog rows. Use the live demo for the complete experience.

## Deploying

The `public/` directory can be deployed to any static host, including Cloudflare Pages, Netlify, or Vercel. The live demo is deployed on Cloudflare Pages.

## Disclaimer

Cinebox is a frontend/UI project. It does not host media files. Movie and TV metadata, artwork, and playback sources belong to their respective owners. This project is not affiliated with Netflix or any streaming provider. Use it responsibly and follow the terms and laws that apply to you.

## Support the project

If you like the interface, consider starring the repository — it helps other people find it.

[![Star Cinebox](https://img.shields.io/github/stars/vincegatchalian26-eng/Cinebox?style=for-the-badge&color=e50914)](https://github.com/vincegatchalian26-eng/Cinebox/stargazers)

## License

No license is included. All rights reserved.
