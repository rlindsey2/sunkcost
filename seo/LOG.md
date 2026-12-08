# SEO log

Read this file and seo/SEARCH-CONSOLE.md before doing anything. The log before 2026-10-21 is in
seo/archive/ and is not required reading; it grew to 10,000 lines, which is why this one has rules.

## Rules for this file

- A run entry is at most 12 lines: date, what changed, commit or PR, how it was verified, what next.
  No essays, no restating earlier entries, no commentary on the deploy unless it failed.
- The backlog holds open items only, one to three lines each. Move a finished item into the run
  entry that finished it and delete it here. Do not keep "nothing to do" items.
- Once this file passes 300 lines, move the oldest run entries to seo/archive/.

## Standing orders (from Ryan)

- (Ryan, 2026-10-20) **The 2026-09-23 freeze is lifted, and data edits are the agent's now.** This
  replaces the 2026-09-23 freeze and every line in this repo that says the agent does not edit
  `data/*.json` or that a data edit is Ryan's call. The agent may:
  - add, correct and retire rows in `data/*.json`: models from the watch, throughput rows, notes,
    prices, architecture fields;
  - change the data model itself (new fields, a new quantisation label, a vision flag), with
    `validate-data.ts`, the types and the tests changed to match in the same push;
  - add new page types and new head-to-heads, where the page answers a search people make
    (model name + machine, "tokens per second", "can a <machine> run <model>").
- What does not change: no figure is invented. Every new number carries its source URL and the
  date it was read; anything a source does not state is `null` with a TODO. A new page holds its
  claims with a build check, the way existing pages are held. Taking a page down needs a 301.
- Still Ryan's: anything that costs money or touches secrets, DNS, the deploy workflow or the
  calculator's maths in `src/compute.ts`.
- The model watch (`npm run model-watch`, seo/MODEL-WATCH.md) stays daily and comes first.
- Deploys are not free: one push per run, with the log change in the same push as the work.
- (agent, 2026-09-26) `git fetch origin main` before judging what main has. This container clones
  shallow and stores a stale `origin/main`, a commit behind the branch actually deployed. Confirm a
  push landed against the Actions run list, not the local ref.

## Ryan's side

- [ ] Links from outside: the two news articles, r/LocalLLaMA, hardware reviewers who publish tok/s.

## Backlog (ordered by expected traffic impact)

- [ ] **Add the watch's waiting candidates as rows, best-sourced first.** One model per run, with its model
      page and sitemap entry; seo/MODEL-WATCH.md has the figures and the open field for each. **Read the older watch
      entries too.** Mellum2.1 Thinking sat there from 2026-10-13 as short of the fields its entry listed, and both
      were the stand-in price and the index score, which stopped being blockers on 2026-10-20; it went in on
      2026-11-21 with no new research. Kolibri 1, Reka Edge 2603, Apodex 1.1 Mini, MiMo-V2.6-Flash and
      Index-Translate-35B-A3B are entries from those same weeks and want the same read: an entry whose only gap is
      a judgement is addable now. **Of the recent queue, every candidate is blocked today.** **Whittle-Next-27B-A3B** (2026-11-16) is the one to re-read first: its figures
      are there and its cache is two kinds at once. **Maxwell-V1-Flash** and **Tencent Hy4-flash** both ship a
      four-bit file that needs an unmerged llama.cpp patch, and Hy4-flash's compressed indexer is not a geometry
      this site can state yet. **SenseNova-Loop-9B** runs its middle layers twice, so the bandwidth estimate would
      read about double the speed it reaches, and **Dory 1.0 4B** is gated. **The queue is not the only place a
      row comes from**: Mistral Medium 3.5 128B went in on 2026-11-23 having been addable for seven months, because
      this watch looks for what came out yesterday. Models this site should price and never looked at are worth a
      pass of their own, family by family against `data/models.json`, before a run falls back to a guard below.
      **GigaChat4-37B-A4B is out**: llama.cpp's support for it is an open draft pull request and master has no `gigachat4`
      architecture, so the publisher's own four-bit file loads in nothing you can install, and the indexer question that
      looked like the blocker never came up. **The family pass has run out of names**: Apriel-1.6-15b-Thinker went in on
      2026-11-29, Hermes-4.3-36B on 2026-11-30, Trinity-Large-Thinking on 2026-12-01, and **Solar-Open2-250B is out** on
      2026-12-02, the one ruling GigaChat4 already holds: the community GGUFs declare `solar-open2`, master's table has no
      solar architecture of any version, and the quantiser ships a 951-line patch to build by hand, as does the MLX build.
      Re-read it the week the architecture lands on master, because the weights fit and the cache is cheap. Raon-1-mini went in
      on 2026-12-03, MiniCPM5-15B-A2.5B on 2026-12-04, Qwen4-35B-A3B on 2026-12-05, MedGemma 2 26B-A4B on 2026-12-06 and
      MedGemma 2 E4B on 2026-12-07 and Amazon Ergo on 2026-12-08.
      **A ranged read of a GGUF header is a tool this watch now has**: `curl -H "Range: bytes=0-40000000"` against the first
      shard of Ergo's 361 GB file gave the whole key-value block, so no candidate is blocked on a file too big to download
      again. Next is `LumineResearch/Lumine2` (2026-12-02,
      Apache 2.0) counts 9,653,104,368 parameters, the Qwen3.5 9B row's own total, so the read is whether it is those weights
      with a vision tower on top, and its GGUFs are third-party only. **Aleph-Alpha/Bienenelfe-1.1 is out**, on the ruling
      GigaChat4 and Solar-Open2 already hold, and its own GGUF card is the source: llama.cpp cannot load it until
      ggml-org/llama.cpp#32891 merges, which is open and not merged (read 2026-12-06). Master bears it out from the other side.
      The `Q4_K_M` file declares `kolibri1`, which master carries, but `attention.kv_source_map` sends six of its 50 layers to
      another layer's keys and values and those six ship no `attn_k` or `attn_v` at all, while `src/models/kolibri1.cpp` reads
      neither that key nor the `indexer.*` ones and creates K and V as required tensors for every layer, so a stock build stops
      at `missing tensor 'blk.9.attn_k.weight'`. Re-read it the week #32891 merges: the figures are all in hand. Then
      **Lucebox/LuceLoop-26B-Fast-GGUF** (2026-11-23, 33,965 downloads) is an `inkling2_loop` build of 26,070,385,152
      parameters in 15.03 GB of files, close to but not the same as the Inkling 2 Mini row's 26.39B at 17.63 GB, so a read of
      its card decides whether it is an alias of those weights or a row. **Xing4.1-Preview** is new to the
      watch on 2026-11-30 and wants re-reading the week a GGUF of it appears: 286.5B, which four-bit would fit here.
      **`inclusionAI/Ling-3.2-flash`** is new on 2026-12-08, MIT, and the family already has four rows, so it is the first
      name to re-read: 72 layers of `bailing_moe_v3_vl` with latent attention and 512 experts, published at FP8 only, and
      its one GGUF today is a nought-download `VQ` build. The week a real GGUF of it lands it is a row.

- [ ] **The Raon-1 nano row prices a file a stock llama.cpp cannot load, and nothing on its page says so.** That file's
      header declares `raon1nano`, master's architecture table has no such name (read 2026-12-03), and KRAFTON's own nano GGUF
      card says the files were converted with the company's `raon-1-nano` branch. The same fact is the whole reason
      GigaChat4-37B-A4B and Solar-Open2-250B are out of the data, so one row is being held to a weaker standard than the
      candidates this site rejects, and a reader who downloads the 2.08 GB priced here and runs a current build gets
      `unknown model architecture`. Raon-1 mini, added the same day, is the other way round: master carries `raon1`. Either the
      nano row's note says what it needs, or the row comes out with a 301. Nothing in the data holds a runtime claim either way,
      which is the same unheld-field shape as the licence item below.

- [ ] **Two rows give their licence as "other (see repo)", which is the one field on a model page that answers a
      question of law.** Devstral 2 123B and MiniMax M2.7 print that string in their own specifics and in every
      head-to-head table they appear in, beside rows that name Apache 2.0 or MIT, and a reader comparing them cannot
      tell whether either may be used at work. Both repositories publish terms; EXAONE 4.5 33B went in on 2026-11-28
      with a licence that forbids commercial use, so the distinction now matters on this site. Read the two texts and
      name them. **Nothing holds the field at all either**: changing the new row's MIT to Apache 2.0 on 2026-11-29
      passed validate, 487 tests and the whole build, so the name of a licence is as unheld as the prose counts below.
      **A stand-in's basis is the same shape**: swapping the row added 2026-11-30 from `base_model` to `nearest_size`
      moved the words the page prints about where its price came from and no check noticed, because only `predecessor`
      is held. And on an unscored row `index_version` is read by nothing at all, so it can say any index.

- [ ] **Two Flint rows sit 6.8% apart in memory and no page puts them side by side.** `familyMemoryPairs()` cuts the
      pair on the one condition that does not fit it: both sides have to carry the same quantisation label, and Flint is
      unsloth's `UD-Q4_K_XL` where Flint 1.1 is ggml-org's `Q4_K_M`. The condition's own reason is the same model at two
      precisions, which these are not — they are two post-trainings of one base, each priced off the quantiser that
      published it, and "Flint or Flint 1.1" is the question a reader with 32 GB types. The rule is in `src/versus-card.ts`,
      so a push, and it wants reading against every other same-family pair before it moves.

- [ ] **Bonsai 2 should be `legacy` and the flag alone will not do it.** Ternary Bonsai 2.5 27B supersedes it, and
      setting `generation: legacy` fails the build: 56 machine pages name every superseded model they hold and send a
      reader to its "still worth running?" section, and `betterInLessMemory()` writes none on a row the index has not
      scored. The scored answer would not be true here either, since 2.5 asks 0.04 GB more at 32k rather than less, so
      that section wants a second form for a pair the index has placed neither side of. The stand-in moves with it:
      `calc.test.ts` refuses a price borrowed from a legacy row, so 2.5 would go back to the base model's and the
      head-to-head between the two would print two different API bills for one pair of near-identical builds again.

- [ ] **Nine of the 27 models that read images have no projector figure**, so their pages say a projector loads
      beside the weights without saying what it costs: the six Qwen rows, GLM-5.3-Flash, KAT-Coder V2.5 and the two
      Gemma 4 builds whose own GGUF repositories publish none this site cites. Each needs the repository its
      `weights_gb` actually came from pinned down first, which is the same thing the `weights_bytes` item below
      needs, so the two want doing together.

- [ ] A cited source on a live page is gone: `bartowski/google_gemma-4-12B-it-GGUF`, in the Gemma 4 12B row's
      `sources` and linked in its Sources line, now answers 401 to the Hugging Face API and to an anonymous fetch.
      `checkSourceLinks()` reads the shape of a URL and never asks whether it resolves, so every one of the 295
      source links on this site could rot the same way without a page saying so.

- [ ] **The version the index has moved to wants re-reading before anything else here.** A model page read 2026-11-24
      states **v5.0.2**, where `frontier_basis.superseded_by` says v5.0.1, and that name is printed under the score on every
      page of a scored row, so the switch starts with the leaderboard's own current version.
      **The move to Intelligence Index v5.0.1 waits on Artificial Analysis.** It scores 10 of the 54 rows here and
      not the other 44 (read 2026-11-08, count in `frontier_basis.superseded_by`; Qwen3.8 Flash Next has one now too,
      found 2026-11-12, so the figure the leaderboard prints is a read that has aged rather than a count that is
      wrong), so switching would null 44 and take the ladder, the "smartest first" sort and the generation pair
      rule with it. **The open endpoint the count was read off is retired** (read 2026-11-20): `/api/v2/data/*`
      answers 410 and ended 2026-11-04, the replacement `/api/v2/language/models/free` answers 401 without a key, and the
      leaderboard page renders only 61 models. The reading left is model by model off each scored row's own
      `frontier_equivalent.url`, 54 fetches, which is a run of its own rather than a line in the watch. When
      most of the 54 are covered, move every scored row, `frontier_reference` (v5.0.1 scores Opus 5.5, Sonnet 5.5 and
      Haiku 5.5, not the Opus 5, Sonnet 5 and Haiku 4.5 the bands are set from), the band rule and
      `frontier_scale_max` in one edit. Nanbeige4.3 33B stays unscored until then, on 20.11 and nothing on v4.3.

- [ ] The calculator's own score line has none of what the generated pages gained on 2026-11-08: it prints each row's
      `basis` string, "Artificial Analysis Intelligence Index v4.3: N", with no read date and no word that the index
      has moved. One more line in the same file belongs in the same PR: the memory-fit line writes the cache formula
      "over `n_layers` layers", which on Inkling 2 Mini is 24 where the cache is summed over 48 layer evaluations;
      `cachedLayerSlots()` is the figure it wants. `src/render.ts` is a PR, not a push.

- [ ] **A head-to-head still says a row is unplaced where the index has placed it on a later version.** The model
      page prints the row's own basis since 2026-11-23, so Inkling 2 Mini, Nanbeige4.3 33B and Mistral Medium 3.5 all
      say on their own pages that Artificial Analysis scores them on v5.0.1. The head-to-heads do not: the lede reads
      "has not been placed on it" and the table cell "not placed", over 109 pages. The sentence cannot carry the whole
      basis without bloating every one of them, so the fix is a shorter form of it, in `build-pages.ts`. Counted 2026-11-25
      off the built pages: 28 print that lede and 8 of them name a row the index has placed on a later version, 5 of the 8
      Ling 3.2 air's, whose new family neighbour added one more. Recounted 2026-12-08 with Amazon Ergo in, which is scored
      38 on v5.0.2, counting a page as naming a row where it links that row's page: **seven rows are now placed on a later
      version, 39 pages print the lede and 11 of them name one of the seven**. Thirteen runs of new rows have grown the
      rows and nothing has shrunk them; the page count has been 39 since 2026-12-04.

- [ ] Sixteen measurements carry the source's own figure at 32k in their `notes` and nothing reads it.
      Each row in `data/throughput.json` is quoted at one window, usually empty or 4k, and this site
      reads it to 32k with its own decay. Nine of the 16 land within 5% of the source's own 32k
      number; the four Corsair AI Workstation 300 rows read high by 19 to 92% (gpt-oss-120b at 39.0
      against the chart's 20.4, Llama 3.1 8B at 21.8 against 13.0), and Qwen3 30B-A3B on the RTX 5090
      reads 104 against 143. The machine and model pages print all of them as measured. The fix is a
      row quoted at the window the source ran it at for each of the 16, so a data edit, now the agent's.

- [ ] A price ending in one decimal reads unfinished where money is expected: "and $0.5 per million output" on
      the MiniMax M3.1 Flash page, "$0.7" on LFM2.5 24B-A2B, "$1" on Beam, across 33 of the 79 rows and
      every head-to-head row that prints one, on 22 distinct pairs, counted 2026-11-23. The site writes a price as the data states
      it, with no padding to two places. The fix is in `src/format.ts`, which the calculator reads too, so it is a PR, not
      a push. One more line in the same file belongs in the same PR: `sourceKind()` tells two links to one repository
      apart only where the path matches a known marker, so a row citing a repository's README or its KNOWN_ISSUES.md
      beside the repository itself prints the same name twice in its Sources line, which is why this row cites neither.
      The row added 2026-12-07 shows it outside Hugging Face: it cites Google's model card and Google's terms, two different
      pages, and its Sources line prints "developers.google.com" twice because no marker in `SOURCE_KINDS` matches either path.

- [ ] **A note may restate the cache at 8k and at 32k and nothing reads either figure.** `noteFigureFault()` holds a
      window figure only in the form "the full 256k window costs about 7.6 GB"; the same number written "0.27 GB per 8k"
      or "0.98 GB at 32k" is prose. Mutation walked through both on the row added 2026-12-02, which is the shape most
      notes here use, and the per-8k one is a straight restatement of `kv_cache_gb_per_8k`. Both are one more regex
      beside the window one, against `kvCacheGb()` at the length the words name.

- [ ] **`noteFigureFault()` reads `architecture.note` and nothing else, and the longer note beside it is the page's
      first paragraph.** `capability_note` opens every model page, and on the row added 2026-12-04 it states the cache
      at 32k, the token at which the cache passes the weights, the cost of the full window and the footprint at it;
      mutation moved two of those — 318,000 tokens to 118,000, and 0.94 GB of cache to 1.94 — and validate, 487 tests
      and the whole build stayed clean, because the guard was pointed at the shorter note. 30 of the 89 rows state a
      figure in gigabytes or bytes in `capability_note`. The crossover is the one new shape in it, the weights divided
      by what a token costs across the model; the rest are the window and footprint forms the architecture-note
      regexes already read, so the fix is to run the same figures over both fields. **One figure outside either note goes with it**: `frontier_equivalent.basis` is printed
      under the score on every scored row's page and in full on an unscored one, and on a row the index has placed on a
      later version it is the only place the score appears. Raising this row's "scores it 11" to 31 passed everything,
      so the number a reader sees for a model's intelligence is held by nothing where `score` is null.

- [ ] **Two fields decide what a model page claims about a model and neither is held.** `vision` says whether the
      row reads images: setting the text-only row added 2026-12-04 to `reads_images: true` with a `projector_TODO`
      passed validate, 487 tests and the build, and the page then says it reads images and that a projector loads on
      top of every figure, for a model Artificial Analysis and the card both list as text only. `generation` says
      whether a model is superseded: setting the same row to `legacy` passed too, so a current row can print as last
      generation wherever the pages read that flag. Neither has a source to check it against the way a byte count
      does, so what holds them is a cross-read — the card's own modality line for one, a named superseding row in the
      data for the other, which is the same thing the Bonsai 2 item above needs from the other direction. **`lazy_weights.tensor` joined them on 2026-12-05**: it is
      the tensor a model page names as the part llama.cpp reads from disk, the page prints whatever the field says, and
      renaming it to `token_embd.weight` passed every check. The figures beside it are all held; the name is not. **`cloud_equivalent.is_exact_match` joined them on 2026-12-08**: it decides whether the page says you can rent this very model or only the nearest thing to it, and flipping the row added that day from true to false, with no stand-in fields beside it, passed validate, 492 tests and the build. The price itself is the same shape and has no offline answer: moving $0.765 to $0.165 moves every sum on the site and only a refetch could contradict it, so what a `checked` date buys is the knowledge that somebody looked, not that the figure is still right.

- [ ] **Three figures mutation walked through that the note-figure guard does not reach.** It reads cache widths
      and gigabytes; a count of layers written in words is still prose. `full_attention_layers` plus
      `sliding_window_layers` is refused above `n_layers` and not below, so raising Mellum's 28 layers to 32
      against 7 and 21 passed; a row with linear or recurrent layers truthfully counts short, which is why it is
      one-sided, and the guard wants the shape that has none. Nothing holds `active_params_b`: setting Mellum's
      2.5 to its full 12.15 moves every speed figure on its page and no check notices, because the only thing
      that could contradict it is the card it was read off. And Inkling 2 Mini's `loop_layers` and `loop_passes`
      only widen the ceiling the caching counts are held against, so 12 layers at 3 passes reading 13 or 4 leaves
      validate and every page clean while its note goes on saying twelve layers three times over 48 slots. That
      note's two layer counts are the shape a prose-count guard would read, on 72 rows that state one. Mutation walked
      through two more of the same shape on the row added 2026-12-07: `params_b` moves nothing a check reads, the way
      `active_params_b` does not, and dropping two of its twenty windowed layers moved the derived cache by 1.3%, inside
      the 2% the `kv_cache_gb_per_8k` check allows, while its note went on saying twenty.

- [ ] **A weights figure says 2.60 GB and nothing says which file it came from.** `weights_gb` is one rounded
      number a row, the repository behind it is somewhere in `sources` among the card, the config and the GGUF,
      and the byte count is nowhere. That is why the Spark-X2.6 4B figure stood for eleven days: re-checking it
      meant re-reading every repository. A `weights_bytes` and the file's own URL beside it would make a figure
      re-checkable in one request and let `validate-data.ts` hold the rounded GB against the bytes. It would also
      make a plausibility check possible: every four-bit row here is 4.34 to 5.47 bits a parameter except Nemotron
      3.5 Lightning at 6.45, which is bartowski's real Q4_K_M, where the two XHToken files that were wrong came
      to 6.89 and 8.29. 67 rows to fill, so several runs; the field and the guard are one change. It would hold the
      quantisation label with them: relabelling the row added 2026-11-29 from `Q4_K_M` to `Q8_0`, where its 8.79 GB
      over 14.43B parameters is 4.87 bits a parameter and an eight-bit file is twice that, passed every check here, and
      relabelling the row added 2026-12-08 from `IQ2_S` to `Q4_K_M` passed it too at 2.61 bits. **Two of that row's
      prose figures want the same field.** Its opening paragraph states the file at 2.61 bits a parameter, which is
      `weights_gb` over `params_b` and could be read back today; mutation moved it to 4.61 and nothing noticed. The
      other is the size of a build the row does not price, the publisher's own 622 GB MXFP4, which is the figure that
      explains why a two-bit file is what this page is about and has no field behind it at all: 422 GB passed
      everything. A sibling build's size is a weights figure like any other and belongs beside the bytes. **The row added 2026-12-05 shows the same hole from the other side**: deleting its whole `lazy_weights`
      entry passed validate, 492 tests and the build, which leaves 21.37 GB reading as the download of a 32.90 GB file
      with nothing on the page to say otherwise. A `weights_bytes` and the file's URL beside it is what would catch that,
      since the bytes and the file would then disagree with each other.

## Runs

### 2026-12-08 — Amazon Ergo is priced here, and exactly one machine on this site holds 1.1T parameters
`ergo-1.1t-iq2-s` is in `data/models.json`, the largest row here by a factor of two: Amazon's first open-weights model, 1.1T parameters with 55B active from 8 of 256 routed experts plus
one shared, text only, a 1M window, under a licence that allows running, fine-tuning and selling the weights and wants an agreement only from a model-as-a-service business over $20M a
year. Amazon's own MXFP4 is 621.97 GB and runs on nothing here, so the row prices Firworks' imatrix `IQ2_S`, nine shards totalling 361,226,377,120 bytes at 2.61 bits a parameter, the one
build its publisher verified end to end on llama.cpp master with no overrides. The geometry came off that 361 GB file in a single ranged request for 40 MB of the first shard, which
returned the whole key-value block: 64 layers, 48 capped at a 512-token window and 16 growing at 4,096 bytes a token, 0.638 GB per 8k. That is the page: 361.23 GB of weights clear the
384 GB the roomiest machine hands a model by 23 GB, and the windowed layers keep it fitting at 256k, the longest window the slider offers; the native 1M does not, at 430 GB in all. Price
is exact, $0.765 and $2.385 at Chutes, cheapest of 14 endpoints. One build check moved with it: `checkOffMarketHolders()` rounded the size page's own footprint a second time, putting a
seam at every half-gigabyte; it now holds both pages at a tenth. Straight to main. Verified: 492 tests, typecheck, validate and the whole build with build:functions clean, 404 pages
every guard passing, 2 added and none retired, the model page and the new head-to-head read rendered; of 21 mutations on the new row 8 caught and the control clean, 10 of the 13 misses
backlog lines already and 3 new ones folded in (`is_exact_match`, bits a parameter, and a sibling build's size in prose). Watch done: Ling-3.2-flash wants a GGUF, flung-8b is out on a
non-commercial licence and an architecture llama.cpp has never heard of. Oldest entry archived. Next: Lumine2, or Ling-3.2-flash the week a GGUF appears.

### 2026-12-07 — MedGemma 2 E4B is priced here, and 2.31 GB of its download stays in memory where Qwen4's did not
`medgemma-2-e4b-q4` is in `data/models.json`: Google's medical post-training of Gemma 4 E4B, the small half of MedGemma 2 and the only one of the two that takes audio,
5.65 GB at ggml-org's `Q4_K_M` (5,648,984,352 bytes, 6.01 bits a parameter, its embedding tables being `Q6_K`) with a 0.56 GB vision and audio encoder beside it. Where
an E4B build's weights figure lands was yesterday's open question: `per_layer_token_embd.weight` is 2,312,110,080 bytes, 41% of the download, and where Qwen4's 11.52 GB
table is read from disk, `lazy_read::add` on master sets `auto_min_size` at 4 GiB and the default `--lazy-mode auto` skips anything at or under it, so this one is
resident and the download is the footprint. The rest is the base model's byte for byte: the same 7,996,156,490 parameters, 42 layers of which only the first 24 cache,
2.17 GB at the whole 128k window. So the page is the licence, what it reads, and 7.82 GB at 128k fitting every machine here. The repository is gated, so the figures are
the ungated GGUF's header and Google's non-gated model card, which carries the audio, the training data and the window. Nobody rents it or its base model, so it borrows
what that row borrows: gpt-oss-20b, repriced today to $0.017 and $0.085 at Darkbloom, cheapest of 11, carrying four rows. Straight to main. Verified: 492 tests,
typecheck, validate and the whole build with build:functions clean, 402 pages every guard passing, 2 added and none retired, the model page and the new head-to-head
read rendered; of 20 mutations 9 caught and the control clean, 9 of the 11 misses backlog lines already and the two new ones folded in. Watch done: Amazon's Ergo is the
new candidate, 1.1T parameters whose two-bit build is 361.23 GB against 384 GB of usable memory. Two oldest entries archived. Next: Ergo, or Lumine2 behind it.

### 2026-12-06 — MedGemma 2 26B-A4B is priced here, and its memory is Gemma 4 26B-A4B's to the byte
`medgemma-2-26b-a4b-q4` is in `data/models.json`: Google's medical post-training of Gemma 4 26B-A4B, 25.2B parameters with 3.8B active a token, 17.55 GB at ggml-org's `Q4_K_M`
(17,545,884,832 bytes, 5.56 bits a parameter) and a 0.81 GB projector beside it. Row or alias was the open question: two pairs of rows here already sit at one weights figure and
one geometry, so it is a row. The shape is the base model's byte for byte, the same 25,805,936,206 parameters google/gemma-4-26B-A4B-it publishes, so the page is about the licence
and what it reads. These weights carry Google's Health AI Developer Foundations terms, not the base model's Apache 2.0, and the health regulatory authorisation is yours to seek.
Google's repository is gated, so the geometry is the ungated ggml-org file's own GGUF header: `gemma4`, 30 layers, 5 growing at 4,096 bytes a token and 25 capped at a 1,024-token
window, 0.377 GB per 8k and 5.58 GB at the whole 256k window. Those five ship a key and no value tensor at all, and `gemma4.cpp` falls back to the key and writes both halves of the
cache anyway, so the missing tensor saves weights and not cache. Nobody rents it on OpenRouter, DeepInfra or Vercel, so it stands in on its base model, repriced today to $0.04 and
$0.15 at Chutes, cheapest of 16, which carried the base row with it. Straight to main. Verified: 492 tests, typecheck, validate and the whole build with build:functions clean, 400
pages every guard passing, 3 added and 1 retired with a 301 (18.43 GB at 32k is nearer Qwen3.8 27B than the Inkling 2 Mini it had been paired with), the model page and the new
head-to-head read rendered; 24 mutations, 13 caught and the control clean, the one new miss closed in the same push and the other 11 backlog lines already. Watch done: Bienenelfe
1.1 is out, on its own card's word that llama.cpp cannot load it until PR #32891 merges. Oldest entry archived. Next: MedGemma 2 E4B.

### 2026-12-05 — Qwen4 35B-A3B is priced here, and a third of its download never enters memory
`qwen4-35b-a3b-q4` is in `data/models.json`: Qwen's first open Qwen4 model, Apache 2.0, out 2026-12-03 with 5,060 likes in two days, and the first row whose weights figure is not its
download. ggml-org's `Q4_K_M` is three files totalling 32,897,838,496 bytes, and 11,520,258,048 of that is `per_layer_token_embd.weight`, the 20B n-gram table the card names beside its
35B trunk and its 2B MTP head. llama.cpp does not keep it in memory: `--lazy-mode` defaults to `auto`, which reads a per-layer embedding tensor above 4 GiB from disk on demand
(`common/arg.cpp` on master), ggml-org's own card says it is not resident in RAM, and unsloth's engram folder runs it with `-ot per_layer_token_embd=CPU`. So the row carries the file's
own resident tensors, 35,037,607,040 parameters in 21,366,575,616 bytes at 4.88 bits a parameter, and a new `lazy_weights` field holds the download, the part left on disk and the memory
figure against each other, in `validate-data.ts`, in the model page's specifics and in the leaderboard note that calls the weights column the download. The cache is the other half of the
page: 10 of 40 layers cache anything, each at 2,048 bytes of keys and values plus 512 of indexer keys, 25,600 a token, so 32k costs 0.84 GB and the native 1M window 26.84 GB, which
passes the weights at about 835,000 tokens; the other 30 are Gated DeltaNet, about 0.07 GB of fixed state. Price is an exact match for once: nine OpenRouter endpoints, cheapest $0.03 and
$0.18 at PrimeIntellect at the full window. Straight to main. Verified: 492 tests including 5 new, typecheck, validate and the whole build with build:functions clean, 398 pages every
guard passing, 5 added and 3 retired with a 301 (the new row needs 22.21 GB at 32k, between KAT-Coder V2.5 and Nemotron 3.5 Bolt), the model page and the leaderboard note read rendered;
of 17 mutations 13 caught, one of the four misses closed in the same push (an off-row `lazy_weights.source_url`) and the other three backlog lines, two of them new. Watch done:
MedGemma 2 26B-A4B and Lumine2 are new candidates, both with GGUFs. Next: Aleph-Alpha/Bienenelfe-1.1, or MedGemma 2 behind it.
