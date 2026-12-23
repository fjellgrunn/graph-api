import type { Item, PriKey, ComKey } from '@fjell/types';
import type { Library } from '@fjell/lib';
import type { CItemApi, PItemApi } from '@fjell/client-api';
import type { Cache } from '@fjell/cache';
import { createGraph, fromOperations, type Query } from '@fjell/graph-api';

type Entry = Item<'entry', 'statement', 'account'> & { amountMinor: number };
type Context = { account: string };
declare const cache: Cache<Entry, 'entry', 'statement', 'account'>;
declare const library: Library<Entry, 'entry', 'statement', 'account'>;
declare const client: CItemApi<Entry, 'entry', 'statement', 'account'>;
declare const accounts: PItemApi<Item<'account'>, 'account'>;
declare const primary: PriKey<'account'>;
declare const contained: ComKey<'entry', 'statement', 'account'>;
const first: Query = { root: primary, select: [] };
const second: Query = { root: contained, select: ['amountMinor'] };
const account = fromOperations<Context, 'account'>(['account'], () => accounts, [
  { field: 'id', direction: 'asc' },
]);
for (const ops of [library.operations, cache.operations, client]) {
  const entry = fromOperations<Context, 'entry', 'statement', 'account'>(
    ['entry', 'statement', 'account'],
    () => ops,
    [{ field: 'sequence', direction: 'asc' }],
  );
  const graph = createGraph<Context>({
    canRead: (key, user) => (key.loc?.at(-1)?.lk ?? key.pk) === user.account,
    sources: { entry: { ...entry, fields: ['amountMinor'] }, account: { ...account, fields: [] } },
  });
  void graph.query(first, { account: 'acct-7' });
  void graph.query(second, { account: 'acct-7' });
}
