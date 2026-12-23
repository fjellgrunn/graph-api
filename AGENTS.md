# Working on Fjell Graph API

1. Use Node 22 or 24 and npm ci. Run npm test, npm run example and npm pack --dry-run.
   The test compiles the published-style consumer against Fjell 5. Resolve declaration
   failures at source. Keep strict checking enabled.
2. Read docs/contract.md before editing src. Public exports live in src/index.ts.
   Edit source and tests together. The dist directory is generated.
3. Follow docs/playbooks.md. Use synthetic data. Never accept sources, permissions or
   authentication context from a query. Avoid raw queries and data in errors or logs.
4. Coordinate fixture changes with fjellgrunn/python and fjellgrunn/rust. Run the shared
   corpus before claiming language compatibility. Keep comparisons typed and ordered.
5. Report exact commands, failures and remaining risks. Never publish or deploy as a
   side effect of validation.
