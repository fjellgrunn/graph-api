import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isValidItemKey, isItemKeyEqual, locKeyArrayToItemKey } from '@fjell/core';
import {
  createGraph,
  fromOperations,
  identity,
  parent,
  childLocations,
  isKey,
  GraphError,
} from '@fjell/graph-api';
import { accountGraph } from '../examples/readers.mjs';

const fixture = (name) =>
  JSON.parse(readFileSync(new URL('../fixtures/' + name + '.json', import.meta.url)));
const rows = fixture('items');
const query = fixture('query');
const context = { account: 'acct-7', directory: true };
const getEntries = (result) => result.edges.statements.nodes[0].edges.entries;
const error = (code) => (e) => e instanceof GraphError && e.code === code;
const [account, statement, entry, , merchant] = rows;

test('published Fjell 5 Core agrees on each key, zero and the full parent chain', () => {
  for (const { key } of rows) {
    assert.equal(isValidItemKey(key), true);
    if (key.loc) {
      assert(isItemKeyEqual(locKeyArrayToItemKey(key.loc), parent(key)));
      assert.deepEqual(childLocations(parent(key)), key.loc);
    } else assert.equal(parent(key), null);
  }
  assert.notEqual(identity(entry.key), identity({ ...entry.key, pk: '0' }));
  assert.equal(identity(entry.key), identity({ pk: 0, loc: entry.key.loc, kt: 'entry' }));
  assert.notEqual(
    identity(entry.key),
    identity({ ...entry.key, loc: [...entry.key.loc].reverse() }),
  );
});

test('fixture query follows both containment and a batched shared reference', async () => {
  const trace = [];
  const result = await accountGraph(rows, (event) => trace.push(event)).query(query, context);
  assert.deepEqual(result, fixture('result'));
  assert.deepEqual(trace, [
    { read: 'account', keys: 1 },
    { list: 'statement', parents: 1, limit: 3, offset: 0 },
    { list: 'entry', parents: 1, limit: 6, offset: 0 },
    { read: 'merchant', keys: 1 },
  ]);
  assert.equal(getEntries(result).nodes[0].key.pk, 0);
  result.key.pk = 'external';
  assert.equal(account.key.pk, 'acct-7');
});

test('pagination and equality filters use lookahead and do not expand the extra row', async () => {
  const graph = accountGraph(rows);
  const input = structuredClone(query);
  const scope = input.expand.statements.expand.entries;
  scope.limit = 1;
  const first = getEntries(await graph.query(input, context));
  assert.equal(first.nodes.length, 1);
  assert.equal(first.nextOffset, 1);
  scope.offset = first.nextOffset;
  const next = getEntries(await graph.query(input, context));
  assert.equal(next.nodes[0].key.pk, 1);
  assert.equal(next.nextOffset, null);
  scope.offset = 0;
  scope.where = { category: 'maps' };
  assert.deepEqual(getEntries(await graph.query(input, context)), next);
  scope.where = { category: 'food' };
  assert.deepEqual(getEntries(await graph.query(input, context)), { nodes: [], nextOffset: null });
});

test('an explicit parent edge reconstructs the immediate statement', async () => {
  const result = await accountGraph(rows).query(
    { root: entry.key, select: [], expand: { statement: { select: ['status'] } } },
    context,
  );
  assert.deepEqual(result.edges.statement.nodes[0].key, statement.key);
});

test('scope is request-local, including populated refs, with no implicit field projection', async () => {
  const items = structuredClone(rows);
  items[2].refs.merchant.name = 'forged';
  items[2].privateNote = 'never project';
  const trace = [];
  const graph = accountGraph(items, (event) => trace.push(event));
  assert.equal(await graph.query(query, { ...context, account: 'acct-8' }), null);
  assert.equal(trace.length, 0);
  const result = await graph.query(query, { ...context, directory: false });
  assert.equal(getEntries(result).nodes[0].edges.merchant.nodes.length, 0);
  assert(!trace.some((t) => t.read === 'merchant'));
  assert(!JSON.stringify(result).includes('never project'));
  assert.deepEqual(await graph.query(query, context), fixture('result'));
  items[2].refs = {};
  assert.deepEqual(getEntries(await graph.query(query, context)).nodes[0].edges.merchant.nodes, []);
  assert.equal(
    await graph.query({ ...query, root: { kt: 'account', pk: 'missing' } }, { account: 'missing' }),
    null,
  );
});

test('invalid or unbounded selections fail before any reads', async () => {
  const trace = [];
  const graph = accountGraph(rows, (event) => trace.push(event));
  const base = { root: account.key, select: [] };
  for (const input of [
    null,
    {},
    { ...base, root: { kt: 'unregistered', pk: 'x' } },
    { ...base, hidden: 1 },
    { ...base, root: { ...entry.key, loc: [...entry.key.loc].reverse() } },
    { ...base, select: ['label', 'label'] },
    { ...base, select: ['privateNote'] },
    { ...base, expand: JSON.parse('{"__proto__":{"select":[]}}') },
    { ...base, expand: { constructor: { select: [] } } },
    ...[
      { limit: 0 },
      { limit: 51 },
      { limit: '1' },
      { offset: -1 },
      { where: { status: 'open' } },
      { select: ['events'] },
    ].map((opt) => ({ ...base, expand: { statements: { select: [], ...opt } } })),
    { root: entry.key, select: [], expand: { merchant: { select: [], offset: 1 } } },
    {
      root: statement.key,
      select: [],
      expand: { entries: { select: [], where: { category: { $gt: 1 } } } },
    },
  ])
    await assert.rejects(graph.query(input, context), error('INVALID_QUERY'));
  const large = structuredClone(query);
  large.expand.statements.limit = 50;
  large.expand.statements.expand.entries.limit = 50;
  await assert.rejects(graph.query(large, context), error('BUDGET'));
  const cyclic = { select: [], limit: 1 };
  cyclic.expand = { account: { select: [], expand: { statements: cyclic } } };
  await assert.rejects(
    graph.query({ ...base, expand: { statements: cyclic } }, context),
    error('BUDGET'),
  );
  assert.deepEqual(trace, []);
});

test('malformed keys and unexpected key attributes are not valid identities', () => {
  for (const pk of [null, true, false, NaN, Infinity, '', Number.MAX_SAFE_INTEGER + 1, {}, []]) {
    assert(!isKey({ kt: 'x', pk }));
  }
  for (const loc of [
    [],
    {},
    null,
    [null],
    [{ kt: 'y', lk: false }],
    Array(6).fill({ kt: 'y', lk: 1 }),
  ])
    assert(!isKey({ kt: 'x', pk: '0', loc }));
  assert(!isKey({ ...account.key, debug: 1 }));
  assert(!isKey({ kt: '__proto__', pk: 1 }));
});

const shopping = {
  root: statement.key,
  select: [],
  expand: { entries: { select: ['currency'], limit: 1, where: { category: 'books' } } },
};
function schema(children, options = {}) {
  return {
    canRead: () => true,
    sources: {
      statement: {
        parents: ['account'],
        fields: [],
        getMany: async () => [statement],
        edges: { entries: { kind: 'children', target: 'entry' } },
      },
      entry: {
        parents: ['statement', 'account'],
        fields: ['category', 'currency'],
        filters: ['category'],
        getMany: async () => [entry],
        children,
      },
    },
    ...options,
  };
}

test('a faulty reader cannot supply another owner, hidden data, extra rows or a different identity', async () => {
  const foreign = structuredClone(entry);
  foreign.key.loc[1].lk = 'acct-8';
  for (const children of [
    [foreign],
    [merchant],
    [null],
    [entry, entry],
    [entry, entry, entry],
    [{ ...entry, category: 'wrong' }],
    [{ ...entry, currency: { raw: true } }],
    [{ ...entry, currency: undefined }],
  ])
    await assert.rejects(
      createGraph(schema(async () => children)).query(shopping, context),
      error('BAD_READER'),
    );
  const denied = schema(async () => [entry], { canRead: (k) => k.kt !== 'entry' });
  await assert.rejects(createGraph(denied).query(shopping, context), error('BAD_READER'));
  const wrong = schema(async () => []);
  wrong.sources.statement.getMany = async () => [{ key: { ...statement.key, pk: 'different' } }];
  await assert.rejects(createGraph(wrong).query(shopping, context), error('BAD_READER'));
});

test('trusted schema must be internally consistent and needs an authorization policy', () => {
  for (const opts of [{ canRead: null }, { maxDepth: 11 }, { maxWork: 0 }])
    assert.throws(() => createGraph(schema(async () => [], opts)), error('INVALID_QUERY'));
  const invalid = schema(async () => []);
  invalid.sources.entry.parents.reverse();
  assert.throws(() => createGraph(invalid), error('INVALID_QUERY'));
  assert.throws(() => createGraph(schema(undefined)), error('INVALID_QUERY'));
});

test('Fjell operations adapter carries location, ordering, filters and per-parent pagination', async () => {
  const orderBy = [{ field: 'entry_no', direction: 'asc' }];
  const seen = [];
  const ops = {
    async get(key) {
      return identity(key) === identity(entry.key) ? entry : null;
    },
    async all(...args) {
      seen.push(args);
      return { items: [entry], metadata: { hasMore: false } };
    },
  };
  const adapter = fromOperations(
    ['entry', 'statement', 'account'],
    (ctx) => {
      assert.equal(ctx, context);
      return ops;
    },
    orderBy,
  );
  const config = schema(adapter.children);
  Object.assign(config.sources.entry, adapter);
  const graph = createGraph(config);
  assert.equal(
    (await graph.query(shopping, context)).edges.entries.nodes[0].fields.currency,
    'USD',
  );
  assert.deepEqual(seen, [
    [
      {
        orderBy,
        compoundCondition: {
          compoundType: 'AND',
          conditions: [{ column: 'category', operator: '==', value: 'books' }],
        },
      },
      entry.key.loc,
      { limit: 2, offset: 0 },
    ],
  ]);
  assert.deepEqual((await graph.query({ root: entry.key, select: [] }, context)).key, entry.key);
  ops.all = async () => ({ items: [], metadata: { hasMore: true } });
  await assert.rejects(graph.query(shopping, context), error('BAD_READER'));
  ops.get = async () => {
    throw new Error('reader down');
  };
  await assert.rejects(graph.query({ root: entry.key, select: [] }, context), /reader down/);
});

test('batches keep separate parents even if local IDs collide', async () => {
  const second = structuredClone(statement);
  second.key.pk = '2026-12';
  const another = structuredClone(entry);
  another.key.loc[0].lk = second.key.pk;
  const input = structuredClone(query);
  input.expand.statements.expand.entries.limit = 1;
  const trace = [];
  const result = await accountGraph([...rows, second, another], (e) => trace.push(e)).query(
    input,
    context,
  );
  const [a, b] = result.edges.statements.nodes;
  assert.equal(a.edges.entries.nextOffset, 1);
  assert.equal(b.edges.entries.nextOffset, null);
  assert.deepEqual(b.edges.entries.nodes[0].key, another.key);
  assert.equal(trace[2].parents, 2);
  assert.equal(trace[3].keys, 1);
});

test('portable identity corpus matches the Python and Rust readers', () => {
  const { valid, invalid } = fixture('keys');
  for (const { key, token } of valid) assert.equal(identity(key), token);
  for (const key of invalid) assert.equal(isKey(key), false);
});

test('pagination never offers a continuation beyond the offset budget', async () => {
  const another = { ...entry, key: { ...entry.key, pk: 2 } };
  const graph = createGraph(schema(async () => [entry, another]));
  const q = structuredClone(shopping);
  q.expand.entries.offset = 999999;
  const first = await graph.query(q, context);
  assert.equal(first.edges.entries.nextOffset, 1000000);
  q.expand.entries.offset = first.edges.entries.nextOffset;
  const last = await createGraph(schema(async () => [another])).query(q, context);
  assert.equal(last.edges.entries.nextOffset, null);
  await assert.rejects(graph.query(q, context), error('BUDGET'));
  q.expand.entries.offset++;
  await assert.rejects(graph.query(q, context), error('INVALID_QUERY'));
});
