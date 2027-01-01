# Two-day reference

A fresh [density](../density/README.md) vault was prepared with the same mtimes and UTC settings as the [combined session fixture](../invocations/README.md). The [GeistFabrik 03ead346](https://github.com/adewale/geist_fabrik/tree/03ead346c5220b65b1ccfcfc1a67aa1babadd2c8) CLI ran init, then invoke with --date 2024-01-31 --full --write and invoke with --date 2024-02-01 --full. The rows files contain each suggestion from the heading through the note references, omitting console banners and separators. The first invocation saved 21 prompts and the second returned 10. The direct RoteFabrik CLI comparison matched both files byte for byte.

The offline test starts with the same vault, exercises nearest and the count override, checks journal replay and repeats the two full comparisons. The extra preview calls must have no effect on novelty history. The second invocation excludes the earlier prompts.
