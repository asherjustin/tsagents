# tsagents

A small, modern TypeScript agent-orchestration service. It exposes a set of
named "agents" (units of behavior that turn an input string into an output)
over both an HTTP API and a CLI.

Built-in agents:

- `echo` — returns the input unchanged (trimmed).
- `calculator` — evaluates arithmetic expressions with `+ - * /` and parentheses.

## Requirements

- Node.js >= 20 (developed against Node 22)
- npm

## Setup

```bash
npm ci        # install dependencies from the lockfile
```

## Development

```bash
npm run dev        # start the HTTP server with hot reload (tsx watch)
npm run typecheck  # type-check without emitting
npm run lint       # eslint
npm test           # run the vitest suite
npm run build      # compile to dist/
npm start          # run the compiled server (after build)
```

The server listens on `HOST` (default `0.0.0.0`) and `PORT` (default `3000`).
See `.env.example`.

## HTTP API

```bash
curl localhost:3000/health
# {"status":"ok"}

curl localhost:3000/agents
# [{"id":"echo",...},{"id":"calculator",...}]

curl -X POST localhost:3000/agents/calculator/run \
  -H 'content-type: application/json' \
  -d '{"input":"2 * (3 + 4)"}'
# {"agent":"calculator","output":"14"}
```

Error responses: `404` for an unknown agent, `400` when `input` is missing or
not a string, and `422` when an agent rejects the input (e.g. division by zero).

## CLI

```bash
npm run build
node dist/cli.js calculator "2 * (3 + 4)"   # -> 14
node dist/cli.js echo "  hello  "           # -> hello
node dist/cli.js --help
```

## Project layout

```
src/
  agents/        built-in agents + registry
  config.ts      env-based configuration
  server.ts      Fastify app factory
  index.ts       HTTP entrypoint
  cli.ts         command-line entrypoint
test/            vitest unit + integration tests
```

## Cloud Agent environment

`.cursor/environment.json` installs dependencies with `npm ci` and runs the dev
server (`npm run dev`) in a persistent terminal on port `3000`.
