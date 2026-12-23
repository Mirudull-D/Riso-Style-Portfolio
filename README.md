# Mirudull Portfolio

A one-page portfolio with four project pages. A liquid glass form bends the headline, and every project has a demo you can play with.

## Run it
Needs Node.js 20.19+ and pnpm.

| Command | Description |
|---------|-------------|
| `pnpm install` | Install |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build into `dist/` |
| `pnpm lint` | ESLint |

## Where things are
```
src/
├── data/content.js   # All text, links, projects, stack and jobs. Edit this first.
├── index.css         # Colours, type, buttons
├── App.jsx           # Routing, page transitions, shortcuts
├── lib/              # Glass shader, theme, scrolling
├── components/       # Loader, nav, command palette, elastic headline, notebook
├── sections/         # The home page, top to bottom
├── pages/            # Home and the project page
└── demos/            # One playable demo per project
```

- **Resume:** put `resume.pdf` in `public/` and restart. A Resume link then appears in the nav.
- **Shortcuts:** `Ctrl K` opens the command palette. Typing `INVERT`, `404` or `RAIN` still does something.
- **Demos** are browser-only sketches with sample data. They do not call the real projects.
- **Contact form** opens the visitor's mail app with the message written out. There is no server.

## Built with
React 19, Vite 8, GSAP, Lenis, WebGL, react-github-calendar
