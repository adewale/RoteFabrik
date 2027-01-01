# Leap day

These five fictional notes exercise the age of open tasks, incoming links, a creation burst and a leap-day anniversary. The reference was an offline, fresh copy under GeistFabrik ca5ffd2. The recorded directory order was Dogwood, Pine, Beech, Cherry, Aspen. The database uses insertion order inside GROUP_CONCAT for burst notes while the other three geists read path-sorted notes. The check supplies the reference order explicitly. A copy on a different filesystem or with a different indexing history can change the burst listing.

```sh
gf init COPY
gf invoke COPY --date 2024-02-29 --no-filter --geists creation_burst,task_archaeology,temporal_drift,this_time_last_year --quiet
```

The six expected suggestions preserve headings, text and reference order. See the [licence](../GEISTFABRIK-LICENSE). This case contains no prior sessions or rewritten notes. The check covers first-session creation bursts. Rewrites, alternate metadata providers and tasks embedded in YAML need separate cases.
