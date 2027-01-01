# Leap day

These five fictional notes exercise the age of open tasks, incoming links, a creation burst and a leap-day anniversary. A fresh, offline run of [GeistFabrik 03ead346](https://github.com/adewale/geist_fabrik/tree/03ead346c5220b65b1ccfcfc1a67aa1babadd2c8) produced the expected rows. Same-day notes follow vault-relative path order. [The nested check](../../../tools/check-nested) also creates a second vault in reverse order and checks both runs against one ordered answer.

```sh
gf init COPY
gf invoke COPY --date 2024-02-29 --no-filter --geists creation_burst,task_archaeology,temporal_drift,this_time_last_year --quiet
```

The six expected suggestions preserve headings, text and reference order. See the [licence](../GEISTFABRIK-LICENSE). This case contains no prior sessions or rewritten notes. The check covers first-session creation bursts. Rewrites, alternate metadata providers and tasks embedded in YAML need separate cases.

[Boundary results](boundary.json) come from `tools/check-burst-pair "$GF" "$RF"` on two fresh copies of each synthetic 404-note vault. The runner independently constructs the expected text, ordered citations and healthy empty result. It checks input bytes and mtimes. At 101 the true count stays visible, the first eight names are shown and exactly 100 citations are attached. At 102 the cohort exceeds a quarter of the vault and is excluded.
