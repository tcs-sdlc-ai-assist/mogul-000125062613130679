# Mogul — Idle Tycoon Game

An idle tycoon game where players build and manage a business empire. Earn currency, purchase upgrades, unlock new ventures, and climb the leaderboard.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18 + Vite + TypeScript |
| Backend | Node.js + Express + TypeScript |
| Database | SQLite (via better-sqlite3) |
| Shared | `@mogul/economy` — shared game-economy logic (BigNumber math, formulas) |
| Auth | JWT (HS256) |

## Architecture

This is an **npm workspaces monorepo** with three packages:

```
mogul/
├── packages/
│   └── economy/        # @mogul/economy — shared BigNumber math & game formulas
├── backend/            # @mogul/backend — Express API server
├── frontend/           # @mogul/frontend — React SPA (Vite)
├── contract/           # API_CONTRACT.md — shared API contract
├── package.json        # root workspace manifest
└── .env.example        # root env template
```

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9

### Setup

1. **Install dependencies** (from the repository root):

   ```bash
   npm install
   ```

2. **Copy environment files:**

   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

3. **Start development servers:**

   ```bash
   npm run dev
   ```

   This starts the backend API (default port `3001`) and the Vite dev server (default port `5173`) concurrently.

### Build for Production

```bash
npm run build
```

This builds the shared economy package first, then the backend, then the frontend.

### Start Production Server

```bash
npm run start
```

Starts the backend server, which serves the API.

## API Documentation

See [`contract/API_CONTRACT.md`](contract/API_CONTRACT.md) for the full API contract, including endpoints, request/response shapes, authentication, and error formats.

## License

This project is **private and proprietary**. All rights reserved.
