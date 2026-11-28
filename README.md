# AI ArcBench

AI ArcBench measures how software architecture affects coding agents. SplitBill gives each backend the same expense-sharing behavior and REST contract.

## Run locally

Use Node 22.23.5 from `.nvmrc`. From the project root, run:

```sh
npm ci
npm start
```

Open http://127.0.0.1:4310. Choose **Simple Monolith** or **Layered Architecture** in the header. Each backend starts with its own copy of the Japan Trip fixture. **Reset demo data** replaces the selected backend's data.

`npm test` runs independent HTTP contract tests. `npm run check` runs strict TypeScript checks. To start services separately, run `npm start --workspace @arcbench/simple-monolith`, `npm start --workspace @arcbench/layered` and `npm start --workspace @arcbench/web` in separate terminals.

Root startup accepts `WEB_PORT`, `MONOLITH_PORT` and `LAYERED_PORT`. Set `PORT` to override a standalone service's port and configure the web server's backend endpoints with `MONOLITH_PORT` and `LAYERED_PORT`. `ARCBENCH_DATA_DIR` overrides the per-process default `.data/` directory. Set an absolute path to use the same location with root and standalone commands.

The [OpenAPI contract](specification/openapi.yaml), [business rules](specification/business-rules.md) and [architecture profiles](specification/architecture-profiles.md) define the baseline. See [implementation status](docs/IMPLEMENTATION_STATUS.md) for verified features.
