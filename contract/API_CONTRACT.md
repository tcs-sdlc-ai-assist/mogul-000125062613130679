# Mogul — API Contract

> **Version:** 1.0
> **Base path:** `/api`
> **Auth:** JWT HS256, `Authorization: Bearer <token>`, token stored in `localStorage` key `authToken`
> **Frontend env var:** `VITE_API_URL` (default `http://localhost:3001`)
> **Backend env vars:** `PORT` (default `80`), `JWT_SECRET` (required, non-empty), `DATABASE_PATH` (default `./mogul.db`)

---

## Conventions

- **Trailing slash:** None. All paths are declared without a trailing slash.
- **Casing:** All JSON field names use **camelCase**.
- **BigNumber:** Represented as `{ mantissa: number, exponent: number }` everywhere.
- **Dates:** ISO-8601 strings (e.g. `"2024-06-01T12:34:56.000Z"`).
- **Auth header:** `Authorization: Bearer <token>` — required on all endpoints marked **(auth)**.
- **Public endpoints:** `/api/auth/register`, `/api/auth/login`, `/api/leaderboard`, `/api/health`.
- **Page-size cap:** Leaderboard `limit` query param, max `100`, default `10`.
- **Index base:** 1-based `rank` in leaderboard entries.

---

## Error Format (all endpoints)

All error responses use this shape:

```json
{
  "error": "Human-readable message",
  "code": "MACHINE_CODE",
  "details": null
}
```

| HTTP Status | Code                  | Meaning                                |
| ----------- | --------------------- | -------------------------------------- |
| 400         | `VALIDATION_ERROR`    | Request body/params failed validation  |
| 401         | `UNAUTHORIZED`        | Missing or invalid JWT                 |
| 401         | `INVALID_CREDENTIALS` | Wrong email or password (login only)   |
| 404         | `NOT_FOUND`           | Resource not found                     |
| 409         | `CONFLICT`            | Duplicate resource (handle/email/key)  |
| 422         | `UNPROCESSABLE`       | Semantically invalid (e.g. cheat)      |
| 500         | `INTERNAL_ERROR`      | Unexpected server error                |

TypeScript type: `ApiError { error: string; code: string; details?: unknown }`

---

## Authentication Contract

1. The **backend issues tokens** via `POST /api/auth/login` and `POST /api/auth/register`.
2. The **frontend never mints tokens** — it stores the token from the response and sends it back on each request.
3. Signing algorithm: **HS256**. Secret read from `JWT_SECRET` env var (same value signs and verifies).
4. Token payload claims: `sub` (user id as string), `iat`, `exp` (1 hour).
5. Storage key: `localStorage.setItem('authToken', token)`.
6. Transport: `Authorization: Bearer <token>` header.
7. A global 401 interceptor on the frontend **must skip** auth endpoints (`/api/auth/*`) — a 401 from login means wrong credentials, not an expired session.

---

## Endpoints

### POST /api/auth/register

Register a new user account.

- **Auth:** public
- **Request body:**

```json
{
  "handle": "string (3–16 alphanumeric)",
  "email": "string (valid email)",
  "password": "string (min 8 chars)"
}
```

- **Response `201`:**

```json
{
  "token": "string (JWT)",
  "user": {
    "id": 1,
    "handle": "MogulPlayer",
    "email": "player@example.com"
  }
}
```

- **Errors:** `400 VALIDATION_ERROR`, `409 CONFLICT` (duplicate handle or email)

TypeScript type: `AuthResponse`

---

### POST /api/auth/login

Authenticate an existing user.

- **Auth:** public
- **Request body:**

```json
{
  "email": "string",
  "password": "string"
}
```

- **Response `200`:**

```json
{
  "token": "string (JWT)",
  "user": {
    "id": 1,
    "handle": "MogulPlayer",
    "email": "player@example.com"
  }
}
```

- **Errors:** `401 INVALID_CREDENTIALS`

TypeScript type: `AuthResponse`

---

### GET /api/save

Load the player's saved game state.

- **Auth:** required
- **Request body:** none
- **Response `200`:**

```json
{
  "state": {
    "cash": { "mantissa": 1.5, "exponent": 6 },
    "ventures": [],
    "upgrades": [],
    "managers": [],
    "lifetimeEarnings": { "mantissa": 0, "exponent": 0 },
    "prestigePoints": 0,
    "globalMultiplier": { "mantissa": 1, "exponent": 0 },
    "lastSeenAt": "2024-06-01T12:34:56.000Z"
  },
  "lastSeenAt": "2024-06-01T12:34:56.000Z"
}
```

- **Errors:** `401 UNAUTHORIZED`, `404 NOT_FOUND` (no save exists)

TypeScript type: `SaveResponse`

---

### POST /api/save

Persist the player's current game state.

- **Auth:** required
- **Request body:**

```json
{
  "state": { "...GameState" }
}
```

- **Response `200`:**

```json
{
  "success": true,
  "updatedAt": "2024-06-01T12:35:00.000Z"
}
```

- **Errors:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `422 UNPROCESSABLE` (bound-check fail)

---

### POST /api/offline

Calculate and award offline earnings since last session.

- **Auth:** required
- **Request body:** none (server uses stored `lastSeenAt`)
- **Response `200`:**

```json
{
  "offlineEarnings": { "mantissa": 4.56, "exponent": 13 },
  "elapsedSeconds": 14400,
  "state": { "...GameState (updated)" }
}
```

- **Errors:** `401 UNAUTHORIZED`, `404 NOT_FOUND`

TypeScript type: `OfflineEarningsResponse`

---

### POST /api/prestige

Trigger a prestige (IPO) reset. Server validates eligibility, resets ventures/cash, awards prestige points and updates the global multiplier.

- **Auth:** required
- **Request body:** none
- **Response `200`:**

```json
{
  "prestigePoints": 5,
  "globalMultiplier": { "mantissa": 2.5, "exponent": 0 },
  "state": { "...GameState (reset)" }
}
```

- **Errors:** `401 UNAUTHORIZED`, `422 UNPROCESSABLE` (not eligible)

TypeScript type: `PrestigeResponse`

---

### GET /api/achievements

Fetch all achievements for the authenticated user.

- **Auth:** required
- **Response `200`:**

```json
{
  "achievements": [
    { "key": "venture_100", "unlockedAt": "2024-06-01T12:34:56.000Z" },
    { "key": "prestige_1", "unlockedAt": null }
  ]
}
```

- **Errors:** `401 UNAUTHORIZED`

TypeScript type: `{ achievements: Achievement[] }`

---

### POST /api/achievements/unlock

Unlock a specific achievement by key.

- **Auth:** required
- **Request body:**

```json
{
  "key": "string (achievement key)"
}
```

- **Response `200`:**

```json
{
  "achievement": {
    "key": "prestige_1",
    "unlockedAt": "2024-06-02T09:12:34.000Z"
  }
}
```

- **Errors:** `401 UNAUTHORIZED`, `400 VALIDATION_ERROR`, `409 CONFLICT` (already unlocked)

TypeScript type: `{ achievement: Achievement }`

---

### GET /api/leaderboard

Fetch the leaderboard. Public endpoint.

- **Auth:** public
- **Query params:**
  - `by` — `networth` | `lifetime` | `prestige` (required)
  - `limit` — number, 1–100, default `10`
- **Response `200`:**

```json
{
  "entries": [
    {
      "rank": 1,
      "handle": "MogulMaster",
      "value": { "mantissa": 9.99, "exponent": 120 },
      "metric": "networth"
    }
  ]
}
```

- **Errors:** `400 VALIDATION_ERROR` (invalid `by` param)

TypeScript type: `{ entries: LeaderboardEntry[] }`

---

### GET /api/settings

Retrieve the authenticated user's settings.

- **Auth:** required
- **Response `200`:**

```json
{
  "settings": {
    "reducedMotion": false,
    "numberNotation": "suffix",
    "notificationsOptIn": true,
    "keyboardPlay": false,
    "scalableText": 1.0,
    "colorSignals": true,
    "theme": "dark"
  }
}
```

- **Errors:** `401 UNAUTHORIZED`

TypeScript type: `{ settings: UserSettings }`

---

### POST /api/settings

Replace all settings for the authenticated user.

- **Auth:** required
- **Request body:**

```json
{
  "settings": {
    "reducedMotion": false,
    "numberNotation": "suffix",
    "notificationsOptIn": true,
    "keyboardPlay": false,
    "scalableText": 1.0,
    "colorSignals": true,
    "theme": "dark"
  }
}
```

- **Response `200`:**

```json
{
  "settings": { "...UserSettings" }
}
```

- **Errors:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`

TypeScript type: `{ settings: UserSettings }`

---

### PATCH /api/settings

Partially update settings for the authenticated user.

- **Auth:** required
- **Request body:** (any subset of `UserSettings` fields)

```json
{
  "reducedMotion": true,
  "theme": "light"
}
```

- **Response `200`:**

```json
{
  "settings": { "...UserSettings (full, merged)" }
}
```

- **Errors:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`

TypeScript type: `{ settings: UserSettings }`

---

### GET /api/me/stats

Fetch aggregate stats for the authenticated user.

- **Auth:** required
- **Response `200`:**

```json
{
  "stats": {
    "netWorth": { "mantissa": 5.0, "exponent": 15 },
    "lifetimeEarnings": { "mantissa": 1.2, "exponent": 20 },
    "prestigePoints": 5,
    "totalVentures": 10,
    "totalUpgrades": 25,
    "totalManagers": 4,
    "achievementsUnlocked": 12,
    "playTimeSec": 86400
  }
}
```

- **Errors:** `401 UNAUTHORIZED`

TypeScript type: `{ stats: UserStats }`

---

### GET /api/health

Health check for load balancers and ECS.

- **Auth:** public
- **Response `200`:**

```json
{
  "status": "UP"
}
```

---

## Shared Types Reference

All shared TypeScript types live in `packages/economy/src/types.ts` and are imported by both frontend and backend as `@mogul/economy`.

| Type                     | Description                                    |
| ------------------------ | ---------------------------------------------- |
| `BigNumber`              | `{ mantissa: number; exponent: number }`       |
| `Venture`                | Venture state with units, upgrades, manager    |
| `Upgrade`                | Upgrade definition with cost and multiplier    |
| `Manager`                | Manager definition with cost and active state  |
| `GameState`              | Full serializable game state                   |
| `UserSettings`           | User preference/accessibility settings         |
| `Achievement`            | Achievement with key and unlock timestamp      |
| `LeaderboardEntry`       | Ranked entry with handle, value, metric        |
| `AuthResponse`           | Login/register response with token and user    |
| `SaveResponse`           | GET /api/save response                         |
| `OfflineEarningsResponse`| POST /api/offline response                     |
| `PrestigeResponse`       | POST /api/prestige response                    |
| `ApiError`               | Standard error response shape                  |
| `NumberNotation`         | `'suffix' \| 'scientific'`                     |
| `UserStats`              | Aggregate user statistics                      |

---

## Constants

| Constant             | Value   | Description                              |
| -------------------- | ------- | ---------------------------------------- |
| `MAX_OFFLINE_DURATION`| `28800` | Max offline seconds (8 hours)            |
| `COST_EXPONENT`      | `1.15`  | Exponential cost scaling factor          |
| `LEADERBOARD_MAX`    | `100`   | Max leaderboard entries per query        |
| `LEADERBOARD_DEFAULT`| `10`    | Default leaderboard entries per query    |
