# @fjell/graph-api · TypeScript

Executes a bounded field selection through application-provided readers. Follow child, parent and reference links with separate access checks.

[Source preview 0.1.0-alpha.1](https://github.com/fjellgrunn/graph-api/tree/ce36c5f23713b991db66c8f0d6f3bb489031636f) · [Tests](test) · [Integration checks](docs/playbooks.md)

## Select fields across relationships

Start with an account and read entries under its statements. Follow the merchant key on each entry only if the caller can read the merchant. Keep the selected fields, the complete record and the required authorization checks separate.

**Public API** · `createGraph`, `childLocations`, `identity`

## Reproduce the preview

Use Node.js 22.14+ or 24 with npm. Build the preview from the selected Git revision.

```sh
git clone https://github.com/fjellgrunn/graph-api.git
cd graph-api
git checkout --detach ce36c5f23713b991db66c8f0d6f3bb489031636f
npm ci
npm test
node examples/account.mjs
```

[API reference](https://getfjell.com/graph.html?language=typescript) · [Diagram](https://getfjell.com/diagrams.html?language=typescript#flow-graph) · [Dependencies](https://getfjell.com/architecture.html?language=typescript#part-graph-api)

## Run a selection

```js
import { accountGraph } from './examples/readers.mjs';
import items from './fixtures/items.json' with { type: 'json' };

const graph = accountGraph(items, console.log);
const entry = {
  kt: 'entry', pk: 0,
  loc: [{ kt: 'statement', lk: '2026-11' }, { kt: 'account', lk: 'acct-7' }]
};
const result = await graph.query({
  root: entry,
  select: ['amountMinor', 'currency'],
  expand: { merchant: { select: ['name'] } }
}, { account: 'acct-7', directory: true });
console.log(result.edges.merchant.nodes[0].fields.name); // North Pier Books
```

Use the [full account query](fixtures/query.json) and [expected response](fixtures/result.json)
to trace an account → statements → entries → merchant request. By default the fixture takes four
batch calls, including one merchant read for two entries. For the next page set
`expand.statements.expand.entries.offset` to that edge’s non-null `nextOffset`. To restrict
the list to books, add `"where": {"category": "books"}` on the same edge. Each parent receives
its own page. With different cursors, start separate requests at each parent.

The response contains a complete key, a scalar field projection and named edges. It is a
read model. Never pass it to a replace operation. Only registered edges can be expanded.
`parent` takes the nearest location, `children` uses the full path, and `ref` resolves a
key in `refs` through its own policy even if the source also supplied populated fields.

## Connect your application

See [the working readers](examples/readers.mjs), the [strict consumer](test/consumer.ts) and
[API contract](docs/contract.md). Prefer set-based readers for a high-fan-out graph. A small
application can adapt Fjell’s existing `get` and `all` operations directly.

```ts
import { fromOperations } from '@fjell/graph-api';
import type { Item, Operations } from '@fjell/types';

type Entry = Item<'entry', 'statement', 'account'> & { amountMinor: number };
type Context = { entries: Operations<Entry, 'entry', 'statement', 'account'> };
const entryReader = fromOperations<Context, 'entry', 'statement', 'account'>(
  ['entry', 'statement', 'account'],
  ctx => ctx.entries,
  [{ field: 'sequence', direction: 'asc' }]
);
```

The context must come from the authenticated server. Configure the order field against the
actual storage schema. Confirm pagination, filters and authorization on the chosen adapter.
An adapter that ignores a filter or returns a different owner fails the query.

[Agent instructions](AGENTS.md) · [Playbooks](docs/playbooks.md) · [Fjell](https://getfjell.com/)
