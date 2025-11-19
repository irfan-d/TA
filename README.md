# Node vs Deno microbench

This workspace contains two minimal APIs (Node/Express and Deno/Oak) exposing the same endpoints to allow fair performance comparisons.

Endpoints added for benchmarks:
- GET /api/v1/students/static  -> returns 100 synthetic student objects (no DB)
- GET /api/v1/students         -> real DB-backed endpoint (Supabase)

Quick start (Windows PowerShell)

1. Start Node (port 3000):

```powershell
cd D:\TA\node_js
npm install
npm start
# server will listen on http://localhost:3000/api/v1/students
```

2. Start Deno (port 3030):

```powershell
cd D:\TA\deno
# run with permissions
deno run --allow-net --allow-env --allow-read src/server.js
# server will listen on http://localhost:3030/api/v1/students
```

3. Run benchmarks (PowerShell):

```powershell
cd D:\TA\bench
# provide target url, e.g. Node static endpoint:
.\run-bench.ps1 -url http://localhost:3000/api/v1/students/static
# or Deno static endpoint:
.\run-bench.ps1 -url http://localhost:3030/api/v1/students/static
```

Notes:
- The `run-bench.ps1` script uses `npx autocannon` to run tests and writes JSON outputs to `bench/results`.
- For DB-backed tests use `/api/v1/students` but be aware network/DB latency will dominate results.
- Use the static endpoint for runtime-only comparison.
