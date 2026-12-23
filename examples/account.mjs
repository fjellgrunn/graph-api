import { readFile } from 'node:fs/promises';
import { accountGraph } from './readers.mjs';
const items = JSON.parse(
  await readFile(process.argv[2] ?? new URL('../fixtures/items.json', import.meta.url), 'utf8'),
);
const query = JSON.parse(
  await readFile(new URL('../fixtures/query.json', import.meta.url), 'utf8'),
);
const graph = accountGraph(items);
const result = await graph.query(query, { account: 'acct-7', directory: true });
console.log(JSON.stringify(result, null, 2));
