GeistFabrik ca5ffd2 loaded a fresh copy of [the January notes](../mara-01/input/) with the mtime of each note fixed to 2024-01-31 12:00 UTC. After init and the five-geist raw [network preview](../network/README.md), the following offline invocation returned eight suggestions.

```sh
gf invoke COPY --no-filter --date 2024-01-31 --geists bridge_hunter,creative_collision,method_scrambler,pattern_finder --quiet
```

The expected JSON preserves heading, text and ordered evidence. Tests supply the [independent reference embeddings](../embeddings/) to the four built-in geists. See [licence](../GEISTFABRIK-LICENSE).
