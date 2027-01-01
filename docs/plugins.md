# RF/1 compiled plugin protocol

Each invocation starts one trusted, standalone Blood executable. The host calls `rotefabrik.plugin.invoke(program, plugin_id, attempt, payload, timeout_ns)` with an explicit executable path and positive deadline budget. It uses pipes directly, without a shell. A plugin inherits the host's working directory, environment and account permissions. Only install trusted programs. This interface does not provide sandboxing.

## Exchange

1. The host sends ASCII `RF/1 HELLO <id>\n`. IDs contain 1–64 lowercase ASCII letters, digits or underscores.
2. The plugin compares the greeting to its compiled identity and replies `RF/1 READY <id>\n`. The host checks the entire reply before sending vault data. Reject any other version or identity. No downgrade or fallback.
3. The host sends one frame, then closes stdin. The plugin reads through EOF, validates the frame and decodes the plugin-specific request. It replies with one frame on stdout for the same attempt, then exits zero. No logging on stdout.
4. The host reads through EOF, checks the response and accepts it only on a clean exit. A bad handshake, duplicate frame, stale ID, invalid encoding or malformed length is an error. An I/O timeout fails the invocation. The host aborts the child on exchange errors. Child stderr is discarded. No status writes or retries happen inside the transport.

A frame is a nonzero unsigned 64-bit attempt ID followed by an unsigned 32-bit **byte** count and exactly that many UTF-8 bytes. Integers use big-endian order. The payload limit is 4 MiB per direction. This is a wire limit, not a memory quota. The transport checks lengths before interpreting payloads. Callers validate the payload schema and result quotas. Never reuse an attempt ID for a different attempt.

## Compiled example

See [plugin_graph.blood](../plugin_graph.blood) for a complete implementation. The host sends `{"outgoing":[4,2,4],"backlinks":[3,2,1,3]}` under ID `graph_1` and expects `[4,2,3,1]`. Run `tools/check-plugins` for the round trip and negative controls.

For a graph geist use a fresh versioned ID, such as `link_density_analyser_1`. Call `rotefabrik.plugin.receive("link_density_analyser_1")?`, decode `request.payload` with `std.json.decode<T>`, compute candidates, and call `rotefabrik.plugin.reply(request.attempt, std.json.encode(candidates))?`. Include only the required note projection. Keep ordering, thresholds, sampling and any snapshot identification explicit in its schema. Refuse oversized snapshots instead of silently truncating them.

RF-130 adds persistent outcome arbitration, retry semantics and process traces. RF-150 exercises the first real graph geist. The current example only exercises ordered graph neighbours.
