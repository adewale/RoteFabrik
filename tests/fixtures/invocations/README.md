# Combined sessions

Reference [GeistFabrik 03ead346](https://github.com/adewale/geist_fabrik/tree/03ead346c5220b65b1ccfcfc1a67aa1babadd2c8). These are fresh observations from the offline CLI. They are distinct from the older recorded session in mara-01. The three source vaults and their license notes live in the sibling density, kepano and mara-01 directories.

For each input we started with an empty managed directory, copied the original files, set all mtimes to noon UTC on 2024-01-31 and ran init. We invoked the full default registry with --date 2024-01-31, first with --no-filter, then with default filtering and selection. Neither invocation wrote a journal. Both used the bundled all-MiniLM-L6-v2 model, the default configuration and TZ=UTC. The capture environment used Linux x86-64, seed 20240131 and hash seed zero.

The ids file lists enabled IDs in the order written by init. Each JSON array retains the exact geist heading, body text, ordered note references and suggestion order from the console, omitting banners and totals. The inputs, expected values and comparison code are separate. No reference executable is needed for replay. The unfiltered counts are 21, 20 and 25. Each filtered session contains five suggestions.

Run tools/check-compat with RF_MODEL set after tools/build. The check also repeats each filtered session against the warm cache, compares summary counts and verifies all source files. Both engines now use full note paths to order same-day citations before converting them to display titles. The two .order files document the older ca5ffd26 captures only. [Staging](../../../tools/stage-sample) copies the source tree and verifies file contents without manipulating directory enumeration. No output is reordered by the comparison.
