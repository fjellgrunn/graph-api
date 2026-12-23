# Playbooks for agents and maintainers

## Add a relationship

1. Write two examples in which local IDs collide. Decide whether a move changes the key.
   Use a child if it does, a reference for an independently addressable entity.
2. Register the target parents, permitted scalar fields, link and scope. Start with no
   exposed fields. Explicitly decide if exposing the related key itself is safe.
3. Load authorized rows. For child lists, apply scope and filters before ordering and
   limiting. Include the supplied extra row per parent.
4. Test a missing target, a denied target, a wrong owner, a duplicate result, an
   unexpected field and a populated reference carrying stale data.
5. Run npm test. Reject the change if any unsupported query reaches the reader or if an
   expanded reference bypasses permissions. Inspect batch counts in the example.

## Diagnose a slow or incomplete query

1. Reproduce on fixtures/query.json with the trace callback in examples/readers.mjs.
   Record only type, page size and counts. Expect four calls for five distinct items.
2. Inspect parent partitioning, lookahead and stable ordering before increasing limits.
   If the adapter calls once per key, implement getMany with a scoped set query.
3. Re-run at a page boundary and with an empty result. Compare parsed JSON against
   fixtures/result.json. Preserve parent order and types. Do not increase maxWork to
   mask excessive fan-out.

## Cross-language smoke test

Build the library. Generate a synthetic five-item array with the Python ledger or Rust
account example, then run node examples/account.mjs path/to/items.json. Compare parsed
JSON with fixtures/result.json. Stop on a changed owner, ID type, order or missing edge.
This is a projection test. Also verify the full item snapshot before migrating data.
