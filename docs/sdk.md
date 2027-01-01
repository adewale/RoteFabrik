# Suggestion plugins

An RF/1 geist receives exactly one [framed request](plugins.md). The request body is a UTF-8 JSON encoding of the input type for that geist. The response is a UTF-8 JSON list of suggestions in display order. A successful abstention is an empty list.

```json
[{"geist_id":"example","text":"Return to [[Seed]]?","notes":["Seed"]}]
```

Use the [Blood type](../src/plugins/sdk.blood) and the ID from the handshake. Preserve wikilink aliases in the ordered evidence list. The host checks each reply before committing success. Each geist may return up to 100 suggestions. Each suggestion has a limit of 65,536 UTF-8 bytes of text and 100 references of at most 1,024 Unicode scalar values each. The outer 4 MiB frame limit still applies. These fields correspond to the required portion of the [reference contract](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/suggestion_limits.py). Optional title and evidence-key fields are outside this version.

The generic validator checks shape, identity and size. Each host must additionally enforce its own evidence boundary. The host supplies counts and link labels to the density plugin. Never grant a third-party executable access to a vault unless you already trust the executable. Process isolation enforces a deadline but imposes no filesystem or network restrictions.
