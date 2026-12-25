# Verify @fjell/graph-api 0.1.0-alpha.1

## Reproduce from source

[Baseline 0.1.0-alpha.1 at ce36c5f23713](https://github.com/fjellgrunn/graph-api/tree/ce36c5f23713b991db66c8f0d6f3bb489031636f) · [Evidence file](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs)

Run source checks only from a clean, trusted checkout. An installed package may omit the test suite. Read the test file, fixtures, hooks and service requirements before running any commands. Installation may download dependencies and execute project build steps.

Use a clean source checkout with Node.js 22.14+ or 24. Review the scripts and lockfile first.

```sh
npm ci
npm test
```

## Test the consumer separately

The following is a proposed application exercise. The linked source check covers one part of the problem. It cannot certify the consuming application.

1. Ask for two entries and their merchant names. Make both entries refer to the same merchant and count lookups within one request.
2. **Observe success.** The allowed query returns both entries in order with just the selected merchant fields. A repeated key can be reused within the authorized request.
3. **Break one assumption.** Deny access to the merchant while allowing the entries. No hidden name, raw target body or hidden count may leak through the edge.
4. **Check the boundary.** A reference can point outside the owner tree. Recheck access for each target and bound expansion. This API accepts structured Fjell selections. A GraphQL request needs an application adapter.

Start with an assertion that fails for the intended reason. A missing tool, permission failure or skipped case cannot serve as that failure. Restore the correct implementation, repeat both checks and keep the failing fixture in the suite.

## Handoff

Return the selection, visible fields and observed batch sizes for both callers.

Record the revision, runtime, command, exit status and skipped services. Separate the observed baseline, the observed application result and what remains unverified. Stop when the version or surface differs from the one reviewed. Request an updated source reference before proceeding.

[Integration](use.md) · [Machine contract](../FJELL_AGENT.json)
