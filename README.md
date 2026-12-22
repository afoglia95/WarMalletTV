# WarMalletTv

**WarMalletTv** is a Stremio addon that organizes animated sci-fi/fantasy series, films, and shorts into a single curated catalog.

[![Install in Stremio](https://img.shields.io/badge/Install%20in%20Stremio-d2b278?style=for-the-badge&logo=stremio&logoColor=141414)](https://warmallettv.onrender.com/)

[![Open in Stremio Web](https://img.shields.io/badge/Open%20Stremio%20Web-141414?style=for-the-badge&logo=googlechrome&logoColor=d2b278)](https://web.stremio.com/#/addons?addon=https%3A%2F%2Fwarmallettv.onrender.com%2Fmanifest.json)

[![Manifest JSON](https://img.shields.io/badge/Manifest%20JSON-8f7648?style=for-the-badge&logo=json&logoColor=ffffff)](https://warmallettv.onrender.com/manifest.json)

---

## Features

- **Unified Catalogs** — Two dedicated shelves:
  - **WarMalletTv Series**
  - **WarMalletTv Films & Shorts**
- **Metadata Enrichment** — Pulls logos, backdrops, ratings, cast, and trailers from Cinemeta, with MetaHub poster and per-episode still fallbacks.
- **Episode Thumbnails** — Automatically generates individual chapter thumbnails from MetaHub (`episodes.metahub.space`).
- **Stream Routing** — Queries public stream endpoints for movies and individual episodes.
- **Subtitle Integration** — Retrieves subtitle tracks via the OpenSubtitles v3 endpoint.
- **External Video Links** — Provides direct links to publicly available web videos for selected fan films and trailers.
- **Custom Dark & Gold Landing Page** — Self-hosted install page with one-click deep-link installation.
- **Community Catalog Publishing** — Registers with Stremio's central addon catalog on startup.

---

## Installation

### Option 1 — One-Click Web Install (Recommended)

1. Visit **https://warmallettv.onrender.com/**
2. Click **Install in Stremio**.

### Option 2 — Manual Manifest URL

Open Stremio → **Add-ons** → paste:



```text
https://warmallettv.onrender.com/manifest.json
```

> **Note on Render Free Tier:** The hosted instance sleeps after ~15 minutes of inactivity. The first request after sleep may take 30–50 seconds to wake up, then runs normally.

---

## How It Works

WarMalletTv is a **catalog index and API router** for Stremio.

```mermaid
flowchart LR
    S[Stremio App] -->|1. Catalog & Meta| W[WarMalletTv Addon]
    W -->|Fetch Metadata| CM[Cinemeta / MetaHub]
    S -->|2. Stream Request| W
    W -->|Query Stream API| T[Stream Provider API]
    W -->|Query Subtitle API| OS[OpenSubtitles v3]
    W -->|External Links| YT[YouTube]
    T --> S
    OS --> S
```

