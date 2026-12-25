# Using @fjell/graph-api 0.1.0-alpha.1 with an agent

One screen may need owned children and separately permissioned references. A graph selection specifies the shape of that read.

**Read first.** Open [FJELL_AGENT.json](FJELL_AGENT.json) beside this file. Check `distribution` against the application before selecting `createGraph`, `childLocations`, `identity`. This source preview uses pinned Git revisions. Check the exact commit before relying on an API or feature.

Define schema and readers in trusted service code. Build a fresh query scope per caller and enforce reader result shape and budgets. The service owns translation from external requests to the supported selection.

**Skip it when appropriate.** A single point lookup returning a fixed view needs no graph traversal.

**First test.** Deny access to the merchant while allowing the entries. No hidden name, raw target body or hidden count may leak through the edge.

Choose the [API references](agent/api.md), [integration guide](agent/use.md), [verification steps](agent/verify.md) or [task instructions](agent/SKILL.md). Use the source instructions only in a matching checkout. This guidance grants no access or permission to change a service.

---

## Working in the source repository

The following project notes apply to the source checkout. Some commands and links refer to tests or tools omitted from installed packages. Check the cited revision before comparing results.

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
