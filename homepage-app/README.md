# My Guy — Crew Call homepage

**Homepage only · December 11, 2026**

The approved headline appears on two flush-left lines at every window size: “Everyone has a guy.” followed by “Now your company does too.”

This folder is the editable homepage from the Crew Call project in Seth’s Base44 workspace (app ID `6b1c4bf0ad8560340abcefd0`). The ZIP attached to the GitHub release contains this folder’s contents at its root. Seth can use it independently of the original Base44 editor.

[Download the homepage-only ZIP](https://github.com/squidgyseth/my-guy/releases/download/homepage-2026.12.11.4/my-guy-crew-call-homepage.zip)

## Use in Base44

**For a new app:** unzip the release and use the extracted directory as the project root for your Base44 TanStack Start app. It includes the homepage route, build configuration, and public assets. The project has no source-workspace app ID, credentials, or database dependencies.

**For the team’s existing app:** integrate `src/routes/index.jsx`, `src/components/crew/`, and the supplied files under `public/brand/` into the corresponding paths. Use the existing app’s router, root document, and build configuration. This lets Tyler and the other contributors add their pages independently.

The homepage header contains only the My Guy wordmark. The standalone homepage links to sections on the page. To enable the exported design’s **Explore the workspace** and **M&T example** links, set `VITE_WORKSPACE_URL` and `VITE_EXAMPLE_URL` to the destinations provided by those teams and rebuild.

## Preview locally

From this directory with Node.js 22.12+:

```sh
npm ci
npm run dev
```

Run `npm run build` to produce the Base44 frontend and server build.

## Where to edit

- `src/routes/index.jsx` — homepage entry, navigation destinations, and getting-started actions.
- `src/components/crew/GuyFront.jsx` and `crew.css` — hero, five crew portraits, typography, spacing, and responsive layout.
- `public/brand/anim/transparent/mascot-wave.webp` — the full-body transparent, autoplaying eight-second loop from the exported homepage.
