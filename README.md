# Bajaj Finserv API Challenge 

This is my solution for the SRM Full Stack Engineering Challenge.

## My Approach

At first glance this looked like a simple string parsing problem, but it quickly turned into a graph problem once I started thinking about cycles and tree structures.
Initially, I tried building the tree directly while parsing the input, but handling edge cases like cycles and duplicate edges became messy. So I switched to a cleaner approach:

1. Parse and validate input separately
2. Build a graph structure (adjacency list)
3. Analyze the graph (detect cycles, build trees, calculate depth)

Breaking it into stages made debugging much easier.

## Tech Stack Used

- Node.js
- Express.js
- JavaScript (no external libraries)

## Features Added

- Handles invalid inputs (wrong format, self loops, etc.)
- Detects duplicate edges
- Builds multiple independent trees (forest)
- Detects cycles using DFS
- Calculates depth of each tree
- Returns structured JSON response

## Run locally

1. Open a terminal in `f:\Bajaj_ch`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open the frontend in your browser:
   ```text
   http://localhost:3001
   ```

## Test the API

### From the browser
- Use the frontend on `http://localhost:3001`
- Enter edges like `A->B`, one per line or comma-separated
- Click **Submit**

### From PowerShell

```powershell
$body = '{"data":["A->B","A->C","B->D"]}'
Invoke-WebRequest -Uri http://localhost:3001/bfhl -Method POST -ContentType "application/json" -Body $body | Select-Object -ExpandProperty Content
```

### From curl

```bash
curl -X POST http://localhost:3001/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D"]}'
```

### Expected response shape

```json
{
  "user_id": "fullname_ddmmyyyy",
  "email_id": "your.college@domain",
  "college_roll_number": "...",
  "hierarchies": [ ... ],
  "invalid_entries": [ ... ],
  "duplicate_edges": [ ... ],
  "summary": {
    "total_trees": 0,
    "total_cycles": 0,
    "largest_tree_root": ""
  }
}
```

## What to check

- Frontend loads at `/`
- `POST /bfhl` returns status `200`
- Response includes `hierarchies`, `invalid_entries`, `duplicate_edges`, and `summary`
- Invalid formats like `hello`, `1->2`, `A->` appear under `invalid_entries`
- Duplicate edge repeats appear under `duplicate_edges`
- Cycles return `has_cycle: true` and `tree: {}`

## Submit

1. Push the repository to GitHub.
2. Deploy the app to a hosting provider (Railway, Render, Vercel, etc.).
   - The server supports `process.env.PORT`
   - The frontend is served from `/`
3. Share the URLs:
   - Hosted API base URL, e.g. `https://your-app-host.com`
   - Hosted frontend URL, usually same base URL
   - Public GitHub repo URL

## Notes

- Keep `user_id`, `email_id`, and `college_roll_number` as your real credentials.
- The API accepts `Content-Type: application/json`.
- CORS is enabled so the frontend can call `/bfhl` from the browser.