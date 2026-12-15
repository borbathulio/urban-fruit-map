# 🥭 Urban Fruit Map

A collaborative map of fruit trees in public spaces: mango, Surinam cherry, jabuticaba and more. Anyone can pin a tree on the map, say when it fruits, and see what is **in season right now**.

Free food, less waste, and more people looking after their city's trees. 🌱

| Map | Add a tree |
| --- | --- |
| ![Map with trees](docs/screenshots/01-map.png) | ![Add tree form](docs/screenshots/02-add-tree.png) |
| **Tree details** | **Dark theme** |
| ![Tree details popup](docs/screenshots/03-popup.png) | ![Dark theme](docs/screenshots/04-dark-theme.png) |

<img src="docs/screenshots/05-mobile.png" alt="Mobile layout" width="280">

## Features

- Click the map to add a fruit tree (species, harvest months and a note).
- **In season / Out of season** badge based on the current month, including seasons that wrap the year (e.g. Nov → Feb).
- "In season only" filter.
- Sidebar list: click a tree to jump to it on the map.
- Automatic light/dark theme and mobile layout.
- UI built with my [design system](https://github.com/borbathulio/design-system) (Lit Web Components).

## Getting started

```bash
npm install
npm run build
npm start        # http://localhost:3000
```

Development with hot reload: run `npm start` in one terminal and `npm run dev` in another (Vite proxies `/api` to the server).

Tests: `npm test`

## How it works

- **Frontend:** Vite + [Leaflet](https://leafletjs.com) + [OpenStreetMap](https://www.openstreetmap.org) tiles.
- **Backend:** `server.js`, plain Node with no dependencies. `GET/POST /api/trees` API, data stored in `data/trees.json`.
- `src/trees.js` is shared, so the server validates with the same rules as the form.

## Roadmap

- Tree photos.
- Moderation and reporting of fake entries.
- A real database (SQLite/PostGIS) once there are more than a few thousand trees.
- GeoJSON export / contributing back to OpenStreetMap (`natural=tree` + `species`).

## License

MIT
