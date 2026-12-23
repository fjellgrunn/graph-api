// Synthetic, pre-authorized input only. Real readers enforce visibility before paging.
import { createGraph, identity, parent } from '../dist/index.js';

export function accountGraph(items, trace = () => {}) {
  const index = new Map(items.map((item) => [identity(item.key), item]));
  function readers(type) {
    return {
      async getMany(keys) {
        trace({ read: type, keys: keys.length });
        return keys.map((k) => index.get(identity(k))).filter(Boolean);
      },
      async children(parents, { limit, offset, where }, context) {
        trace({ list: type, parents: parents.length, limit, offset });
        // The fixture is in ascending, stable primary-key order within each parent.
        return parents.flatMap((p) =>
          items
            .filter(
              (row) =>
                row.key.kt === type &&
                visible(row.key, context) &&
                identity(parent(row.key)) === identity(p) &&
                Object.entries(where).every(([field, value]) => row[field] === value),
            )
            .slice(offset, offset + limit),
        );
      },
    };
  }
  function visible(key, context) {
    // Merchants form a public directory. Only the current account can see its ledger.
    return key.kt === 'merchant'
      ? context.directory
      : (key.loc?.at(-1).lk ?? key.pk) === context.account;
  }
  return createGraph({
    canRead: visible,
    sources: {
      account: {
        parents: [],
        fields: ['label'],
        ...readers('account'),
        edges: { statements: { kind: 'children', target: 'statement' } },
      },
      statement: {
        parents: ['account'],
        fields: ['status'],
        ...readers('statement'),
        edges: {
          account: { kind: 'parent', target: 'account' },
          entries: { kind: 'children', target: 'entry' },
        },
      },
      entry: {
        parents: ['statement', 'account'],
        fields: ['amountMinor', 'currency', 'category'],
        filters: ['category'],
        ...readers('entry'),
        edges: {
          statement: { kind: 'parent', target: 'statement' },
          merchant: { kind: 'ref', target: 'merchant', ref: 'merchant' },
        },
      },
      merchant: { parents: [], fields: ['name'], ...readers('merchant') },
    },
  });
}
