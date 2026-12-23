# Query contract

The public entry point is `createGraph<Context>({sources, canRead, maxDepth?, maxWork?})`.
Its `query(input, context)` accepts JSON and returns a promise for a node or null. Keep the
schema and resolvers server-owned and stable. Only the selection comes from the user.
Authenticate, bound the body size, enforce rate limits and apply backend timeouts outside
this library. Avoid logging input, resolver errors or returned records.

## Identity

The first element of a composite key’s `loc` is its immediate parent. An entry with local ID
zero belongs to statement 2026-11 in account acct-7. Its token is
`["entry",0,["statement","2026-11"],["account","acct-7"]]`. A numeric zero and the text
"0" are different here. Normalize at the transport boundary if an adapter treats them as
equivalent. Do not use both representations on one path. A primary key omits loc entirely.

Portable names use an ASCII letter followed by 0–63 letters, digits, dashes or underscores.
Prototype names are rejected. An ID is a nonempty string up to 256 Unicode scalar values or
a signed JavaScript safe integer. Up to five parent locations are allowed. The schema
registers one ordered parent path per item type. The same leaf type under multiple schemas
requires separate graph instances in this preview.

## Readers

- Set `parents` to an ordered list of types, nearest first. Declare scalar `fields`, an
  optional subset `filters` and named `edges`. A declared field must be present if requested.
  Return null explicitly for a known empty value. Project nested data in your reader first.
- A children link names a direct child type. A parent link names the immediate parent.
  A ref link names the target and the property inside `refs`. See the example for all three.
- `getMany(keys, context)` can return distinct authorized rows in any order. The engine
  deduplicates requested keys per edge. Omit missing or invisible rows. A denied or missing
  root returns null. An unavailable reference yields an empty edge.
- `children(parents, page, context)` must apply authorization and equality filters before
  paging. Sort deterministically with a unique tie-breaker within each parent. Return at
  most page.limit rows per parent. It already includes one extra row. In SQL, partition
  row_number by the complete parent key, then select ranks in (offset, offset + limit].
  Paginating the entire batch as one list drops rows for later parents.
- The engine checks each returned key, direct ownership, allowed values, selected fields
  and filter matches. It rejects unauthorized children, duplicate or unrequested rows and
  partial Fjell pages that hide more records. Readers remain responsible for completeness.
- `fromOperations` bridges a scoped Fjell client, library or cache. It performs one get per
  distinct requested key and one all per distinct parent. A native batch reader can combine
  these calls. Use the same request transaction for a consistent snapshot. Concurrent writes
  between offset pages may skip or repeat rows. No snapshot isolation is implied.

## Query and resource limits

Select an array of unique field names at every level. An empty array asks for identity
and edges only. A child list accepts `limit` (1–50, default 10), `offset` (0–1,000,000)
and equality `where` over declared filter fields (nonempty short strings, safe integers,
boolean or null). Match all conditions. Reference and parent edges are singular and do
not accept paging. The response uses {nodes, nextOffset} for every edge.

The root costs one. Each child edge costs parent width × (limit + 1). Each single edge costs
parent width. Only visible page slots feed the next width. The compiler counts the worst
case before data access, including cycles, with depth 5 and work 500 by default. Server
configuration can set depth 0–10 and work 1–10,000. Bounds cover logical rows, not payload
bytes, query cost in storage, reader implementation bugs or time.

GraphError codes are INVALID_QUERY, BUDGET and BAD_READER. Report the first two as generic
client errors. Treat BAD_READER as a server contract violation. Other reader exceptions
propagate and need a safe application error boundary.

If the last permitted page would need a continuation past offset 1,000,000, the query
fails with BUDGET. Narrow the filter or use an application-specific cursor. A final page
with no further rows can still be read at the boundary.
