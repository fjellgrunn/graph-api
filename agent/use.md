# Graph queries in TypeScript · @fjell/graph-api 0.1.0-alpha.1

One screen may need owned children and separately permissioned references. A graph selection specifies the shape of that read.

## Check the fit

A single point lookup returning a fixed view needs no graph traversal.

A reference can point outside the owner tree. Recheck access for each target and bound expansion. This API accepts structured Fjell selections. A GraphQL request needs an application adapter.

## Locate the implementation

Start at the root of the checked-out project. Match its revision to the consuming lockfile or the example's edition. The expected entry in the distributed project is `AGENTS.md`. If an older artifact has no guide, compare the version and revision with the [reference checkout](https://github.com/fjellgrunn/graph-api/tree/ce36c5f23713b991db66c8f0d6f3bb489031636f). Use the matching guide as an external reference.

This source preview uses pinned Git revisions. Check the exact commit before relying on an API or feature.

## Start with the public surface

`createGraph`, `childLocations`, `identity`

Define schema and readers in trusted service code. Build a fresh query scope per caller and enforce reader result shape and budgets. The service owns translation from external requests to the supported selection.

Find the relevant definitions in [the source map](api.md). Inspect [the source example or test](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs) for concrete argument shapes. Confirm imports with the package's own exports. Avoid paths inside an implementation just because an example can reach them from its source checkout.

## Ask for a bounded change

Ask for two entries and their merchant names. Make both entries refer to the same merchant and count lookups within one request.

Keep application policy separate from what a library demonstrates. The allowed query returns both entries in order with just the selected merchant fields. A repeated key can be reused within the authorized request. Confirm the counterexample in [the verification guide](verify.md) before enabling the change.

## Give the agent a starting point

In a project-aware coding tool such as Claude Code, point to the exact installed directory. In ChatGPT, share the contract file, public declarations or cited test, and a small synthetic input. Omit customer data and credentials. Without a runner, ask for a test and label its result as predicted.

> Read the installed @fjell/graph-api manifest and FJELL_AGENT.json or the attached copies. State the revision and one reason to skip this dependency. Ask for two entries and their merchant names. Make both entries refer to the same merchant and count lookups within one request. First propose a failing check. Deny access to the merchant while allowing the entries. No hidden name, raw target body or hidden count may leak through the edge. Use only synthetic data. Ask before any external write or new service. Separate predictions from tests you actually ran. Return the selection, visible fields and observed batch sizes for both callers.

[Read the machine contract](../FJELL_AGENT.json) · [Open the workflow](SKILL.md)
