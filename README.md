# Shortly

A simple URL shortener service built with Express, TypeScript, and SQLite (via better-sqlite3).

## Setup

```
npm install
npm run seed
npm start
```

### Environment Variables

| Variable   | Default                       | Description              |
|------------|-------------------------------|--------------------------|
| `PORT`     | `3000`                        | Server port              |
| `DB_PATH`  | `shortly.db`                  | Path to SQLite database  |
| `BASE_URL` | `http://localhost:${PORT}`    | Public base URL          |

## Web UI

A browser interface is available at `GET /` with a form for shortening URLs and a table of recent links.

## API

All endpoints except redirect require an API key via the `x-api-key` header. The API key is configured in `src/config.ts`.

### Shorten a URL

```
POST /api/shorten
{"longUrl": "https://example.com", "customCode": "mylink"}
```

All fields except `longUrl` are optional.

### Redirect

```
GET /:code
```

Codes must be exactly 7 lowercase alphanumeric characters (`[a-z0-9]{7}`). Custom codes that don't match this pattern will not resolve.

### List URLs

```
GET /api/urls
GET /api/urls?q=search+term
```

### URL Stats

```
GET /api/urls/:code
```

Returns the URL object along with a `totalUrls` count.

## Development

```
npm run dev
```

Runs the server with file watching via `tsx watch` — changes auto-reload. No separate build step is needed; TypeScript is executed directly via `tsx`.
