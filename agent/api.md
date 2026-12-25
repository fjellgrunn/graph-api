# Source map · @fjell/graph-api 0.1.0-alpha.1

Resolve `@fjell/graph-api` in the consuming workspace. Check the exact export map, declarations and ESM entry point before generating an import.

## Start here

- [`createGraph`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/src/index.ts#L28) · declaration
- [`childLocations`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/src/key.ts#L89) · declaration
- [`identity`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/src/key.ts#L74) · declaration

Define schema and readers in trusted service code. Build a fresh query scope per caller and enforce reader result shape and budgets. The service owns translation from external requests to the supported selection.

Use these anchors to inspect the declarations and the relevant examples in a single revision. A file path is a reference for reading source. It does not grant a supported deep import. Confirm argument and return types before editing the caller.

## Read a check before implementing

- [`published Fjell 5 Core agrees on each key, zero and the full parent chain`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs#L25)
- [`fixture query follows both containment and a batched shared reference`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs#L41)
- [`pagination and equality filters use lookahead and do not expand the extra row`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs#L56)
- [`an explicit parent edge reconstructs the immediate statement`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs#L75)
- [`scope is request-local, including populated refs, with no implicit field projection`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs#L83)
- [`invalid or unbounded selections fail before any reads`](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs#L104)

The [reference file](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/test/graph.test.mjs) comes from `ce36c5f23713b991db66c8f0d6f3bb489031636f`. Its SHA-256 is `99aa37a4b138b7a53ea168c124dffbe26509004d29e6fd3a100564d676c35a7f`. Compare the complete file at that commit with the recorded bytes if there is a version discrepancy.

## Catch the wrong result

Deny access to the merchant while allowing the entries. No hidden name, raw target body or hidden count may leak through the edge.

[Run the source checks](verify.md) · [Plan an integration](use.md)
