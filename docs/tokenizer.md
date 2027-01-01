# MiniLM WordPiece

RF-070 uses the [GeistFabrik tokenizer snapshot](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2). Keep the Git LFS data outside this checkout. The [model notice](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2/NOTICE) identifies the Apache 2.0 release and both digests.

From the project root, use a local copy of `tokenizer.json` and Blood 0.0.30.

```sh
tools/check-tokenizer /path/to/tokenizer.json
tools/check-tokenizer /path/to/tokenizer.json /path/to/synthetic-example.txt
```

The second command additionally prints one JSON array of token IDs per text file. Treat token IDs as sensitive text. The optional command reads up to 1 MiB per example. Nothing is downloaded.

## Interface

- `rotefabrik.wordpiece.load_tokenizer(path)?` verifies the pinned SHA-256 digest and reads the 30,522-entry vocabulary. The code implements the rules of this snapshot. It cannot interpret arbitrary tokenizer definitions.
- `tok.encode(text)` returns unpadded IDs. It recognizes the five literal special tokens before normalization, cleans control characters, splits punctuation and Chinese ideographs, removes nonspacing accents, lowercases and searches longest matching prefixes. A failed continuation discards any earlier pieces of the word. Words longer than 100 normalized Unicode scalars produce one unknown ID.
- The encoder's [session input limit](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2/sentence_bert_config.json) overrides the 128-token preset serialized in the tokenizer. Reserve one leading `[CLS]` and one trailing `[SEP]`, leaving up to 254 content IDs.
- `tok.batch(texts)` right-pads to the longest truncated example. Each row has `ids` and `mask`. The mask is 1 for real tokens, including literal `[PAD]`, and 0 for appended padding. A single sentence uses type ID 0 throughout.

## Evidence and limits

The ordinary tests use a tiny vocabulary and run without model files. They cover empty strings, Unicode, unknown words, exact special spellings, repeated tokens, 100/101-character words, 255/256/257 total tokens and attention masks. A deliberate substitution of padding for unknown IDs failed the generated property at seed 0. A fixed unknown-word example also detects it.

The optional smoke checks twelve fixed ID sequences recorded independently using [Hugging Face Tokenizers 0.3.0](https://www.npmjs.com/package/@huggingface/tokenizers/v/0.3.0), with the same tokenizer and config. A local differential comparison also matched all 21 Mara note bodies including frontmatter. The external implementation is not needed for tests. These observations do not establish agreement on every Unicode string.

The [BERT normalizer](https://github.com/huggingface/tokenizers/blob/main/tokenizers/tk-encode/src/normalizers/bert.rs) defines the ideograph ranges. Blood supplies Unicode decomposition, mark categories, simple lowercasing and whitespace. The two additional tables in `tokenizer_unicode.blood` transform General_Category P* and C* from [Unicode 15.1.0](https://www.unicode.org/Public/15.1.0/ucd/extracted/DerivedGeneralCategory.txt) into sorted disjoint half-open intervals, merging adjacent ranges. See the [Unicode license](tokenizer-unicode-license.txt). Newly assigned code points and unusual combinations of punctuation and decomposition may differ between Unicode releases.
