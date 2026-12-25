[![Fjell Graph API · TypeScript. Query records and relationships.](https://raw.githubusercontent.com/fjellgrunn/.github/852d51c72c2be6148576036a765d66b113c54f45/art/graph-api.jpg)](https://getfjell.com/graph.html?language=typescript)

[Field guide](https://getfjell.com/graph.html?language=typescript) · [Diagram](https://getfjell.com/diagrams.html?language=typescript#flow-graph) · [Connections](https://getfjell.com/architecture.html?language=typescript#part-graph-api) · [Playbook](https://github.com/fjellgrunn/graph-api/blob/ce36c5f23713b991db66c8f0d6f3bb489031636f/docs/playbooks.md) · [For agents](https://getfjell.com/agents.html)

# Fjell Graph API

> Follow relationships in one selection. Let two purchases share one merchant, then remove permission to read the directory and compare the answers.

Which merchants appear on this account’s November statement? The account owns the statement.
The statement owns each entry. Two entries can point to the same merchant, whose identity is
independent of the account. This library lets a caller ask one question across all three edges.

**TypeScript source preview** for Fjell 5. Use a checkout with Node 22 or 24. No registry release
is required. The evaluator is a read-only JavaScript library. It accepts a JSON selection and
calls readers you register. There is no network listener, database dependency or GraphQL server.

```sh
npm ci
npm test
npm run example
```

### Ask a question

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

### Connect your application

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
