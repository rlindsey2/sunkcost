# Model watch

Last checked: 2027-01-01

New open models come out faster than this site notices them. This file is the daily check for
that: what was searched, what turned up, and what each candidate still needs before it can be a
row in `data/models.json`. It is the agent's memory of the watch, the way `LOG.md` is its memory
of everything else.

Run `npm run model-watch` first. It prints today's date against the one above, every model the
site already prices with its size and quantisation, and the fields a new entry carries. Nothing
in it writes anything.

## The rule that does not bend here

**No figure is ever invented.** A candidate below carries the numbers a source states and the URL
that states them; everything else is marked as missing. Sunk Cost's whole claim is that its figures
come from somewhere, and a model added from a press release's rounding would cost more trust than a
late model costs traffic.

**Since 2026-10-20 the agent adds the rows itself** (Ryan, standing order in seo/LOG.md). A candidate
whose fields are citable goes into `data/models.json`, and a judgement this file used to leave to Ryan
(a new quantisation label, a vision model, a two-bit publisher build) is now the agent's to make and to
say on the page. A field no source states is `null` with a TODO, never a blocker on its own.

Sources are recorded as URLs whether or not they can be opened from here. Direct fetches were
refused by this environment's egress proxy on the runs before 2026-10-11 and every source from
those runs is **secondhand**; fetches worked on 2026-10-11, so an entry from that run says when a
figure was read off the repo itself rather than off a write-up of it. Try a fetch before assuming
it will fail.

## How to do the check

1. `npm run model-watch`. If the date it prints as last checked is today, the watch is done;
   spend the run on the backlog instead.
2. Search, roughly these, with the current month in mind:
   - `new open weights model release <month> <year>`
   - `open source LLM released this week`
   - `<family> new model` for the families the script lists — Qwen, Llama, Gemma, Mistral,
     DeepSeek, gpt-oss, GLM, Kimi and whatever else it prints
   - `quantisation release GGUF MLX <month> <year>`, because a familiar model at a new precision
     changes what fits in a machine and is worth as much here as a new model
   - the model pages on `artificialanalysis.ai` for anything newly scored
3. For each hit, ask the three questions that decide whether this site cares:
   - **Are the weights downloadable?** A hosted-only model is not this site's subject.
   - **Does it fit anything the site prices?** The roomiest machine here holds **384 GB usable**,
     and it is priced: the Mac Studio M3 Ultra, 512GB, at $9,499 as a discontinued launch price.
     The roomiest one Apple still sells is the Mac Studio M5 Ultra, 256GB, at 192 GB usable.
     Weights alone are not the test — the KV cache has to fit above them — but a model whose
     four-bit weights pass 384 GB runs on nothing here at any window. The largest this site
     already prices is GLM-5.3-Flash at 188.99 GB, which is the check on that number.
   - **Is it already here?** The script prints all 55, including the quantisation, so this is a
     look rather than a guess.
4. Write what you found under Candidates, with sources. Update the date at the top of this file
   every run that does the check, **including the runs that find nothing** — a check that found
   nothing is the useful half of a watch, and an undated file cannot tell the two apart.
5. Tell Ryan only when something matters: a model that beats what the site ranks first, or one
   that changes which machines can run something. Not every release.

## What a new model needs before it can be a row

From `data/models.json`, and the script prints this list from the data rather than from here:

| Field | Where it comes from |
| --- | --- |
| `weights_gb` | the actual file sizes on the model's Hugging Face repo, at the quantisation being entered |
| `kv_cache_gb_per_8k` | computed from `architecture`; `validate-data.ts` recomputes it and fails if the two disagree |
| `architecture` | `n_layers`, `n_kv_heads`, `head_dim` from the repo's `config.json`. Read `layer_types` or `sliding_window_pattern` for the split between the layers that grow and the ones a window caps, and read `num_global_key_value_heads` and `global_head_dim` before assuming the two share a geometry: where a config states them, the growing layers want `bytes_per_token_full` and the capped ones `bytes_per_token_sliding`, and leaving them out overstated Gemma 4 31B's cache twofold until 2026-10-20 |
| `params_b`, `active_params_b` | the model card; the two differ only on a mixture-of-experts model |
| `max_context_tokens` | the model card, with `max_context_note` for anything conditional |
| `license` | the repo |
| `cloud_equivalent` | the cheapest active endpoint that serves it, both prices, the URL and the date checked. Where nobody rents it, the closest hosted match, marked as a stand-in |
| `frontier_equivalent` | Artificial Analysis's index score, its URL, the date and the index version. Marked `estimated` where the index estimated it |
| `capabilities`, `capability_note` | a judgement, made once the figures are in, in the site's own words |

**A new model does not need a measured speed.** Most models here have no throughput row on any
machine — the script prints how many — and the site prints their speed as worked out from memory
bandwidth and says so. A measured row from a real benchmark is better, and `data/throughput.json` takes one with its source,
but its absence is not what blocks a model from being added.

## Candidates

### 2027-01-01 · Agent-Venus is the front of the queue, and GSQ-RCO settles NemoChonk Nano

**Nothing was added from the watch today**; the run went on a `weights_source` that can name a shard set
(seo/LOG.md). Searches for a new year's releases found nothing: it is 1 January and the most recent write-ups
are December's. The hub's own likes-this-week list carried three names new to this watch, and one of them is
better sourced than anything the queue holds.

**[`inclusionAI/Agent-Venus-35BA3B`](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B)** (2026-12-22,
Apache 2.0, 445 likes, 11,356 downloads) is inclusionAI's agent and computer-use model on Qwen4-35B-A3B, which
this site already prices. Its `config.json`, read today, gives `Qwen4MoeForConditionalGeneration` with
`model_type` `qwen4_moe`, `language_model_only: false` and an image token, hidden size 2048, head_dim 256,
`full_attention_interval` 4, an indexer at 4 query heads and 1 key head of 128 on a 2,048-token budget, and
`heads_per_ngram` 8. So it is the priced row's geometry with a vision tower and a post-training on top.
- **It has bartowski's ladder and the traction to go with it.**
  [`bartowski/Agent-Venus-35BA3B-GGUF`](https://huggingface.co/bartowski/Agent-Venus-35BA3B-GGUF) (2026-12-24)
  is at **329,841 downloads** against 25 likes, with `Agent-Venus-35BA3B-Q4_K_M.gguf` at **36,129,599,648 bytes**
  and `mmproj-Agent-Venus-35BA3B-f16.gguf` at **899,283,648** beside it, both read today. A `125BA6B` sibling has
  one too, at 52,045 downloads.
- **The figure to read first is the n-gram table.** 36.13 GB over a 35B model is 8.26 bits a parameter, which is
  no four-bit file; the Qwen4-35B-A3B row here is 32.90 GB of download less an 11.52 GB
  `per_layer_token_embd.weight` that llama.cpp reads from disk, and this is the same shape one rung larger. So the
  read that makes it a row is the tensor records: the table's own bytes, the parameters outside it, and the cached
  layers. Everything else — licence, price basis, projector, architecture — follows the row it is built on.

**[`riverai-org/River-1-Base`](https://huggingface.co/riverai-org/River-1-Base)** (2026-12-31, licence "other",
364 likes, 15 downloads) is 254 safetensors shards under a `river_1` architecture with modelling code of its own
and an `engram.json` beside the config. It is **out** on the ruling `allenai/Olmo-Research-Preview-72B-A4B-Base`
already holds: base weights only, no instruction-tuned release, and an architecture no llama.cpp carries.

**[`pewdsiepie/Ajax-9B-GGUF`](https://huggingface.co/pewdsiepie/Ajax-9B-GGUF)** (2026-12-29, Apache 2.0, 228 likes,
574 downloads) publishes `ajax-base-Q4_K_M.gguf` and `ajax-base-Q8_0.gguf` on Qwen/Qwen3.5-9B, with
`ajax-adapter-f32.gguf`, an `mmproj-ajax-f16.gguf` and a `router/` of two LoRA adapters and their readouts. The
base file is the checkpoint the Cadence 9B row already prices; what the repository adds is the adapter and the
router, and whether a released llama.cpp runs the three as one model is the read to do before it is a row.

**The GSQ-RCO read the 2026-12-30 entry asked for is done, and the answer is no.**
[`ISTA-DASLab/NemoChonk-Nano-95B-A7B-Preview-GSQ-RCO-GGUF`](https://huggingface.co/ISTA-DASLab/NemoChonk-Nano-95B-A7B-Preview-GSQ-RCO-GGUF)
(1,403,637 downloads) publishes a per-tensor allocation table beside every rung, which is the first quantiser here
to state the precision split as a file rather than as prose. Read today, the `IQ3_S` table puts the routed experts
at IQ2_S, IQ2_XXS, IQ3_S and IQ3_XXS, and keeps the trunk above them at Q8_0: all 56 `ffn_latent_*` tensors, the
four dense layers' `ffn_up` and `ffn_down`, and 16 attention tensors, 80 in all, with 97 more at BF16 including
`token_embd.weight`. **Those two counts are 80 and 97 on every rung of the ladder**, from `IQ3_S` at 3.2492 bits a
parameter down to `IQ2_XXS` at 2.2470: the ladder moves the experts and never the trunk. So the mixed precision
that holds NemoChonk Nano 95B-A7B off this site is in this build too, and further in the lower the rung goes. GSQ-RCO
is not a way round the `src/fit.ts` line for it or for DeepSeek V4.1-Flash-1214, and the line need not be re-read
against that quantiser again.

**Agnes 3.1 Flash has moved a little and not enough.** [`Preyazz/Agnes-3.1-Flash-GGUF`](https://huggingface.co/Preyazz/Agnes-3.1-Flash-GGUF)
is at 13 likes and 140 downloads today against 5 and nought yesterday, on a repository now carrying the full
`IQ2_XXS` to `Q8_0` ladder. MiniCPM-o 5.5 went in at 112 likes and 32,101 downloads; this is two orders of
magnitude short of that, so yesterday's entry stands and the figures in it keep.

### 2026-12-31 · Agnes 3.1 Flash is a `qwen4exp` file, and the patch beside it is a converter's

**Nothing was added from the watch today**; the run went on Qwen3.8 Flash Next, whose weights are pinned to a
published file now and whose n-gram table is priced as what it is (seo/LOG.md). The searches and the hub's
likes-this-week list turned up one name new to this watch, and it is the front of the queue.

**[`Agnes-AI/Agnes-3.1-Flash`](https://huggingface.co/Agnes-AI/Agnes-3.1-Flash)** (2026-12-31, Apache 2.0, 141
likes) went up this morning beside `Agnes-3.1-Pro`, as 37 safetensors shards of 127,244,626,680 bytes under an
`agnes_moe` architecture with modelling code of its own. `config.json`, read today: 48 layers, 36 of them
`agnes_delta_attention` and 12 `agnes_global_attention`, hidden size 2048, head_dim 256, 2 KV heads, 256 experts
at 8 a token, an indexer at 4 query heads and 1 key head of 128 with a 2,048-token budget, a 10M-entry n-gram
embedding, one MTP layer, and `max_position_embeddings` 1048576. The family's 3.0 generation has sat in this
file unpriced since 2026-09-19 (below).

- **The architecture question is settled and it is not the one it looked like.** `agnes` appears nowhere in
  llama.cpp master's `src/llama-arch.cpp` (read today), and the one GGUF repository with files for it,
  [`Preyazz/Agnes-3.1-Flash-GGUF`](https://huggingface.co/Preyazz/Agnes-3.1-Flash-GGUF), ships a
  `llama-cpp-agnes-3.1-flash.patch` beside the weights, which is the shape GigaChat4-37B-A4B and
  Solar-Open2-250B were ruled out on. **It is not that shape.** The patch is 3,037 bytes and its own card says
  what it does: it registers `AgnesMoeForConditionalGeneration` on `Qwen4ExpTextModel` in the *converter* and
  maps `agnes_delta_attention` to `linear_attention`, "no C++ runtime changes are required". A ranged read of the
  published `Q4_K_M` bears that out: `general.architecture` is **`qwen4exp`**, the architecture llama.cpp master
  carries and this site already prices twice, with `block_count` 49, `context_length` 1048576,
  `embedding_length` 2048, `expert_count` 256 at `expert_used_count` 8, `full_attention_interval` 4,
  `attention.indexer.key_length` 128 at `top_k` 2048, `nextn_predict_layers` 1 and
  `embedding_length_per_layer_input` 128. So a released build opens this file. **The lesson is the one Ling 3.2
  flash taught on 2026-12-25 from the other side**: a patch in a quantiser's repository is a claim about how the
  file was written, not about what opens it, and the header is what answers.
- **The figures are nearly all in hand.** The ladder is `IQ3_M` at 31,984,282,976 bytes, `IQ4_XS` at
  35,778,882,912, `Q4_K_M` at **38,742,420,832**, `Q6_K` at 57,427,946,848 and `Q8_0` at 67,233,033,344, each
  with `mmproj-Agnes-3.1-Flash-F16.gguf` at 899,283,328 bytes beside it. The card states the precision split
  tensor by tensor, and the 20B n-gram table is `Q4_0` on the three lower rungs, about 10.5 GiB of the download,
  which is the `per_layer_token_embd.weight` shape Qwen4 35B-A3B and Qwen3.8 Flash Next are both priced on.
- **What it waits on is traction.** The repository is hours old at 5 likes and nought downloads, and the other
  GGUF of it is at 3 and nought; `Agnes-3.1-Pro` has no four-bit build that fits here at all. Re-read it the week
  one of them moves, and count the parameters and the cached layers off the file's own tensor records then: at
  these sizes a 48 GB machine would hold it.

### 2026-12-30 · MiniCPM-o 5.5 is a row, and its pictures need a fork its words do not

**[`openbmb/MiniCPM-o-5_5`](https://huggingface.co/openbmb/MiniCPM-o-5_5) went into `data/models.json`** at the
publisher's own `Q4_K_M`, 21,166,323,776 bytes, the same count yesterday's read gave: the file is unchanged, and
the traction that entry asked for is here. [`openbmb/MiniCPM-o-5_5-gguf`](https://huggingface.co/openbmb/MiniCPM-o-5_5-gguf)
is at **112 likes and 32,101 downloads** today, a day after it sat at 47 and nought, and the base repository is at
676 likes. Three things the row settles that yesterday's read had not:

- **The active count is the card's.** Its own first line calls the model **35B-A3B**, and the four rows already here
  on the same Qwen3.5-35B-A3B geometry all carry 3.0, so this one does. The priced file's table counts 2,437,870,208
  parameters outside the embedding and output tensors and 2,946,118,272 with the output head, so a token reads about
  **1.98 GB** of the file against the **1.83** `weights_gb × active / params` gives it at 3B: the estimate runs about
  **7% fast**, which is inside what this site's own ±20-30% estimate band already carries and nowhere near the
  `src/fit.ts` line. Yesterday's 1.558 GB against 1.489 counted the output head out of both sides.
- **The words load on master and the pictures do not.** The weights declare `qwen35moe`, which
  `src/llama-arch.cpp` carries, so a released build opens them. The publisher's
  `vision/MiniCPM-o-5_5-vision-F16.gguf`, 1,106,898,496 bytes over 459 records, declares
  `clip.projector_type` **`minicpmo5`**; master's own table in `tools/mtmd/mtmd-impl.h` names that projector
  **`minicpmo5_5`** and `projector_type_from_string()` compares whole strings, so `tools/mtmd/mtmd-model.cpp`
  throws `unknown projector type: minicpmo5` on the file as published. Support for the model is on master; the
  file is not the one master would have written. The row says so on its own page.
- **The three `LCO-` files added today are the fork's.** `LCO-MiniCPM-o-5_5-Q4_K_M.gguf` holds the same 21.16 GB
  of quantised bytes in **653 records rather than 733**, with every layer's 256 experts packed into one
  `blk.N.moe_exps_packed.weight`, and carries `les.moe.pipeline LES1.0` and `les.moe.requires
  moe.expert_major_packed_v1`. No released llama.cpp knows that tensor name. This row prices the ordinary file.

**Three names on the hub's likes-this-week list were new to this watch and none is a row yet.**
[`vllm-sr/mobius-1-flash`](https://huggingface.co/vllm-sr/mobius-1-flash) (2026-12-28, Apache 2.0, 208 likes, 828
downloads) is a `qwen3_5` loop-transformer decision model that reads images, published as safetensors with no GGUF
of its own; re-read it the week one has traction.
[`inclusionAI/LLaDA3.0-Live`](https://huggingface.co/inclusionAI/LLaDA3.0-Live) (2026-12-28, Apache 2.0, 165 likes)
is a full-duplex speech-to-speech diffusion mixture of experts with custom modelling code and no GGUF, so there is
nothing here to price. And **`ISTA-DASLab` is publishing `GSQ-RCO` GGUF ladders** of NemoChonk Nano 95B-A7B
(1,108,093 downloads), DeepSeek V4.1-Flash-1214 and Muse Glimmer 1.5 — a quantiser this watch has not read, and the
first two of those are models the `src/fit.ts` line holds on the mixed precision of the builds read so far, so the
precision split in a GSQ-RCO file is worth reading before that line is quoted against them again.

The rest of the top forty is a row, a ruling in seo/LOG.md, or a derivative of one: `TelegramMessenger/TinyASR` is
speech recognition, `facebook/stem-fission` music separation, `sand-ai/MAGI-2` video and `apple/FLiTo` 3D, none of
them this site's subject.

### 2026-12-29 · MiniCPM-o 5.5 is read off its own file, and the `src/fit.ts` line does not hold it

**Nothing was added today**; the run went on the nine image-reading rows with no projector figure (seo/LOG.md).
The searches turned up nothing the queue does not already hold a ruling on, so the read went to the hub's own
likes-this-week list again. Three names on it were new to this watch and one of them is the front of the queue.

**[`openbmb/MiniCPM-o-5_5`](https://huggingface.co/openbmb/MiniCPM-o-5_5)** (2026-12-28, Apache 2.0, 189 likes)
is openbmb's full-duplex omni model, text, images, video and speech in and speech out, 16 safetensors shards
under a `minicpmo` architecture whose `config.json` gives `text_model_type` `qwen3_5_moe_text`, 40 layers at
hidden size 2048, 256 experts with 8 per token, `layer_types` three `linear_attention` to each `full_attention`,
and `max_position_embeddings` 262144.

- **The publisher ships the whole pipeline as GGUF**, at
  [`openbmb/MiniCPM-o-5_5-gguf`](https://huggingface.co/openbmb/MiniCPM-o-5_5-gguf) (created 2026-12-28, 47 likes,
  nought downloads today): `MiniCPM-o-5_5-Q4_K_M.gguf` at **21,166,323,776 bytes**, Q8_0 at 36.90 GB and a BF16
  pair at 69.38 GB, beside `vision/MiniCPM-o-5_5-vision-F16.gguf` at 1,106,898,496 bytes, an audio encoder at
  630,791,392, a TTS head at 837,197,888 with a 4,331,808-byte projector, and five token2wav files.
- **Geometry, off the Q4_K_M header by a ranged request for the first 20 MB, read today.**
  `general.architecture` **`qwen35moe`**, which llama.cpp master carries in `src/llama-arch.cpp`;
  `block_count` 40, `head_count` 16, `head_count_kv` 2, `key_length` and `value_length` 256,
  `embedding_length` 2048, `feed_forward_length` and `expert_feed_forward_length` 512, `expert_count` 256 at
  `expert_used_count` 8, `full_attention_interval` 4, `ssm.conv_kernel` 4, `ssm.state_size` 128,
  `ssm.group_count` 16, `ssm.inner_size` 4096, `context_length` 262144, vocabulary 248,168. So 10 of 40 layers
  cache 2,048 bytes a token, 20,480 across the model, **0.168 GB per 8k**, the same shape the Apodex 1.1 mini
  and Qwen3.5 35B-A3B rows already carry. Its 733 tensor records count **34,659,988,096 parameters in
  21,155,338,368 bytes**, 4.89 bits a parameter.
- **`src/fit.ts` can price it, which the eight models on Ryan's line in seo/LOG.md cannot be.** The routed experts are 4.84 bits a
  parameter and the trunk around them 5.31, not the Q8_0-over-two-bit split that holds eight models on Ryan's
  line: a token reads 1.558 GB of this file against the 1.489 the formula gives it, 4.6% apart, which is inside
  the 3.9% the Ling 3.2 flash row went in on and nowhere near the 38 to 66% that rules a file out.
- **What is left is a card read and a judgement, not a figure.** The active count above is the tensor table's own
  (the trunk plus 8 of 256 experts, 2.44B, embeddings aside) and the card's own specification has not been read;
  nobody rents it, so the price would be a stand-in; and Artificial Analysis has no page for it yet. The
  judgement is the one Haru-122B went out on 2026-12-12: a speech-to-speech model whose GGUF is its language
  half alone is answering a question nobody typed. **This is that ruling from the other side** — the language
  half is a plain `qwen35moe` file, the vision projector sits beside it, and the MiniCPM-V line it comes from is
  exactly the "can my Mac run this" question — so the row would be the model a reader runs for text and
  pictures, with the speech files named as what they cost. Re-read the GGUF repository for traction first: it is
  a day old at nought downloads.

**[`inclusionAI/Agent-Venus-35BA3B`](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B)** (2026-12-22,
Apache 2.0, 296 likes, 7,776 downloads) is a `qwen4_moe` finetune of
[`Qwen/Qwen4-35B-A3B`](https://huggingface.co/Qwen/Qwen4-35B-A3B), a row here, for computer use and GUI work,
published as 141 safetensors shards with no GGUF of its own. Nothing to read that the base row does not hold.

**[`Eas00000n/RepressedMouse`](https://huggingface.co/Eas00000n/RepressedMouse)** (2026-12-23, Apache 2.0, 314
likes, 260,562 downloads) is a persona finetune of Gemma 4 12B with its own `Q4_K_M` and an `mmproj`. A
character build of a row already here, so not a row.

Everything else in the top forty is a row, a ruling in seo/LOG.md, or a third-party build of one.

### 2026-12-28 · Kimi K3.1 Pro is read and out on size, which is why the family has no row

**Nothing was added today.** The searches turned up nothing the queue below does not already hold a ruling on,
so the read went to the hub's own likes-this-week list, the third place to look since 2026-12-23. Two names on
it were new to this watch.

**[`moonshotai/Kimi-K3.1-Pro`](https://huggingface.co/moonshotai/Kimi-K3.1-Pro)** (2026-11-02, licence `other`
named `kimi-k3.1-pro`, 2,746 likes and 175,893 downloads today) is Moonshot's current flagship, text and image
in, published as MXFP4 across 96 safetensors shards under a `kimi_k31` architecture and custom modelling code.
It is **out on size, and nothing else**. The one GGUF repository with traction,
[`DevQuasar/moonshotai.Kimi-K3.1-Pro-GGUF`](https://huggingface.co/DevQuasar/moonshotai.Kimi-K3.1-Pro-GGUF)
(10,239 downloads), publishes two rungs, read off the repository tree today: `Q2_K` at 1,009.32 GB over its
shards and `MXFP4_MOE` at 1,508.90 GB. The smaller is 2.6 times the 384 GB the roomiest machine here holds, so
no window and no quantiser on offer makes it fit. That answers a gap worth recording: Kimi is one of the
families the watch script names and this site prices no Kimi row, and the reason is the size of the only
generation currently published, not an architecture or a licence.

**[`Sauers/daughter-eim1`](https://huggingface.co/Sauers/daughter-eim1)** (2026-12-24, 283 likes and 3,500
downloads) is a character-level poetry model with its own `daughter.py`, a single `model.safetensors`, no
licence stated and no GGUF. Not this site's subject.

Everything else in the top forty is already a row, already ruled on in seo/LOG.md, or a third-party derivative
of one: the Dory 2.0, DeepSeek V4.1-Flash, Hy4.1-flash, GLM-5.4, Pack-of-Pups, Loyal Puli, Neutrino-2,
Cascade-3, INTELLECT-4 and Relic-Y2K repositories, and abliterated or distilled builds of Qwen4 35B-A3B,
Muse Glimmer 1.5 and Ternary Bonsai 2.5, all of which this site prices or has ruled out by name.

### 2026-12-27 · GLM-5.4 is read in full, and the loop is not what rules it out

**Nothing was added today.** `zai-org/GLM-5.4`, the biggest name this watch had not read, is out on the
`src/fit.ts` line on Ryan's side of seo/LOG.md, and the useful half of the read is that the loop it is built on
is not what rules it out.

**[`zai-org/GLM-5.4`](https://huggingface.co/zai-org/GLM-5.4)** (2026-12-01, licence `other` named `glm-5.4`,
1,028 likes and 14,124 downloads today) is Z.ai's first Loop Transformer flagship, text and image in. Its
`config.json` gives `GlmLoopForConditionalGeneration` and `model_type` `glm_loop`: **78 layers as 26 prelude, 28
looped and 24 coda, `loop_cycles` 2**, hidden size 6144, 256 experts with 8 per token and 1 shared, three leading
dense layers, latent attention at `kv_lora_rank` 512 with `qk_rope_head_dim` 64, a 32-head indexer at `index_topk`
2048, a 128-token window on the looped layers, a 1,048,576 window and a 154,880 vocabulary. Its safetensors index
counts 753,985,860,610 parameters over 282 shards. llama.cpp master registers it as `glm-loop` in
`src/llama-arch.cpp`, read today, and Xylolabs' card credits
[ggml-org/llama.cpp#35707](https://github.com/ggml-org/llama.cpp/pull/35707) for that support.

**The file read is [Xylolabs'](https://huggingface.co/Xylolabs/GLM-5.4-GGUF) `IQ3_S`**, the largest rung of its
ladder that fits the 384 GB the roomiest machine here hands a model: eight shards of **331,086,844,480 bytes**,
40,666 downloads, read today by ranged requests for the first 40 MB of every shard. Its **1,501 tensor records**,
which is `split.tensors.count`, hold **743,377,032,194 parameters in 331,077,316,616 bytes**, 3.56 bits a
parameter; the 10.6B the safetensors index counts above that are the vision tower and the one MTP layer, which
this build drops. The header's own `loop.start` 26, `loop.end` 54 and `loop.count` 2 match the config.

- **The parts and their precisions.** The 225 routed-expert tensors are 724,775,731,200 parameters at **3.44
  bits**, 311.43 GB, and 8 of 256 experts fire. Everything a token reads whole is above eight: attention
  12,872,230,656 parameters at **8.50 bits** over 13.68 GB, the shared expert 2,831,155,200 at 8.50, the three
  dense layers 797,921,280 at 11.99, the output head 951,588,864 at 8.50, the indexer 196,809,984 at 8.99. Only
  `token_embd.weight` is light, 951,582,720 parameters at Q4_K.
- **So a token reads 38.98 GB**: 25.40 GB of everything it reads whole, because the 28 looped layers read theirs
  twice, and 13.58 GB of experts. `weights_gb × active / params` gives 24.29 at the loop-inclusive active count of 54.54B, so the
  estimate runs **38% low on bytes and 60% fast on speed**.
- **The loop is not the fault.** Counting the loop out — 40.30B active, 28.85 GB a token — the formula gives
  17.95 against 28.85, the same 38% short. The ratio does not move, because a second pass scales the bytes and the
  active count together. What breaks it is the gap between a trunk at 8.50 bits and experts at 3.44, which is the
  2026-12-26 ruling again: the question is the quantiser's, not the model's.
- **No lighter rung closes it.** The ladder is IQ1_M 183.79 GB, IQ2_S 232.87, IQ2_M 268.45, IQ3_S 331.09 and
  Q4_K_M 427.59, the last of which fits nothing here. The lighter rungs take their bits off the experts and leave
  the part a token reads whole: shard one of `IQ1_M`, read today, puts its experts at **1.75 bits** and its
  attention at **6.64**, a wider gap than IQ3_S's, not a narrower one. Xylolabs' card reports KL divergence from
  BF16 across the ladder, 0.0203 at Q4_K_M to 0.2360 at IQ1_M, and replaced its IQ2_S and IQ1_M today.
- Xylolabs' card pins its own branch of llama.cpp at commit `67ce250e` to build, so `needs_patched_runtime` wants
  reading against a release before any row of this model, whatever master's architecture table says.

**Where the day's names came from.** Hugging Face's likes-this-week list again. The one name on it this file has
not seen is `Sauers/daughter-eim1` (2026-12-24, 241 likes), a character-level Chinese poetry model published as a
`pytorch` checkpoint with a `daughter.py` beside it and no architecture llama.cpp carries: out on kind, like
Strands Decider 2B. The web searches for December releases returned aggregator posts and newsletters naming what
the hub had already shown. `nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF` now exists at 122,439 downloads, which
settles half of that candidate's 2026-12-24 ruling, but not the half that matters: it loops 24 of its 52 layers,
so it waits on the same line as GLM-5.4.

### 2026-12-26 · Hy4.1-flash and Ling 3.3 flash both read far more a token than the formula allows

**Nothing was added today.** The two biggest open releases of the week were read in full off their own files and
both are out on the `src/fit.ts` line on Ryan's side of seo/LOG.md, for the same reason and with the same shape.
Both reads were ranged requests for the first 40 MB of every shard, the method the 2026-12-08 entry set up.

**`tencent/Hy4.1-flash`** ([repo](https://huggingface.co/tencent/Hy4.1-flash), 2026-12-22, licence
`tencent-hy-license`, 390 likes) is Tencent's flash multimodal release, 42 layers, 512 experts of which 16 fire,
text and image in. **The runtime blocker the backlog carried for Hy4-flash is gone**: `src/llama-arch.cpp` on
master registers `hy_v4_flash` (read today), the GGUF's own `general.architecture` is that word, and the
compressed indexer that looked like a second blocker never came into it — the header states it as
`attention.indexer.head_count` 16, `key_length` 128, `top_k` 2048 and master builds it. GGUFs went up from 2026-12-24
on, AngelSlim's own at 147,281 downloads and bartowski's at 2,468, both read today.

- **The file read is [bartowski's](https://huggingface.co/bartowski/Hy4.1-flash-GGUF) `Q4_K_M`, five shards of
  136,305,479,232 bytes.** Its 1,380 tensor records, which is `split.tensors.count`, hold **218,938,353,741
  parameters in 136,299,960,660 bytes**, 4.98 bits a parameter, the rest of the file being the five headers.
- **Three parts at three precisions.** One tensor, `per_layer_token_embd.weight`, is 63,360,615,936 of those
  parameters at Q5_0, 43.56 GB, and a token touches 64 rows of 96 values in it. The 123 routed-expert tensors are
  148,579,024,896 parameters at 4.58 bits, 85.09 GB, and 16 of 512 experts fire. The trunk is the remaining
  6,998,712,909 parameters at **8.75 bits**, 7.65 GB, and a token reads all of it.
- **So a token reads 7.65 GB of trunk and 2.66 GB of experts, 10.31 GB**, where `weights_gb × active / params`
  gives 7.25: the estimate runs **42% fast**. Treating the embedding table as `lazy_weights` the way the Qwen4
  35B-A3B row does does not rescue it — 92.74 GB resident over 155.58B parameters gives 6.94 GB, 49% fast.
- **[Xylolabs'](https://huggingface.co/Xylolabs/Hy4.1-flash-GGUF) `Q4_K_M` is worse, and it is the same fault**:
  133,447,774,356 bytes over the same 1,380 records, the table down at 4.50 bits and the trunk up at 9.15, so a
  token reads 10.81 GB against 7.10, **52% fast**.
- Geometry, for the day a row is possible: `block_count` 42, `embedding_length` 3072, `attention.head_count` 32 on
  12 layers and 64 on 30, `head_count_kv` 1, `key_length` 576, `kv_lora_rank` 512, `key_length_mla` and
  `value_length_mla` 256, `attention.sliding_window` 512 on the 30, `expert_count` 512, `expert_used_count` 16,
  `expert_feed_forward_length` 1536, `leading_dense_block_count` 1, `ple.layers` [1, 11, 21, 31],
  `embedding_length_per_layer_input` 96, `context_length` 1048576, `vocab_size` 120832, `general.file_type` 15.
  Xylolabs publishes the projector as `mmproj-Hy4.1-flash-BF16.gguf`, 1,044,397,760 bytes.

**`inclusionAI/Ling-3.3-flash`** ([repo](https://huggingface.co/inclusionAI/Ling-3.3-flash), 2026-12-24, MIT) is
the Ling 3.2 flash row's successor at the same 560B and 25B active, and the traction this item was waiting for
arrived: [Xylolabs](https://huggingface.co/Xylolabs/Ling-3.3-flash-GGUF) published a ladder on 2026-12-25, 5,138
downloads. Its `Q4_K_M` is eight shards of 336,897,971,552 bytes, whose 1,666 records hold **564,013,730,368
parameters in 336,891,373,824 bytes**, 4.78 bits a parameter. The split is the same shape: experts 547,608,330,240 parameters at **4.66 bits**, trunk 16,405,400,128
at **8.84**, 8 of 512 experts firing, so a token reads **23.11 GB against the formula's 14.91, 55% fast**. The
header is `bailingmoe3` again, with `context_length` 1048576 where Ling 3.2 flash's is 262144, nine MLA layers of
72 on `head_count_kv` 1, `key_length` 576, `kv_lora_rank` 512, `expert_group_count` 8 of which 4 are used, and an
`attention.indexer` block the 3.2 header does not carry. IQ3_M is 255.21 GB and Q3_K_M 277.67, both inside 384 GB.

**What these two settle is where the fault lies, and it is the trunk's bits rather than the experts'.** Vultr's
IQ3_M of Ling 3.2 flash put its trunk at 4.28 bits against 3.82 for the experts and the estimate landed within
3.9%, which is why that model is a row and its own Q4_K_M, at 8.48 against 5.21, is not. Every build read since
keeps the trunk at Q8_0 while taking the experts to four bits or below, and none of them can be priced here. So a
candidate is worth checking build by build rather than once: the question is not the model's but the quantiser's.

**`zai-org/GLM-5.4`** ([repo](https://huggingface.co/zai-org/GLM-5.4), 2026-12-01, licence `other`, 921 likes) is
the biggest name this watch has not read. Its `config.json` gives `GlmLoopForConditionalGeneration` and
`model_type` `glm_loop` with `quant_method` mxfp8, and its safetensors index counts **753,985,860,610 parameters**
over 282 shards. Master registers it as `glm-loop` in `src/llama-arch.cpp`. Z.ai publishes no GGUF; the builds are
third-party, [V3sr's](https://huggingface.co/V3sr/GLM-5.4-chonk-GGUF) at IQ1_S 181.49 GB, IQ2_XS 250.34 and IQ3_XS
330.67, all of which fit 384 GB, at 7,885 downloads. **Its header is the next read**, and because a loop is the
shape Ryan's `src/fit.ts` line was opened for, how many times a token crosses its layers is the first question
rather than the last.

**Two Loyal rows wait on Ryan, and not on a figure.**
[`LoyalAI/Loyal-Puli-1.5-30B`](https://huggingface.co/LoyalAI/Loyal-Puli-1.5-30B) (2026-12-24) and
[`Loyal-Puli-30B`](https://huggingface.co/LoyalAI/Loyal-Puli-30B) (2026-12-22) are ternary builds of Muse Glimmer
1.5 30B and Muse Glimmer 30B, both rows here, text only with the vision tower removed, 27.85B parameters at a 131k
window. Loyal publishes its own GGUF ladder for the 1.5: `Loyal-Puli-1.5-30B-Q4_K_M.gguf` at 16,935,315,872 bytes,
28,381 downloads, with a `TQ1_G` of 7,603,581,504 bytes that needs the patch shipped beside it, the shape the Loyal
6GB row already describes. Everything a row needs is a ranged read away. What stops a run adding them is the
licence: Loyal's modifications are under its No Anthropic License v1.0, whose section 11 bars Anthropic and its
subsidiaries from using, modifying or distributing the model and restricts integration with Anthropic products,
Claude and Claude Code named. Reading a public model card and stating a published file size is not using the
weights, and this site is Ryan's rather than Anthropic's, so there is a good case that nothing in the licence
reaches a page about the model. But the agent that would write it is Claude Code, which the licence names, and
that is a call for Ryan to make rather than for a run.

**`FermionResearch/Neutrino-2`** ([repo](https://huggingface.co/FermionResearch/Neutrino-2), 2026-12-23, licence
`fermion-community-license-1.1`, 507 likes) publishes `neutrino-2-mac.weights` and `neutrino-2-server.weights` in a
format of its own with a `WEIGHTS_MANIFEST.json`, no safetensors and no config beyond an architecture name. One
third-party GGUF exists at 2,482 downloads. Nothing to read until a build has traction.

**Where the day's names came from.** Hugging Face's own likes-this-week list, the third place to look that the
2026-12-23 entry found, gave every one of them; the web searches for December releases returned aggregator posts
and nothing the hub had not already shown.

### 2026-12-25 · Ling 3.2 flash is a row, and the architecture that blocked it was never the GGUF's

**`ling-3.2-flash-iq3-m` is in `data/models.json`.** [inclusionAI/Ling-3.2-flash](https://huggingface.co/inclusionAI/Ling-3.2-flash)
went up 2026-12-07, MIT, 317 likes, and is the successor to the Ling 3.1 flash row: 560B total and 25B active on the
card's own table, 63 Kimi Delta Attention layers and 9 gated MLA layers in a 7:1 pattern, 512 routed experts of which 8
fire, one shared, four leading dense layers, and text, image and video input.

**The blocker in the backlog was a misread and it had stood since 2026-12-09.** That line said `bailing_moe_v3_vl` is
not in master's architecture table, which is true and is not the question: `bailing_moe_v3_vl` is the Transformers
`model_type` in `config.json`. The GGUF's own `general.architecture` is **`bailingmoe3`**, which master has registered
in `src/llama-arch.cpp` and builds in `src/models/bailingmoe3.cpp` with the `kda.*` keys, and `tools/mtmd` carries the
projector's `ling3vl` type. A stock build opens the file. **The lesson is the ranged read itself**: a candidate ruled
out against master's table has to be ruled out against the header the quantiser wrote, not against the publisher's
`model_type`, because the converter picks the GGUF name and the two are often different words. Worth re-reading every
name this watch has parked on that reason.

**The file priced is `vultr/Ling-3.2-flash-GGUF`'s IQ3_M, not its Q4_K_M, and the reason is the quant mix again.**
Vultr publishes four builds with a KL divergence against bf16 for each: Q5_K_M 439.75 GB at 0.0188, Q4_K_M 374.10 GB at
0.0326, IQ3_M 270.02 GB at 0.1161, IQ3_S 267.37 GB at 0.1344. The README's own sizes match the shards to the byte
(Q4_K_M 374,096,086,432, IQ3_M 270,022,194,464, read today by ranged requests for the first 40 MB of each shard). The
recipe is per layer rather than per tensor kind — Vultr calls it hybrid quantisation from a measured importance score —
so the same tensor kind takes different types on different layers. **On Q4_K_M that puts the trunk at 8.48 bits a
parameter against 5.21 for the routed experts**, and a token reads 22.53 GB where `weights_gb × active / params` gives
16.70: **26% fast**, which is the DeepSeek V4.1-Flash shape at a third of the size. On IQ3_M the two sides are 4.28 and
3.82 bits, a token reads 12.54 GB against the formula's 12.05, and the estimate runs **3.9% fast** — inside the 9% the
2026-12-10 row was accepted at and nowhere near the 49% and up that rules a candidate out. So the four-bit file is the
one this site cannot price and the three-bit one is the row. It is also the build that leaves room to work in: 374.10
GB of weights fits 384 GB with the 2.72 GB cache at the full window and about 7 GB over, where 270.02 GB does not have
to be argued for.

**The cache is the Ling 3.1 flash geometry to the byte.** Header: `block_count` 72, `embedding_length` 4096,
`attention.head_count` 64, `head_count_kv` an array of 72 that is 1 on layers 7, 15, 23, 31, 39, 47, 55, 63 and 71 and 0
on the other 63, `attention.key_length` 576, `kv_lora_rank` 512, `rope.dimension_count` 64, `kda.head_dim` 128,
`ssm.conv_kernel` 4, `leading_dense_block_count` 4, `expert_count` 512, `expert_used_count` 8, `expert_shared_count` 1,
`context_length` 262144, `vocab_size` 157184. Nine latent layers at 1,152 bytes each is **10,368 bytes a token**, 0.085
GB per 8k, 2.72 GB at the full 256k. The 63 KDA layers carry `ssm_*` tensors and cache nothing. `max_context_tokens` is
262144: the card's 1M is YaRN at a factor of four over it, which is what inclusionAI's own SGLang command sets.

**`params_b` is the card's 560B.** The 1,603 tensor records count 563,946,483,520 and the base repository's safetensors
total 572,572,234,288, the difference being the 452M vision tower the GGUF leaves in `Ling-3.2-flash-mmproj-f16.gguf`
(909,250,560 bytes, 334 records, `clip` with a 27-layer 1,152-wide encoder) and the multi-token-prediction weights the
card says the checkpoint still carries with MTP off by default. That is the same note Ling 3.1 flash's row already
holds. Active is 24.25B read off the records against the card's 25B.

**Price and index.** OpenRouter has one active endpoint, DeepInfra at fp4 over the full 262,144-token window, $0.30 in
and $0.90 out, read today off `/api/v1/models/inclusionai/ling-3.2-flash/endpoints`. Artificial Analysis scores it
**30 on Intelligence Index v5.1.1**, read off its own page today, which is a later version again than the v5.1 the
2026-12-19 run read and worth carrying to the index item in `seo/LOG.md`. The card claims 33 on v5.0.2, which is
inclusionAI's own figure and is not used here.

**Two names resolved and one new one.** `jesdga/Mistral-5-Nano-Basalt`, which yesterday's entry wanted a pass of its
own, is a third-party build of **Mistral 5 Nano**, which is `mistralai/NemoChonk-Nano-95B-A7B-Preview` under its
product name: already read in full on 2026-12-18 and already out on Ryan's `src/fit.ts` line, so there is nothing new
behind it. `inclusionAI/Ling-3.3-flash` is new on 2026-12-24, MIT, 155 likes and no downloads yet, and is the next
model in this family; three GGUF repositories of it exist today and all three are at zero downloads, so it wants
re-reading the week one of them has traction. Nothing else turned up: Hugging Face's likes-this-week list holds the
same names as yesterday.

### 2026-12-24 · Edama Petit 0.1 is a row, and Pack-of-Pups is out on the same line as DeepSeek V4.1-Flash

**`edama-petit-0.1-31b-a3b-q4` is in `data/models.json`.**
[third-intelligence/edama-petit-0.1-31b-a3b](https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b) went up
2026-12-14, Apache 2.0, 191 likes, and is Third Intelligence's Japanese and English reasoning model, **trained from
scratch on the architecture NVIDIA's Nemotron 3 Nano uses**. It was second in the queue behind Pack-of-Pups and it is
the better-sourced of the two: the publisher ships its own GGUF repository,
[edama-petit-0.1-31b-a3b-gguf](https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b-gguf), at 27,084
downloads today, with Q4_0, NVFP4, Q4_K_M, Q5_K_M and Q8_0 in it.

**The file priced is the publisher's own `edama-petit-0.1-31b-a3b-Q4_K_M.gguf`, 24,200,616,384 bytes**, the
repository's own content-length. Read by a ranged request for the first 40 MB: its 401 tensor records count
**31,224,242,496 parameters** in 24,197,748,480 bytes under a 2,867,904-byte header, which totals to the file size to
the byte. The base repository's safetensors index states `total_size` 62,448,490,880, which is the same count at bf16
plus 5,888 bytes — the 2,944 mamba `A_log` and `D` values held in float32 — so the two files agree on the parameter
count exactly.

**Its four-bit file is not four bits, and this is the second row in four days to say so.** The model is 2,688 wide with
1,856-wide experts and neither divides by the 256-element block the K-quants need, so `llama-quantize` falls back to
the 32-block types: 110 tensors come out Q5_0 at 5.5 bits, 25 Q8_0 at 8.5, only 29 take a K-quant (the 4,096-wide
`attn_output` and `ssm_out`), and 237 F32 norms hold the rest. **24.20 GB at 6.20 bits a parameter from a build named
`Q4_K_M`.** Third Intelligence states the mechanism on the GGUF card in its own words, which is the first time a
publisher here has. Relic-Y2K 20B on 2026-12-21 was the same ruling read off the header; this one was read off the
header and then confirmed by the card. It also explains the backlog's one outlier: Nemotron 3.5 Lightning at 6.45 bits
is the same architecture at the same odd widths.

**The cache is almost free.** The header reads `general.architecture nemotron_h_moe`, `block_count` 52,
`embedding_length` 2688, `attention.head_count` 32, `head_count_kv` an array of 52 that is 2 on six layers and 0 on the
rest, `key_length` and `value_length` 128, `expert_count` 128, `expert_used_count` 6, `expert_shared_count` 1,
`context_length` 262144, `vocab_size` 65280. `config.json` agrees on all of them and its `layers_block_type` counts 23
Mamba-2, 23 MoE and 6 attention with the attention layers at 5, 12, 19, 26, 33 and 42, exactly where the GGUF's
`attn_k` tensors sit. 6 layers at 2 by 2 KV heads by 128 by 2 bytes is 6,144 bytes a token: **0.05 GB per 8k, 0.20 GB
at 32k, 0.40 GB at the full 64k**.

**`max_context_tokens` is 65536 and not the 262144 both files count.** The card says quality and stability were checked
only to about 64k and that longer contexts are not supported in this preview, which is a stronger statement than the
MedGemma rows' "validated at", so the ceiling here is the supported one with the config's figure in the note.

**The formula holds on this one.** `active_params_b` is 3,050,905,920, read off the same records: 6 of 128 routed
experts in each of the 23 MoE layers, the shared expert, the attention and Mamba-2 trunk and the output head. The
card's "about 3.2B" is that plus the whole 175,472,640-parameter token embedding, of which a decode step reads one row.
A token reads 2,317,901,568 bytes where `weights_gb × active / params` gives 2,364,559,000, so the bandwidth estimate
runs **2.0% fast** — the first candidate in a fortnight where that check passes.

Text only (the card says the model does not accept image or video input, `config.json` has no vision config, no vision
tensor in the file), so `vision` is null. A stock build opens it: `src/llama-arch.cpp` on master registers
`nemotron_h_moe` and `src/models/nemotron-h-moe.cpp` builds exactly the tensors this file carries, `ffn_up_exps` and
`ffn_down_exps` with no gate and `ffn_exp_probs_b` among them, and the GGUF card says the files were built and checked
with commit `a10292098171621ff1daae85e880f6db0c0aeea4`. Artificial Analysis lists no page for it (four slugs, all 404).
Nobody rents it: none of OpenRouter's 489 models today, and the repository is not deployed on Inference Providers.
Priced as Nemotron 3.5 Lightning, the nearest row here in size and shape, whose own price was re-read in the same run.

**`LoyalAI/Pack-of-Pups` is out, on `src/fit.ts` and on nothing else, and it was the front of the queue.** Read in full
today. The base repository ships no GGUF, so the file is `DogukanUrker/Pack-of-Pups-PTQ1_S-GGUF`'s
`pack-of-pups-PTQ1_S.gguf`, 17,131,740,704 bytes, 19,310 downloads, which also ships
`runtime/pack-of-pups-ptq1s-prism.patch` — the same prism family Loyal 6GB needed yesterday, so
`needs_patched_runtime` would have been a yes with a named refusal. Every other field is in hand. Its 882 tensor
records hold four types: a custom 146 at exactly **2.25 bits an element** over 32,212,254,720 ternary expert values in
9,059,696,640 bytes, a custom 143 at exactly **1.75 bits** over the 20,480,458,752 `per_layer_token_embd` entries of
the Engram table in 4,480,100,352 bytes, 326 Q8_0 tensors at 8.5 bits over 2,628,255,744 parameters, and 435 F32. The
four total to 17,120,705,024 bytes under an 11,035,680-byte header, the file size to the byte. `params_b` is the
35,037,607,040 outside the Engram table, which is the card's own 35B with Engram "on top of" it. Header:
`general.architecture qwen4exp`, `block_count` 40, `embedding_length` 2048, `head_count` 16, `head_count_kv` 2,
`key_length` and `value_length` 256, `expert_count` 256, `expert_used_count` 8, `full_attention_interval` 4 over 10
full-attention layers, `context_length` 1048576. **The blocker is the quant mix.** Active is 3,323,425,920 and a token
reads 3,323,679,232 bytes of the file, where `weights_gb × active / params` gives 1.63 GB on the whole file and 1.20 GB
on the 12.65 GB left once the Engram table is `lazy_weights`. That is **two to nearly three times the speed it
reaches**, because the ternary experts are 2.25 bits and the trunk around them is Q8_0 at 8.5 and no one
bits-a-parameter average stands for both. It is DeepSeek V4.1-Flash-1214's ruling exactly. Pack-of-Pups joins
Nanbeige4.3-3B, DeepSeek V4.1-Flash-1214, NemoChonk Nano 95B-A7B and NemoChonk Flash 422B-A24B on Ryan's line in
`seo/LOG.md`, and it is now the strongest case there: five models, four families, one line of arithmetic.

**`nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B` is out too, on the same line and a second one.** The queue named it on
2026-12-20 as the ungated successor to Dory 1.0, and NVIDIA's own GGUF repository is up at 26,381 downloads. It is a
**looped** model: 14 input layers, 24 recurrent layers run k times with k from 1 to 4 per request, 14 output layers, and
the card recommends two loops. So a token reads the recurrent trunk twice at the default and `validate-data.ts` refuses
an active count above the total, the Nanbeige4.3-3B ruling. Separately, llama.cpp support is the unmerged
ggml-org/llama.cpp#32766 and the card pins a build of `shan18/llama.cpp`, branch `nemotron-academia`, revision
`c7a2009584dce855eb7dece379010e89f1ceb521`. NVIDIA publishes only `NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf` at 8.24
GB in that repository, so the file to price would be a third-party quant in any case. Worth re-reading the week #32766
merges, but only after the loop line moves. Licence OpenMDW 1.1.

**Three new names on Hugging Face's likes-this-week list, none of them priceable.** `zai-org/GLM-5.4` (2026-12-01, 748
likes, licence other) is `glm_loop`, `GlmLoopForConditionalGeneration`, published at mxfp8 with no GGUF at all, and the
architecture name says it is a fourth looped model this month. `tencent/Hy4.1-flash` (2026-12-22, 253 likes) is
`hy_v4_flash` with no GGUF, the successor to the Hy4-flash already ruled out in the backlog. `FermionResearch/Neutrino-2`
(2026-12-23, 212 likes, Fermion Community Licence 1.1) declares `neutrino2`, is tagged `looped` and names
`thinkingmachines/Inkling-2-Mini` as its base, which is a row here; no GGUF yet, and whether it folds its loop into an
active fraction the way Inkling 2 Mini does is what a read of its card would decide. `jesdga/Mistral-5-Nano-Basalt`
(2026-12-17, 895,182 downloads) is a third-party build in a format this site has not met; the Mistral 5 Nano behind it
is a name this watch has not written down and is worth a pass of its own.

### 2026-12-23 · Loyal 6GB is a row: a 27B in 6.16 GB, and master refuses it over a sign mode

**`loyal-6gb-27b-tq1` is in `data/models.json`.** [LoyalAI/loyal-6gb](https://huggingface.co/LoyalAI/loyal-6gb) went up
2026-12-16, Apache 2.0, 873 likes and 386,094 downloads, and is **Qwen3.8-27B converted to ternary weights**: almost
every weight is stored as -1, 0 or +1, which puts the whole model, tokenizer and chat template in one 6.16 GB GGUF.
Loyal AI calls it a first checkpoint of a model still in training and built for local assistants. It was not on the
queue — it turned up on Hugging Face's own likes-this-week list beside `LoyalAI/Pack-of-Pups`, which was the front of
the queue and stays there.

**The file is the publisher's own `loyal-6gb.gguf`, 6,163,839,520 bytes**, the repository's content-length and the
card's own figure. Read by a ranged request for the first 15 MB: its 851 tensor records count **26,895,998,464
parameters** in 6,152,718,336 bytes under an 11,121,184-byte header, which totals to the file size to the byte. That
is **1.833 bits a parameter**, the lowest on this site — 24,326,963,200 parameters at TQ1_0 come to 5.13 GB,
`output.weight` at Q3_K over a 248,320-token vocabulary to 0.55 GB, `token_embd.weight` at Q2_K to 0.42 GB, and 96
F16 and 320 F32 tensors to the rest, each the card's own breakdown to the hundredth. `general.file_type` is 36,
which is `LLAMA_FTYPE_MOSTLY_TQ1_0` in `llama.h`.

**`block_count` is 65 and there is no `blk.64` in the file at all.** `nextn_predict_layers` is 1, so the declared
65th block is a prediction head, and unlike Matilda Quokka 1 and Sage-Evolve 35B this file ships none of it: the head
is absent rather than unloaded, so `params_b` is every tensor the file carries and nothing is left out.

**The cache is the base model's.** The header reads `general.architecture qwen35`, `embedding_length` 5120,
`feed_forward_length` 17408, `attention.head_count` 24, `head_count_kv` 4, `key_length` and `value_length` 256,
`full_attention_interval` 4, `context_length` 262144, and `attention.recurrent_layers` false on the 16 blocks at
every fourth one of the 64 the file carries. 16 layers at 2 by 4 KV heads by 256 by 2 bytes is 65,536 bytes a token,
the 0.537 GB per 8k the three other builds of this base already carry: 2.15 GB at 32k, 17.18 GB at the full 256k
window against 6.16 GB of weights, which the cache passes at about 94,000 tokens.

**Text only, and the parameter count proves it.** 26,895,998,464 is the two Ternary Bonsai rows' 27.36B less the
460,730,096 of Qwen3.8-27B's image tower, to the parameter. The repository publishes one GGUF and no projector, the
file holds no vision tensor, and its `pipeline_tag` is `text-generation`, so `vision` is null.

**`needs_patched_runtime` came out yes for a new reason, and the field had to grow to say it.** `qwen35` is in
`src/llama-arch.cpp` on master at line 46, read today, so the unknown-architecture ruling the other two rows carry
does not apply. What master refuses is the sign mode: `load_hparams_hadamard` in `src/llama-model.cpp` throws on any
`prism.hadamard.sign_mode` but `identity` or `explicit`, and this header declares `explicit-post`. Loyal AI ships
`runtime/llama-cpp-explicit-post.patch` against commit `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c`, 352 lines over
nine files, which widens that check and adds TQ1_0 CUDA kernels of its own. The lesson for the field: a released
build has more than one line to stop on, and the two rows already carrying the field asserted the common one by
template rather than by reading. `refusal` and `refuses_at` now say which, per row.

Nobody rents it (none of OpenRouter's 489 models today), so it is priced as Qwen3.8 27B, its base, on that row's
2026-10-29 figures. Artificial Analysis lists no page for it: `/models/loyal-6gb`, `/models/loyal-6gb-27b`,
`/models/loyal-ai-6gb` and `/models/loyal` all answered 404. `loyal.ai/6gb`, which the card links, answers 403 from
here, so every figure above is off the repository.

**Also seen today and not taken.** `LoyalAI/Pack-of-Pups` (2026-12-17, Apache 2.0, 287 likes, 2,756 downloads) is
still the front of the queue: a ternary `qwen4_moe` finetune of Qwen4-35B-A3B that ships no GGUF of its own, only
128 `.tern` lookup files, four `experts-*` and four `expert-steps-*` safetensors shards, a `pack.json` and an
`unpack.py`, so the file to price is one of the third-party GGUFs. Nothing else on Hugging Face's likes-this-week
list is new since yesterday's read: NemoChonk Nano and Flash, Muse Glimmer 1.5, DeepSeek V4.1-Flash-1214,
Qwen4-35B-A3B, Nemotron-Labs-Cascade-3, hydra-1-flash, Relic-Y2K and SmolSwarm are all either rows here already or
already ruled on in the backlog.

### 2026-12-22 · Matilda Quokka 1 is a row, and its 96 layers are two 27B models stacked

**`matilda-quokka-1-40b-q4` is in `data/models.json`.** [Maincode/Matilda-Quokka-1-40B](https://huggingface.co/Maincode/Matilda-Quokka-1-40B)
went up 2026-12-14 (454 likes), Apache 2.0, and is a **retrofit transformer**: the front layers of
[Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) and the rear layers of
[Qwen3.6-27B](https://huggingface.co/Qwen/Qwen3.6-27B), named in the repository's own NOTICE, stacked into one
96-layer model with a new float32 Relay layer after layer 43 that maps the front part's hidden state into what the
rear part expects, then trained as one model. Maincode puts the base at about 8,800 GPU-hours on MI355X. So this is
the `needs_patched_runtime` decision the backlog set up, and the answer is yes, on Raon-1 nano's shape.

**The file priced is the publisher's own `Matilda-Quokka-1-40B-Q4_K_M.gguf`, 24,596,712,928 bytes.** Read by a ranged
request for the first 40 MB, its 1,148 tensor records count **39,523,515,648 parameters** in 24,585,700,352 bytes under
an 11,012,576-byte header, which comes to the repository's own content-length to the byte. That is **4.98 bits a
parameter**, high for a Q4_K_M: the embedding and output tables are untied over a 248,320-token vocabulary, so 2.54B of
the parameters sit in them with `output.weight` at Q6_K, and the rest is a stock Q4_K_M recipe with 49 of 97 `ffn_down`
and 13 of 25 `attn_v` lifted to Q6_K. `relay.weight` and `relay.bias` are F32 in the file, as both cards say.

**The 97th block is a prediction head and `params_b` leaves it out.** `blk.96.*` is 15 tensors counting 424,699,392
parameters in 263,313,408 bytes, the 0.26 GB the GGUF card says the head adds to the Q4 and smaller files; llama.cpp
loads it only under `--spec-type draft-mtp` and otherwise logs 15 unused tensors. So `params_b` is the
**39,098,816,256** the table counts outside it, which is the card's own 39.1B, and `weights_gb` is the whole file, the
safe side by 0.26 GB — the Sage-Evolve 35B shape exactly. The base repository checks it from the other side:
`model.safetensors.index.json` totals 80,020,930,528 bytes, which is twice 39,984,245,744 parameters plus the
52,439,040 extra the F32 relay costs over BF16, and less the 460,730,096 of the image tower that is the GGUF's
39,523,515,648 **to the parameter**.

**Cache, vision and licence all clear; the runtime does not.** The header reads `general.architecture quokka`,
`block_count` 97, `embedding_length` 5120, `feed_forward_length` 17408, `attention.head_count` 24, `head_count_kv` 4,
`key_length` and `value_length` 256, `attention.recurrent_layers` true on 72 layers and false on the 24 at every fourth
plus the head, `full_attention_interval` 4, `relay_after_layer` 43, `ssm.conv_kernel` 4, `ssm.state_size` 128,
`ssm.group_count` 16, `ssm.inner_size` 6144, `context_length` 262144, vocab 248,320, and `config.json` agrees on every
one. So 24 of 96 layers cache at 4,096 bytes a token, 98,304 across the model, which is the 96 KiB a token the card
states: 3.22 GB at 32k and 25.77 GB at the full 256k window against 24.60 GB of weights, which the cache passes at about
250,000 tokens. The 72 Gated DeltaNet layers hold 224 MiB of recurrent state between them, the card's figure. The image
tower is Qwen3.8-27B's own encoder kept unchanged, 333 tensors under `model.image_tower`, published as
`Matilda-Quokka-1-40B-mmproj-F16.gguf` at 927,607,072 bytes over 334 records counting 460,730,096 parameters, a 27-block
1,152-wide tower at patch 16 with `clip.projector_type qwen3vl_merger`. Apache 2.0 in the header and both repositories.
**`quokka` is not in `src/llama-arch.cpp` on master**, read today, and the GGUF card says so itself: a stock build stops
at `unknown model architecture: 'quokka'`. Maincode ships `llama.cpp/0001-quokka-architecture.patch` against `b13085` in
the GGUF repository, vLLM and SGLang plugins, and prebuilt `llama-server` images, all from
[MaincodeHQ/matilda-quokka](https://github.com/MaincodeHQ/matilda-quokka). That is something a reader can install and
build, which is why this one is a row where GigaChat4 and Solar-Open2 were a no.

**Nobody rents it and Artificial Analysis does not list it**, so it is priced as Qwen3.8 27B, the model its front
layers, tokenizer and image tower come from: none of OpenRouter's 488 models today is this one, Maincode publishes no
price per token, and `/models/matilda-quokka-1`, `/models/matilda-quokka`, `/models/matilda-quokka-1-40b` and
`/models/quokka-1` all answered 404.

**Four new names, none addable today.** `LoyalAI/Pack-of-Pups` (2026-12-17, 233 likes, Apache 2.0) is a ternary
`qwen4_moe` finetune of Qwen4-35B-A3B that ships `.tern` lookup files rather than safetensors, with five third-party
GGUFs already; worth a read next, since the base is a row here.
`nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16` (2026-12-20, licence other) is the ungated successor to the Dory 1.0 the
queue lists as gated, `dory2` in Transformers, and NVIDIA's own GGUF repository went up today with no downloads yet.
`third-intelligence/edama-petit-0.1-31b-a3b` (2026-12-14, Apache 2.0) is a Japanese `nemotron_h` 31B-A3B with the
publisher's own GGUFs at 12,003 downloads. `allenai/Olmo-Research-Preview-72B-A4B-Base` (2026-12-15) is `olmo3moe`,
gated for manual approval, base only and licence other, so it is out on two counts.

**Searched:** the queries this file lists, Hugging Face's newest `text-generation` feed and its trending feed, four
GGUF-repository searches, both Matilda Quokka cards in full with `config.json`, `model.safetensors.index.json` and the
headers of the Q4_K_M and the projector, llama.cpp master's architecture table, OpenRouter's 488 models and the
Qwen3.8 27B endpoint list, and artificialanalysis.ai.

### 2026-12-21 · Relic-Y2K 20B is a row, and a model of an unusual width has no four-bit file

**`relic-y2k-20b-q4` is in `data/models.json`.** [GeneralReasoning/Relic-Y2K-20B-Chat](https://huggingface.co/GeneralReasoning/Relic-Y2K-20B-Chat)
went up 2026-12-17 (353 likes), Apache 2.0, and is a 20B dense model pre-trained from scratch on a trillion tokens of
text written before 1 January 2000. Its own card and [the release announcement](https://gr.inc/releases/relic) are the
sources for everything below that the files do not state.

**The file priced is [ngxson's](https://huggingface.co/ngxson/Relic-Y2K-20B-Chat-GGUF) `Relic-Y2K-20B-Chat-Q4_K_M.gguf`,
14,976,230,976 bytes, and it is not a four-bit file.** Read by a ranged request for the first 30 MB, its 553 tensor
records count **20,356,438,400 parameters** in 14,971,225,600 bytes under a 5,005,376-byte header, which comes to the
repository's stated size to the byte and to the base repository's own `safetensors.total` to the parameter. That is
**5.88 bits a parameter** from a file whose `general.file_type` is 15, Q4_K_M. The reason is the model's width:
llama.cpp's K-quants need a tensor's first dimension divisible by 256, Relic's `hidden_size` is 4,480 and its
`intermediate_size` 22,400, and `4480 % 256 = 128`. So the recipe comes out 251 Q5_0, 51 Q8_0, 50 Q4_K and 201 F32
norms — every weight tensor of row 4,480 or 22,400 on a 32-block legacy type, and only `blk.N.attn_output.weight` at
8,192 by 4,480 on a K-quant.

**An independent quantiser read it the same way and measured it.**
[ultimatechris/Relic-Y2K-20B-Chat-GGUF](https://huggingface.co/ultimatechris/Relic-Y2K-20B-Chat-GGUF) (2,037 downloads)
states the mechanism on its card, counts 301 of 553 tensors substituted in every file, and publishes a
`measurements.csv` against the BF16 weights on 32 chunks of WikiText-2: the priced file at 5.89 bits, perplexity 9.2705
against 9.2196, KL mean 0.006873, top-1 95.769%; its own imatrix Q4_K_M at the same size and tensor mix at 0.005671 and
96.133%; **IQ4_XS at 11,736,366,880 bytes and 4.61 bits** at 0.009351 and 95.091%, better as well as smaller than its
Q3_K_M at 12,425,964,320. So there is no useful two- or three-bit build of this model, and IQ4_XS is the one that fits
16 GB. bartowski published a full ladder on 2026-12-21 and its `Q4_K_M` is 15,564,007,360 bytes, **6.11 bits** over the
same 553 records, because it lifts half the attention query tensors to Q8_0; it is not what this row prices.

**Cache, runtime and licence all clear.** The header reads `general.architecture aion`, `block_count` 50,
`embedding_length` 4480, `feed_forward_length` 22400, `attention.head_count` 64, `head_count_kv` 8, `key_length` and
`value_length` 128, `attention.sliding_window` 1024, `sliding_window_pattern` true on 40 layers and false on the 10 at
every fifth, `rope.freq_base` 1000000 with `freq_base_swa` 10000, `context_length` 131072, vocab 131072, and
`config.json` agrees on every one. So 10 of 50 layers cache at 4,096 bytes a token, 40,960 across the model, 1.51 GB at
32k and 5.54 GB at the full 128k window against 14.98 GB of weights, which the cache never reaches: about 361,000 tokens,
past the ceiling. `src/llama-arch.cpp` registers `aion` at line 39, `src/models/aion.cpp` loads its hparams and rope
schedule, `src/models/models.h` declares `llama_model_aion` as a subclass of `llama_model_qwen3`, and
`conversion/__init__.py` maps `Y2kSwaForCausalLM` to `aion`, all four read today, so a stock build both runs and
converts it. Text only: no vision config and no projector anywhere. Licence Apache 2.0, in the header and the repository.

**Rented from the publisher, which is a first for this site.** General Reasoning sells these weights on its own GR API at
**$0.10 and $0.30 per million tokens**, stated on the release page and repeated on the card, and nobody else rents them:
none of OpenRouter's 487 models today is this one. Artificial Analysis lists no page for it, with
`/models/relic-y2k-20b-chat`, `/models/relic-y2k-20b` and `/models/relic-y2k` all answering 404.

**Nothing else new.** Of Hugging Face's newest `text-generation` feed and its `likes7d` feed, everything created since
2026-12-18 is already named in the LOG backlog or is a repack with no likes and no downloads.
`Maincode/Matilda-Quokka-1-40B` is the front of the queue now, and it is the `needs_patched_runtime` decision the backlog
describes rather than a read. **Searched:** the queries this file lists, both Hugging Face feeds, the six Relic GGUF and
MLX repositories and two of their headers, the base card and `config.json` in full, llama.cpp master's architecture
table, model source and conversion map, OpenRouter's 487 models, artificialanalysis.ai, and General Reasoning's own
release and platform pages.

### 2026-12-20 · SmolSwarm-9B is a row, and the thing it is for is four copies at once

**`smolswarm-9b-q4` is in `data/models.json`.** [HuggingFaceSwarms/SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B)
went up 2026-12-15 (250 likes), Apache 2.0, a full-parameter SFT of Qwen/Qwen3.5-9B. The publisher's own
[GGUF repository](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) is at 18,077 downloads and
bartowski has one too, so this is the first name off the queue with no runtime question left to settle.

**The file priced is the publisher's `SmolSwarm-9B-Q4_K_M.gguf`, 5,680,522,464 bytes, not bartowski's.** Read by a
ranged request for the first 30 MB, its 427 tensor records count **8,953,803,264 parameters** in 5,669,554,176 bytes
under a 10,968,273-byte header, which is **5.07 bits a parameter** — high for a Q4_K_M and explained by the untied
embedding and output pair at 1,017,118,720 parameters each, kept at Q4_K and Q6_K. Bartowski's `Q4_K_M` is
5,800,294,560 bytes over 379 records counting the same parameters, so the two agree on the model and differ on the
recipe; the publisher's is the smaller file, built with its own importance matrix on 421,641 tokens of swarm
transcripts and general text, and its card states the same 5.68 GB, 32 blocks and 427 tensors this read found.

**`params_b` is 9.41, and the checkpoint is the base model's trunk plus its vision tower and nothing else.** The
single `model.safetensors` holds 760 tensors counting 9,409,813,744 parameters, of which 456,010,480 are the 333
under `model.visual`. Qwen/Qwen3.5-9B counts 9,653,104,368 in the same place: the 243,290,624 missing here are the
15 `mtp.*` tensors, which the conversion dropped with `--no-mtp` and the checkpoint never carried. 760 less 333 is
427, which is the GGUF's record count to the tensor.

**Cache, runtime and vision all clear.** The header reads `general.architecture qwen35`, `block_count` 32,
`attention.head_count` 16, `head_count_kv` 4, `key_length` and `value_length` 256, `full_attention_interval` 4,
`ssm.conv_kernel` 4, `ssm.state_size` 128, `ssm.group_count` 16, `ssm.inner_size` 4096, `context_length` 262144,
vocab 248,320, and `config.json` agrees on every one. So 8 of 32 layers cache at 4,096 bytes a token, 32,768 across
the model, 1.07 GB at 32k and 8.59 GB at the full 256k window against 5.68 GB of weights, which the cache passes at
about 173,000 tokens. `src/llama-arch.cpp` on master registers `qwen35` and `tools/mtmd/mtmd-impl.h` maps
`qwen3vl_merger`, the type this repository's `mmproj-BF16.gguf` declares, both read today. The projector is
921,705,088 bytes over 334 records counting 456,010,480 parameters, a 27-block 768-pixel tower at patch 16 — the
same Qwen3.5 9B tower the Ornith 1.5 9B row prices at 921,704,672 bytes.

**Nobody rents it and Artificial Analysis does not list it**, so it is priced as Qwen3.5 9B, the model it was built
from: $0.0425 and $0.0625 at PrimeIntellect, cheapest of ten active endpoints on both prices, re-read today and
unchanged, the same figure Cadence 9B borrows. `/models/smolswarm-9b` answered 404.

**What makes it worth a page is the memory arithmetic, not the benchmark.** The recipe runs four agents on one
problem, and the card's own local command is `-np 4 -c 262144`: four slots over one 262,144-token cache, 65,536
tokens each. llama.cpp holds one copy of the weights for all of them, so a team of four costs 5.68 + 8.59 = 14.27 GB,
which is what one agent at the full window costs.

**Also seen today, and two of them are the queue now.** `GeneralReasoning/Relic-Y2K-20B-Chat` (2026-12-17, 294
likes, Apache 2.0) declares `aion` in [ngxson's GGUF](https://huggingface.co/ngxson/Relic-Y2K-20B-Chat-GGUF), which
master carries at line 39 of the architecture table, with a `Q4_K_M` of 14,976,230,976 bytes against a BF16 of
40,718,802,272: 20.36B parameters at 5.88 bits, which wants explaining when it is read in full. That is the front of
the queue. `Maincode/Matilda-Quokka-1-40B` (2026-12-14, 382 likes, Apache 2.0) publishes its own GGUFs at 12,976
downloads, `Q4_K_M` 24,333,398,592 bytes with an F16 projector, and ships
`llama.cpp/0001-quokka-architecture.patch` in the same repository because master has no `quokka`: that is the
`needs_patched_runtime` shape the Raon-1 nano row already uses, rather than the flat no GigaChat4 and Solar-Open2
got, so it is the one to decide next. `mistralai/NemoChonk-Flash-422B-A24B-Preview` (2026-12-16, 704 likes) is the
95B's bigger sibling and licence "other"; the Nano is already out on `src/fit.ts` for its MXFP4 experts in a BF16
trunk, so this one waits behind the same line. `naklecha/caramel-2`, `SteelmanLabs/Dexter-1-0.8B`,
`Cloudflare/clef-2` and `Sandflow/dust-research-v1-9b` publish no `config.json` the API reads, and `apple/FLiTo` and
`facebook/DeFormer` have no downloads and no text-generation config.

**Searched:** the queries this file lists, Hugging Face's newest `text-generation` feed and its most-liked feed over
seven days, four SmolSwarm GGUF repositories and two of their headers, the SmolSwarm model and GGUF cards in full,
llama.cpp master's architecture and projector tables, OpenRouter's 479 models and the Qwen3.5-9B endpoint list, and
artificialanalysis.ai.

### 2026-12-19 · Muse Glimmer 1.5 30B is a row, and the file to price is Meta's own quantisation-aware build

**`muse-glimmer-1.5-30b-qat-q4` is in `data/models.json`.** [meta-models/Muse-Glimmer-1.5-30B](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B)
went up 2026-12-10 (705 likes), Apache 2.0, and the GGUFs arrived 2026-12-18: the publisher's own
[INT4 build](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF) at 160,103 downloads, then unsloth,
ggml-org, bartowski and lmstudio-community within three hours of each other. The site already prices Muse Glimmer
30B, so this is the second row in the family and the first head-to-head between a release and its successor that
turns on the window rather than the weights.

**The file priced is `Muse-Glimmer-1.5-30B-INT4-Q4_K.gguf`, 15,686,273,440 bytes, and not the Q4_K_M the other
quantisers published.** Meta's card says it plainly: "INT4 quantization-aware-trained weights stored losslessly as
Q4_K". Read by a ranged request for the first 40 MB, the file's 731 tensor records count 27,854,794,240 parameters
in 15,673,149,440 bytes, every one of them Q4_K bar the F32 norms, which is **4.50 bits a parameter**. Bartowski's
post-hoc `Q4_K_M` of the same model is 17,306,348,160 bytes over the same 731 tensor names at 4.97 bits, ggml-org's
is 19,246,235,712, and unsloth's `UD-Q4_K_XL` at 15,686,273,120 is Meta's own file re-headered. So the publisher's
build is both the smaller download and the one whose training knew it would be quantised, which is why it is the row.

**The architecture is Muse Glimmer 30B's, unchanged, and the window is eight times longer.** Bartowski's two
`Q4_K_M` files, 1.0 and 1.5, are identical tensor for tensor and byte for byte — 731 records, 27,854,794,240
parameters, 17,293,209,856 bytes of tensors — and their headers differ in one key: `context_length` 1,048,576
against 131,072. 52 blocks, `attention.head_count_kv` 2, `key_length` and `value_length` 128,
`attention.sliding_window` 2048 on 39 layers with 13 full-attention layers at every fourth. So a cached token is
1,024 bytes a layer, 13,312 bytes across the model, 0.52 GB at 32k and 14.04 GB at the full 1M window, against
15.69 GB of weights the cache never reaches: the crossover is about 1,172,000 tokens, past the ceiling.

**Runtime and vision both clear on a stock build.** `src/llama-arch.cpp` on master registers `muse-glimmer` and
`src/models/muse-glimmer.cpp` builds it, and `tools/mtmd/mtmd-impl.h` maps `muse-glimmer-1.5`, the projector type
Meta's own `mmproj` declares where bartowski's and ggml-org's still declare `muse-glimmer`; all three read today.
The projector is 1,664,293,760 bytes over 810 records, a 50-block 896-pixel tower, against the 3.85 GB f16 of the
same tower that the 1.0 row prices. A `dflash` drafter of 1,883,980,192 bytes ships beside it for speculative
decoding and master registers that architecture too; no figure on the page assumes it is loaded.

**Rented, it is an exact match and it costs what 1.0 costs.** OpenRouter's `meta/muse-glimmer-1.5` carries two
active endpoints, DeepInfra at fp4 and Inworld at no stated precision, both at **$0.30 in and $1.20 out** with the
full 1M window, which is the same price the Muse Glimmer 30B row has carried since 2026-10-29. Artificial Analysis
scores it **31 on Intelligence Index v5.1** at xhigh effort, so it goes in unscored the way every row placed on a
later index does. **The index has moved again:** v5.1 is what artificialanalysis.ai names today, where
`frontier_basis.superseded_by` says v5.0.1 and three rows here say v5.0.2. That is one more reason the 54-row
re-read in the LOG backlog has to start with the leaderboard's own current version.

**Also new, and none of them a row today.** `nvidia/Nemotron-Labs-Cascade-3-30B-A3B` (2026-12-18, 217 likes) is
`nemotron_h` with 128 experts over 52 layers at a 1M window, which master carries as `nemotron_h_moe`, but its
licence is "other" and the only GGUF is a 171-download third-party build, so it waits on bartowski, unsloth or
ggml-org. `HuggingFaceSwarms/SmolSwarm-9B` (2026-12-15) is the best-placed name left: `qwen3_5` with a vision
config, 32 layers at 4 KV heads by 256, a 256k window, and real GGUFs from the publisher and from bartowski — that
is the next candidate to read in full. `perplexity-ai/hydra-1-flash` (2026-12-15) is `glm5-next`, which master
carries, with 288 experts and a vision config, and a 39,402-download GGUF from Xylolabs but nothing from the three
quantisers this site prefers. `PrimeIntellect/INTELLECT-4` (2026-12-18) is `deepseek_v4` with 256 experts and has
no GGUF at all. `LoyalAI/loyal-6gb` publishes no `config.json`.

**Searched:** the queries this file lists, Hugging Face's newest `text-generation` feed and its most-liked feed over
seven days, the eleven Muse Glimmer 1.5 GGUF repositories and four of their headers, llama.cpp master's
architecture and projector tables, OpenRouter's 479 models, and artificialanalysis.ai.

### 2026-12-18 · NemoChonk Nano has GGUFs now, and it is the third name waiting on one line of arithmetic

**The GGUF the 2026-12-17 entry was waiting for arrived, and there are two good ones.**
[ggml-org/NemoChonk-Nano-95B-A7B-Preview-GGUF](https://huggingface.co/ggml-org/NemoChonk-Nano-95B-A7B-Preview-GGUF)
went up 2026-12-18 and publishes **MXFP4 at 59,897,383,776 bytes**, IQ2_M at 37,037,981,248 and a BF16 projector of
3,375,478,720; [unsloth](https://huggingface.co/unsloth/NemoChonk-Nano-95B-A7B-Preview-GGUF) publishes **UD-Q4_K_XL in
two shards at 53,382,844,864 bytes**, a UD-Q8_K_XL, two projectors and the MTP block as a file of its own. Both are
day-two builds of [mistralai/NemoChonk-Nano-95B-A7B-Preview](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)
(2026-12-16, 1,374 likes), whose own `consolidated-*.safetensors` come to 63,290,582,542 bytes.

**The runtime question is settled and it is not the blocker.** `general.architecture` is `nemochonk`,
`src/llama-arch.cpp` on master registers it at line 169 and `src/models/nemochonk.cpp` exists, both read today, and
`llm_arch_is_hybrid()` lists it beside Qwen3-Next and Kimi Linear. The one thing it does not do is save state
(`llama_arch_supports_save()` returns false), which costs a reader nothing. Licence is
`mistral-5-ecosystem-open-weight-license`, a `LICENSE.md` of 3,010 bytes in the base repository, so it is the
licence-citing shape the LOG backlog wants, not a plain MIT.

**Every field is in hand, read off the MXFP4 file's own header by a ranged request for 40 MB.** 1,075 tensor records
count **98,492,739,727 parameters** in **59,878,130,236 bytes**, plus a 19,253,540-byte header, which comes to the
59,897,383,776 the repository states: 4.86 bits a parameter. `block_count` 41, `embedding_length` 3072,
`attention.head_count` 16, and `attention.head_count_kv` is a 41-long array that is **1 on nine layers and 0 on the
other 32**, so nine layers cache the conversation and 32 run linear attention (`ssm.conv_kernel` 4, `ssm.state_size`
128, `ssm.group_count` 24, `ssm.inner_size` 1536). `attention.key_length` and `value_length` are both 256, and the same
nine layers carry a DSA indexer at `head_count` 4, `key_length` 128 and `top_k` **2048**, which unlike Whittle-Next's
is a real budget below the window. `expert_count` 512 routing 10 with 1 shared, `moe_latent_size` 768,
`hyper_connection.count` 3, `nextn_predict_layers` 1, `context_length` 1,048,576, vocab 262,144. Active parameters off
the same records are **6.08B**, not the card's A7B: the label's extra 0.8B is `token_embd.weight`, of which a token
reads one row.

**It is out on `src/fit.ts`, the ruling Nanbeige4.3-3B and DeepSeek V4.1-Flash-1214 already wait on, and no build of it
escapes.** A token of the MXFP4 file reads **9.57 GB** where `weights_gb × (active_params_b / params_b)` gives 3.70, so
every speed on its page and on every machine page holding it would read **159% fast**. The reason is the shape of the
file: the routed experts are MXFP4 at 4.25 bits a parameter and the whole trunk around them — 41 layers of attention,
the shared experts, the SSM blocks and the output head — is BF16 at 16.2, and no one bits-a-parameter average stands
for both. **It is not the file, it is the model.** Nobody quantises this trunk hard: unsloth's UD-Q4_K_XL keeps the
experts at MXFP4 and lifts the trunk only to 8.8 bits, so it reads 5.53 GB against the formula's 3.34, **66% fast**;
ggml-org's IQ2_M takes the experts to 2.70 bits and leaves the trunk at 8.8, so it reads 5.28 against 2.29, **131%
fast**. There is no published build where the formula lands, so this row waits on Ryan's line with the other two, and
every figure above is ready for the week it moves.

**Two other new names, neither a row.** [GeneralReasoning/Relic-Y2K-20B-Chat](https://huggingface.co/GeneralReasoning/Relic-Y2K-20B-Chat)
(2026-12-17, 116 likes) is a point-in-time model trained to answer as of 2000, on `Y2kSwaForCausalLM` with
`custom_code` and an sglang and a vLLM plugin in the repository; its only GGUF today is a nought-download third-party
build and master has no `y2k` architecture, so it waits the way Ling 3.2-flash does.
`jesdga/Mistral-5-Nano-Basalt` (2026-12-17, 113 likes) is NemoChonk Nano repacked into a `.basalt` file, not a
quantisation this site prices.

**Nothing else of size.** Of the 100 most-liked repositories of the last seven days, everything created since
2026-12-17 is one of those three. Searched: the queries this file lists, Hugging Face's newest `text-generation` feed
and its `likes7d` feed, the four NemoChonk GGUF repositories' own files and headers, llama.cpp master, and
OpenRouter's 475 models, which carry no NemoChonk endpoint of either size.

### 2026-12-17 · Whittle-Next-27B-A3B is a row, and the file to price was not the one this file had queued

**`whittle-next-27b-a3b-q4` is in `data/models.json`, at Q4_K_M rather than the NVFP4 the 2026-11-16 entry planned,
so the ninth quantisation label is not needed.** The NVFP4 repository's own card settles it: that build is 17.09 GB
against the Q4_K_M's 16.80, measures **4.41% worse on perplexity** over 24 chunks (10.1785 against 9.7484, z=+2.81,
p=0.005), says "nobody should download this file expecting better tokens than Q4_K_M", and has **no Metal backend**,
which on this site's audience matters more than the rest. The publisher's own ladder is
[logic65/Whittle-Next-27B-A3B-GGUF](https://huggingface.co/logic65/Whittle-Next-27B-A3B-GGUF), Q3_K_M to Q8_0.

- **The read.** [whittleOrg/Whittle-Next-27B-A3B](https://huggingface.co/whittleOrg/Whittle-Next-27B-A3B) (2026-09-03,
  Apache 2.0, 74 likes), `safetensors.total` 27,568,288,915. Priced file `Whittle-Next-27B-A3B-v4.4-Q4_K_M.gguf`,
  **16,797,445,152 bytes**, `general.file_type` 15, whose 1,022 tensor records count **27,553,461,376** parameters and
  16,786,436,608 bytes, the remaining 11,008,544 being the header — so the figure checks itself, and the card's
  "4.58 BPW" for this file does not come to its own bytes (it is 4.88).
- **Active parameters are computed, not the label.** 8 of 180 routed experts a layer is 1,006,632,960 and the dense
  trunk outside the experts and the n-gram table is 2,395,501,696: **3,402,134,656**, where the card says "~3B".
- **The cache, read off the header and `src/models/qwen4exp.cpp`.** 40 layers, 30 linear-attention and 10 full at
  2 KV heads by a 256-wide head, plus a 128-wide index key on each of the ten: **23,040 bytes a token**, 0.19 GB per
  8k, 6.04 GB at the 262,144 ceiling. The 30 linear layers hold 0.07 GB of fixed state between them.
- **The indexer prunes nothing in this checkpoint, and that is the find.** `config.json` sets `indexer_budget` to
  262,144, the whole window, so there is nothing to leave out; and the GGUF states `compress_ratios` **0 on all 40
  layers** where the config says 4, which leaves `indexer_kpool` at zero, so `build_inp_kpool` is never called and
  every attention layer runs dense. The cache is allocated regardless, because `llama-model.cpp` sets `filter_idx`
  wherever `indexer_head_size` is above zero — but at **one row of 128 rather than two**, which is why a layer here
  holds 256 bytes of index keys where the Qwen4 35B-A3B row holds 512.
- **One figure is modelled, and it was checked before the row went in.** `src/fit.ts` gives 2.07 GB a token where the
  file's own tensor table says 2.27, because the trunk is Q5_0 and Q6_K where the experts are mostly Q4_K. **9% fast**,
  inside the spread of the 0.3 MoE efficiency factor, and not the 49-150% that rules a candidate out. The table is
  1.13 GB and resident: `--lazy-mode auto` reads one from disk only above 4 GiB (`common/arg.cpp`, read today).

**Four new names, none of them a row today.** [mistralai/NemoChonk-Nano-95B-A7B-Preview](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)
and [NemoChonk-Flash-422B-A24B-Preview](https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview) (both
2026-12-16, 472 and 184 likes) are Mistral's `consolidated.safetensors` format with a `params.json` and no
`config.json`: 72 layers, `head_dim` 256, 1 KV head, 512 experts routing 10, a DSA indexer at 4 heads of 128 with a
72-character `sharing` map, `experts_fake_quant` mxfp4, a vision encoder, 1M of context, and the licence is "other"
with a `LICENSE.md` to read. No GGUF of either exists and no download has been recorded, so there is no four-bit file
to price; re-read the week one appears, because 95B-A7B at four-bit fits most of this board.
[LoyalAI/loyal-6gb](https://huggingface.co/LoyalAI/loyal-6gb) (2026-12-16, 375 likes, 90,204 downloads) ships one
`loyal-6gb.gguf` beside `runtime/llama-cpp-explicit-post.patch` and a base-commit file, which is `needs_patched_runtime`
on its face and wants that field's reading before it can be a row.
[perplexity-ai/hydra-1-flash](https://huggingface.co/perplexity-ai/hydra-1-flash) (2026-12-15) is an FP8 build of
GLM-5.3-Flash, a row already here, on `glm5_next` with no GGUF.

**Nothing else of size.** Of the 100 most-liked repositories of the last seven days, everything created since 2026-12-14
is a derivative of V4.1-Flash-1214 or Qwen4-35B-A3B, an audio or image model, or `nvidia/Qwen4-35B-A3B-NVFP4` at a
precision this site does not price. Searched: the queries this file lists, Hugging Face's `likes7d` feed, the four new
repositories' own files, OpenRouter's 473 models, and Artificial Analysis for Whittle-Next (404).

### 2026-12-16 · DeepSeek V4.1-Flash-1214 is read in full, and it is out on the formula rather than on a figure

**Every field this row needs is now in hand, firsthand, and one thing stops it.** The site reads what a token costs as
`weights_gb × (active_params_b / params_b)`, and this file does not read that way: a token reads **10.76 GB** of it, where
that formula gives 7.21 GB on the download and 4.30 GB on the resident figure. That is 49% to 150% fast on the model page and
on every machine page that would hold it, which is the ruling Nanbeige4.3-3B is out on at 55% (seo/LOG.md, Ryan's side). The
cause is not a loop this time: the trunk is Q8_0 at 1.06 bytes a parameter and the experts are two- and three-bit at 0.28, so
one bits-a-parameter average cannot stand for both. The day `fit.ts` takes a stated bytes-a-token, this is a row with no new
research.

- **The read.** [deepseek-ai/DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
  (2026-12-12, MIT, 3,189 likes), `safetensors.total` 763,205,315,794. The GGUF is
  [unsloth/DeepSeek-V4.1-Flash-1214-GGUF](https://huggingface.co/unsloth/DeepSeek-V4.1-Flash-1214-GGUF) (2026-12-14, 550,650
  downloads). Its UD-Q2_K_XL header, by a ranged request on the 5.78 MB first shard: `deepseek41`, `general.size_label`
  **748B-A16B**, 40 blocks, 1M of context, key and value length 512, `sliding_window` 128, 384 experts with 6 used and one
  shared, `kv_source_layers` [2, 8, 14, 20], `indexer.source_layers` [2, 8, 14, 20, 24, 28, 32, 36] at `key_length` 128 and
  `top_k` 512, `ple.layers` [1, 14], `engram.vocab_size` 16,000,000.
- **The file’s own parameter count**, summed off all 1,043 tensor records in the seven shard headers:
  **748,494,643,824**, which is the size label to three figures. Routed experts 543.58B, the engram table 196.61B, trunk
  8.30B. Bytes: 334,793,555,357 over the seven files against 334,787,696,416 of tensor records, the difference being the
  headers, so **3.58 bits a parameter**.
- **The engram table is `per_layer_token_embd.weight`**, 256 × 768,022,850 at Q5_K, 135.17 GB of the 334.79, and it is the
  same tensor the Qwen4-35B-A3B row carries as `lazy_weights`: llama.cpp reads its rows from disk. So the memory figure would
  be **199.62 GB** and the download 334.79 GB. The quant folder holds its own copy of the table and `engram/` publishes it at
  six precisions to swap with `--ple` (llama.cpp b12233 and newer), the smallest IQ4_NL at 110.60 GB.
- **The cache is the smallest on this board for the size.** Four layers keep a 512-wide latent (three at one per two tokens,
  layer 20 at one per token) and eight keep 128-wide index keys, which is 2,112 values or **4,224 bytes a token**: 0.035 GB
  per 8k, 0.138 GB at 32k, 4.43 GB at the 1M ceiling, over 199.62 GB of resident weights. Every one of the 40 layers also
  holds a fixed 128-slot window, 5.24 MB in all. Read off `inference/model.py` and confirmed by the header keys above.
- **No patched runtime.** `deepseek41` is in master’s `src/llama-arch.cpp`, and every tensor type in the file is a mainline
  one: ggml type 39 is MXFP4, not MXFP8, so the seven FP4 expert tensors are the passthrough the config asks for. The
  dspark drafter is a separate 7.98 GB file and optional, and the vision tower is `mmproj-F16.gguf` at 0.97 GB.
- **The same reading indicts a live row.** V4-Flash-0731’s own UD-Q4_K_XL reads **10.81 GB** a token against the 7.10 GB
  `weights_gb × 13/284` gives it, so the gap is on the site now, not only on a candidate.

**Nothing else new of size today.** Of the 100 most-liked repositories of the last seven days, nine were created since
2026-12-12 and seven are builds of V4.1-Flash-1214 or Qwen4-35B-A3B: three uncensored or EXL3 conversions of the first,
`nvidia/Qwen4-35B-A3B-NVFP4` at a precision this site does not price, and three speech or audio models. `LoyalAI/loyal-6gb`
(2026-12-16) and `naklecha/caramel-2` are the only other names, the second a text-to-speech model. Hugging Face’s search for
`thinkingmachines/Inkling-2-Mini-Base` (2026-12-09) places it as the pretrained checkpoint behind a row already here.

### 2026-12-15 · ZAYA1.5 is a row, and the diffusion the name sells is not in the file

**`zaya1.5-8b-diffusion-q4` is in `data/models.json`.** [Zyphra/ZAYA1.5-8B-Diffusion](https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion)
(2026-12-09, Apache 2.0, 141 likes) is a self-speculative diffusion model: one set of weights drafts a block of tokens with
one-step masked diffusion and verifies it autoregressively in the same forward pass, which the card measures at 2.1 times plain
decoding for a single request on one NVIDIA B200. The judgement the 2026-12-13 entry left is now on the page, and the file
settles it rather than the card: the publisher's own GGUF card says these builds run in autoregressive mode and that llama.cpp
does not support diffusion decoding, and the 1,163 tensor records carry nothing named for drafting, masking or the rank-256
Markov head, so the 0.67B of draft heads the 9.5B checkpoint holds are not in the 8.84B this row prices. Every speed on the page
is one token at a time, and the page says why.

- **Weights.** [Zyphra/ZAYA1.5-8B-Diffusion-GGUF](https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion-GGUF) (17,665 downloads),
  `Zaya1.5-8B-Diffusion-Q4_K_M.gguf`, **5,614,457,952 bytes**, `general.file_type` 15, which is 5.08 bits a parameter against the
  5.07 the card's own table states. Q5_K_M at 6.48 GB through a bf16 conversion at 17.78 GB sit beside it, none of them priced
  here. The high bits-per-parameter is the tied `token_embd` at Q6_K: 1.89B of the 8.84B are Q6_K and 6.91B are Q4_K.
- **Geometry, off the file's own header by a ranged request for 40 MB.** `general.architecture` **`zaya1`**, `block_count` 40,
  `head_count` 8, `head_count_kv` 2, `key_length` and `value_length` 128, `expert_count` 16 at `expert_used_count` 1,
  `embedding_length` 2048, `ssm.conv_kernel` 2, `router_hidden_size` 256, `context_length` 131072. All 40 blocks carry `attn_k`
  and `attn_v`, so all 40 cache: 1,024 bytes a token each, **40,960 across the model**, which is the card's own 40 KiB a token,
  1.34 GB at 32k and 5.37 GB at the 128k ceiling. The cache never passes the weights, because that would take about 137,000
  tokens and the window stops at 131,072.
- **The loader was read as well as the table.** `zaya1` is in master's `src/llama-arch.cpp` and `src/models/zaya1.cpp` loads it
  (both read today), and the loader's required tensors are this file's to the name: 29 per-layer tensors including
  `cca_conv_grp`, `cca_temp`, `ssm_conv1d` and the five router tensors, with `ffn_router_eda` not required on layer 0 and
  shipped on 39 of the 40 blocks, and `output.weight` optional with `token_embd` duplicated in its place, which is how this
  file is built. That is the Kolibri 1 check run from the other side: a name in the table is not the same as a build that opens
  the file, and here both hold.
- **Nobody rents it** — none of OpenRouter's 470 models today — and Artificial Analysis answered 404 for
  `/models/zaya1-5-8b-diffusion`, `/models/zaya1-5-8b` and `/models/zaya1-8b`. So the price is Granite 4.2 8B's $0.06 and $0.15
  at CoreWeave, its one endpoint, re-read today and unchanged, on the same reading that prices Ling 3.0 Tiny, the nearest row
  here in shape at 7.89B with 1.3B active.
- **One figure worth knowing for later.** The card states the active weight memory of this file as 0.96 GiB of 5.62, where the
  site's own formula takes `weights_gb × active/total` and gets 0.82 GB, so the speeds here read about a quarter fast against
  the publisher's own number. The cause is the quantisation mix, not a second read of the layers: the tied embedding counts in
  the 1.29B active and is stored at six bits where most of the model is at four. Nothing on the page is invented by it — the
  formula is printed beside the figure — but a `bytes_read_per_token_gb` would close it, which is the field the Nanbeige4.3
  line in the backlog already asks for.

### 2026-12-15 · DeepSeek V4.1-Flash is three releases old here and this site prices none of them

**[deepseek-ai/DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214) (2026-12-12, MIT, 2,754
likes) is the front of the queue**, and the find today is wider than the one model: `DeepSeek-V4.1-Flash` shipped 2026-09-10 and
`-1017` on 2026-10-17 at 489,715 downloads, and the only DeepSeek this site prices at that scale is **V4-Flash-0731**. Three
releases of a flagship open model have gone past the watch, which is the Mistral Medium 3.5 lesson again: the queue looks at
what came out yesterday.

- **What was read today.** The card: an upgrade on both earlier releases, `temperature` 1.0, a 1M context window and a
  recommended `max_tokens` of 256k, scored against Minimax M4, Kimi K3.1 Pro, GPT 6.2 Sol and Claude Opus 5.5. `config.json`:
  `model_type` `deepseek_v41`, 40 text layers, `num_key_value_heads` 1 at `head_dim` 512, 384 routed experts with 6 used and one
  shared, `max_position_embeddings` 1048576, FP8 with FP4 experts, a `vision_config` of 32 layers, `num_nextn_predict_layers` 3,
  and a dspark block over layers 37 to 39. **`deepseek41` is in llama.cpp master's `src/llama-arch.cpp`** (read today).
- **Files.** [unsloth/DeepSeek-V4.1-Flash-1214-GGUF](https://huggingface.co/unsloth/DeepSeek-V4.1-Flash-1214-GGUF) (2026-12-14,
  32,508 downloads) ships eleven ladders. Summing each folder's own blob sizes: UD-IQ1_S **232.98 GB**, UD-IQ1_M 250.40,
  UD-IQ2_XXS 300.48, UD-Q2_K_XL 334.79, UD-IQ3_XXS 394.74, UD-IQ3_S 423.63, UD-Q3_K_XL 491.21, UD-Q4_K_XL 506.85, UD-Q8_K_XL
  508.38, Q8_0 514.52, BF16 698.85, plus a `dspark/` file of 8.51 GB and six `engram/` files published with a `.gguf_file`
  suffix. Four of the eleven come in under the 384 GB the roomiest machine here hands a model, which is the Amazon Ergo
  precedent at 361.23 GB.
- **What it wants, and why it is not today's row.** The cache. `compress_ratios` runs 0 on the first two layers, 2 on layers 2
  to 19 and 1 on 20 to 39; `kv_source_layer_ids` is `[2, 8, 14, 20]`, so most layers read another layer's keys and values rather
  than holding their own, and `index_source_layer_ids`, `index_n_heads` 32 and `index_topk` 512 are a second, sparser index
  beside it. That is the geometry the **V4-Flash row's own `kv_layer_groups` still carries a `bytes_per_token_TODO` for**, so
  pricing V4.1 means finishing the reading that row deferred, off the inference code and the GGUF header together. The
  parameter counts were not read today either, and the engram and dspark files have to be placed before `weights_gb` can be a
  figure: a row that says 334.79 GB while a reader also downloads an 8.51 GB speculator would be wrong about the thing this
  site is for. A run of its own, and the biggest one on the board.

**Nothing else new of size today.** Of the 300 most-liked text-generation repositories, fourteen were created since
2026-12-10, and every one is built on a model already priced here or on a family already ruled out: three on DeepSeek
V4.1-Flash-1214; four on Qwen4-35B-A3B, three of them abliterations and the fourth `nvidia/Qwen4-35B-NVFP4` at a precision this
site does not price; `joshuaswarren/SelfForge-35B`, a LoRA on the same base; `Akahsizrr/voltron-1.3-mini` on LFM3 1.7B;
`UltimateIntent/DommyMommy-12B` on an abliterated Gemma 4 12B; `rapid-mlx/Adaptive-Harmonic-Inkling-2-Mini` on Inkling 2 Mini;
`ego-ai/Gemma-4-31B-Persona-Voice-GGUF` on Gemma 4 31B; a Llama 3 roleplay build; and `Aleph-Alpha/Bienenelfe-Mini-GGUF`, the
family ruled out on the patched-runtime reading. The 60 newest text-generation repositories are adapters, classifiers and
re-quantisations of rows already here.

### 2026-12-13 · Apodex 1.1 mini is a row, and its config.json is the base model's in all sixty fields

**`apodex-1.1-mini-q4` is in `data/models.json`.** [apodex/Apodex-1.1-mini](https://huggingface.co/apodex/Apodex-1.1-mini)
(2026-08-17, Apache 2.0, 162 likes) is Apodex AI's smaller agent model, a post-training of
[Qwen/Qwen3.5-35B-A3B](https://huggingface.co/Qwen/Qwen3.5-35B-A3B) for long-horizon work with files, data, code and tools. It
is the oldest candidate this watch has ever added and the whole of what it was waiting on was a judgement: the entry has sat
here since 2026-10-07 short of an index score that the 2026-10-08 read showed does not exist.

- **What it is.** The card's own description is a model that works from papers, spreadsheets, images and code to a finished
  deliverable, splits a task across subagents running in parallel, and checks its claims against their sources before it
  answers. Its `config.json` is Qwen3.5 35B-A3B's **in all sixty fields**, flattened and compared key by key, with no field on
  either side the other lacks, so the memory arithmetic is that model's to the layer. The licence is the plain Apache 2.0
  text, head and tail, not a modified one.
- **Weights.** [apodex/Apodex-1.1-mini-GGUF](https://huggingface.co/apodex/Apodex-1.1-mini-GGUF) (1,198 downloads),
  `apodex1.1-35b-Q4_K_M-MTP.gguf`, **21,713,462,496 bytes**, `general.file_type` 15, which is the only GGUF the publisher
  ships and is covered with the projector by the repository's own `SHA256SUMS`. Its 753 tensor records count
  **35,505,251,456** parameters, of which blk.40 — the `nextn` block — is 844,640,768 and 546,703,360 bytes of file, leaving
  the **34,660,610,688** of trunk the Sage-Evolve, Clover and KAT-Coder rows on this base already carry. That is 4.89 bits a
  parameter across the table. The card's own `llama-server` command does not pass `--mtp`, so the row prices the whole file
  and says on the page that a machine running it the ordinary way has 0.55 GB more room.
- **Geometry, off the file's own header by a ranged request for 40 MB.** `general.architecture` `qwen35moe`, which master
  carries in `src/llama-arch.cpp`; `block_count` 41 with `nextn_predict_layers` 1; `head_count_kv` 2, `key_length` and
  `value_length` 256; `full_attention_interval` 4; `expert_count` 256 at `expert_used_count` 8. The tensor table names the
  cached layers outright: blocks 3, 7, 11 and every fourth to 39 carry `attn_k` and `attn_v`, the other 30 carry `ssm_a` and a
  conv1d of 4 by 8,192. So 10 of 40 layers cache 2,048 bytes a token, 20,480 across the model, 0.168 GB per 8k and 5.37 GB at
  the 256k window.
- **Vision.** 333 tensors under `model.visual` in the repository's safetensors index, published by the publisher itself as
  `mmproj-apodex1.1-35b-F16.gguf`, **899,283,168 bytes**, whose header gives 27 blocks of 1,152 at projector type
  `qwen3vl_merger` and 446,571,248 parameters. One of the few rows here whose projector figure comes from the model's own
  publisher rather than a third-party quantiser.
- **Nobody rents it**, on OpenRouter's 466 models today, so the price is the base model's: $0.065 and $0.75 at Darkbloom,
  cheapest of six endpoints on both, re-read today and unchanged from the Sage-Evolve read of 2026-12-10. Artificial
  Analysis has no page for it — `/models/apodex-1-1-mini` answered 404 today, where `/models/apodex-1-1`, the full-size model
  this site does not price, answered 200, which is the third source to say the Mini has no score.

**[Zyphra/ZAYA1.5-8B-Diffusion](https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion) (2026-12-09, Apache 2.0, 141 likes) is the
front of the queue and wants one judgement, not a figure.** The publisher ships its own GGUF ladder at
[Zyphra/ZAYA1.5-8B-Diffusion-GGUF](https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion-GGUF) (10,528 downloads) and the card
states more arithmetic than most rows here carry: Q4_K_M at 5.61 GB and 5.07 bits a weight, Q5_K_M, Q6_K, Q8_0 and bf16 beside
it; 8.84B total with 1.29B active a token, 0.75B of that outside the tied 262k by 2,048 embedding; weight memory and active
weight memory per token for every quantisation; and a cache of 40 KiB a token, 1.25 GiB at 32k and 5.0 GiB at the 131,072
ceiling. A ranged read of the Q4_K_M confirms the header: `general.architecture` **`zaya1`**, which llama.cpp master does carry
(`src/llama-arch.cpp` and `src/models/zaya1.cpp`, read today), `block_count` 40, `head_count_kv` 2, `key_length` and
`value_length` 128, `expert_count` 16 at `expert_used_count` 1, `context_length` 131072, 1,163 tensors counting 8,840,069,624
parameters in 5,598,608,272 bytes of tensor data. **The judgement** is what the GGUF card says in a line: these files run the
model in autoregressive mode and diffusion decoding is not supported in llama.cpp, so the speeds this site would print are the
one-token-at-a-time ones, which is the reading the Clover 35B-A3B row already states on its own page for the same reason.
Worth writing that sentence rather than borrowing it, since here the publisher is the one saying it.

**Nothing else new of size today.** Of the 300 most-liked text-generation repositories, the ones created since 2026-12-08 are
derivatives of models already priced here — Qwen4-35B-A3B and Nanbeige4.3-3B between them account for nine of the fifteen —
plus ZAYA1.5 above and `Rhine-AI/basil-1b` (2026-12-08, 53 likes), a looped block-diffusion model of 1B whose `basil_duodit`
architecture is in no llama.cpp table and which has no GGUF of its own; a looped model is also the shape `src/fit.ts` cannot
price, which is Ryan's line. The 100 newest text-generation repositories are re-quantisations, abliterations and language
splits of rows already here.

### 2026-12-12 · Both names the queue was holding are out, one on the patched-runtime ruling and one for not being a language model

**[higurashi-ai/Haru-122B-A10B-Preview](https://huggingface.co/higurashi-ai/Haru-122B-A10B-Preview)** (2026-11-25, Apache 2.0,
489 likes) is **out**, on the ruling GigaChat4, Solar-Open2 and Bienenelfe already hold, and its own publisher is the source.
[higurashi-ai/Haru-122B-A10B-Preview-GGUF](https://huggingface.co/higurashi-ai/Haru-122B-A10B-Preview-GGUF) (2026-12-02, 50,511
downloads) ships `llamacpp_router_bias.patch` beside the files, 28 lines against `src/models/qwen35moe.cpp` that add an optional
`ffn_exp_probs_b` per layer and switch the gating to `LLAMA_EXPERT_GATING_FUNC_TYPE_SOFTMAX_WEIGHT` where it is present. The card's
own instructions are `python -m haru_llama.build`, which builds llama.cpp with that patch, so a released build does not open the
file: the architecture it declares is one master carries, which makes this the first candidate blocked by a tensor master's loader
never creates rather than by a name it does not know. Two things would be in hand the week the router bias merges: continued
pretraining from [Qwen/Qwen3.5-122B-A10B](https://huggingface.co/Qwen/Qwen3.5-122B-A10B), whose shape the Qwen3.5 122B row here
already carries, and the publisher's own memory table — 48.5 GiB of file for the IQ2_S + IQ4_XS build and 72.3 GiB for the NVFP4
one. What would still want a judgement is what the row would be *for*: this is a full-duplex speech-to-speech model, the GGUF is
its language half alone, and the audio codec and MeanFlow head are separate safetensors at the top of the repository, so a row
priced against per-token API text prices would be answering a question nobody typed.

**`weightspacelabs/theta-3B`** (2026-12-04, MIT, 380 likes) is **out** and not this site's subject at all. Its `config.json` and
its card make it a weight-space autoencoder — a model whose input and output are other models' weights, published with a `lape`
preprocessing index and the pipeline tag `other`. There is no text to generate and no API price to compare against.

**Nothing new of size today.** Of the 300 most-liked text-generation repositories on Hugging Face, the one created since
2026-12-09 is `slm4all/SLM4ALL-v1`, ruled out yesterday at 134.5M parameters. The 60 newest text-generation repositories are
re-quantisations and language splits of models already here. That empties the two names the 2026-12-10 watch left, so the next
unread entries are the older ones the backlog points at: Reka Edge 2603, Apodex 1.1 Mini, MiMo-V2.6-Flash and
Index-Translate-35B-A3B, each an entry whose only gap was a judgement.

### 2026-12-11 · Cadence 9B is a row, and it is Qwen3.5 9B's trunk with the vision tower and the MTP block cut off

**`cadence-9b-q4` is in `data/models.json`.** [abhisheke203/cadence-9b](https://huggingface.co/abhisheke203/cadence-9b)
(2026-12-06, CC BY-NC 4.0, 274 likes, 1,924 downloads) is New Measure's finetune of Qwen3.5 9B for prose. The card states the
recipe: two stages of LoRA supervised finetuning and then on-policy contrastive DPO over human writing collected before November
2022 (OpenWebText, EnronSent, SHP), with AI detectors kept out of both the training and the filtering. Its own write-up is at
newmeasure.ai/research/cadence-9b, which answers 200 and was not read for figures; everything below is off the files.

- **What it is.** Both repositories' safetensors metadata settle it. This checkpoint's single `model.safetensors` counts
  **8,953,803,264** parameters; [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) counts 9,653,104,368, and summing the
  four shard headers by name gives 8,953,803,264 in the trunk, **456,010,480 in the 333 `model.visual.*` tensors** and
  **243,290,624 in the 15 `mtp.*` ones**. So the finetune is the base model's trunk to the parameter, with the vision tower and
  the multi-token-prediction block gone: `model_type` is `qwen3_5_text` where the base is `qwen3_5` with a `vision_config` and a
  `text_config`, and the row is text only where the Qwen3.5 9B row here reads images. That also settles the Lumine2 question in
  the backlog: 9,653,104,368 is the whole checkpoint, tower included, not the trunk plus a tower.
- **Weights.** [bartowski/abhisheke203_cadence-9b-GGUF](https://huggingface.co/bartowski/abhisheke203_cadence-9b-GGUF)
  (4,645 downloads), `abhisheke203_cadence-9b-Q4_K_M.gguf`, **5,800,286,720 bytes**, `general.file_type` 15. Its 379 tensor
  records count the same 8,953,803,264, so **5.18 bits a parameter** — high for a Q4_K_M and explained by the untied
  `token_embd` (Q4_K) and `output` (Q6_K) at 1,017,118,720 parameters each. IQ2_M at 3.53 GB through Q8_0 at 9.53 GB and a bf16
  conversion at 17.92 GB sit beside it. `IQ4_NL` is byte-for-byte the same size as the Q4_K_M, which is a coincidence of two
  4.5-bit block layouts and not a mislabelled file: the headers differ only in `general.file_type` and in whether the 111
  quantised tensors are `Q4_K` or `IQ4_NL`.
- **Cache.** The header, read by `curl -H "Range: bytes=0-40000000"`: `general.architecture qwen35`, `block_count` 32 with no
  `nextn_predict_layers`, `head_count` 16, `head_count_kv` 4, `key_length` and `value_length` 256,
  `attention.recurrent_layers` false on layers 3, 7, 11 and every fourth to 31 and true on the other 24,
  `full_attention_interval` 4, `ssm.conv_kernel` 4, `ssm.state_size` 128, `ssm.group_count` 16, `ssm.inner_size` 4096,
  `context_length` 262144. So 8 of 32 layers cache 4,096 bytes a token, 32,768 across the model: **0.268 GB per 8k, 1.07 GB at
  32k, 8.59 GB at the whole 256k window**, which the cache passes at about 177,000 tokens. `config.json` agrees on every count,
  and it is the geometry the Qwen3.5 9B and Ornith 1.5 9B rows already carry.
- **The rest.** `qwen35` is in llama.cpp master's `src/llama-arch.cpp` (read 2026-12-11), so a released build opens the file and
  no patched runtime is needed. 262,144 native on both the config and the header. Thinking is in the chat template and the card
  asks for it off. Nobody rents it — none of OpenRouter's 466 models today — so the price is the Qwen3.5 9B row's $0.0425 and
  $0.0625 at PrimeIntellect, cheapest of ten endpoints on both, re-read today and unchanged. Artificial Analysis has no page for
  it (`/models/cadence-9b` answered 404), so the row is unscored.

**Nothing else today.** Of the 300 most-liked text-generation repositories on Hugging Face, one created since 2026-12-08 is new:
[slm4all/SLM4ALL-v1](https://huggingface.co/slm4all/SLM4ALL-v1) (2026-12-10, 643 likes, 33,687 downloads), a Llama of
**134,515,008** parameters with no GGUF of its own. It is an edge model an order of magnitude below the 1.708B smallest row here,
so no machine on this site is what stops it running and it is not this site's subject. Of the 200 most-downloaded, nothing
created since 2026-12-04 but Qwen4-35B-A3B derivatives, whose base went in on 2026-12-05. The two names from the 2026-12-10
watch are still unread: `higurashi-ai/Haru-122B-A10B-Preview` and `weightspacelabs/theta-3B`.

### 2026-12-10 · Sage-Evolve-35B is a row, and half a gigabyte of its file is a block llama.cpp never loads

**`sage-evolve-35b-q4` is in `data/models.json`.** [internlm/Sage-Evolve-35B](https://huggingface.co/internlm/Sage-Evolve-35B)
(2026-12-03, MIT, 36 likes) is Shanghai Artificial Intelligence Laboratory's post-training of Qwen3.5 35B-A3B, trained by a loop
that diagnoses its own weak spots, builds data against them and re-tests; the card puts it first among comparable-size models on
ten of fourteen benchmarks, with its largest gains on long context and competitive programming.

- **Weights.** [bartowski/Sage-Evolve-35B-GGUF](https://huggingface.co/bartowski/Sage-Evolve-35B-GGUF) (37,858 downloads),
  `Sage-Evolve-35B-Q4_K_M.gguf`, **21,621,065,440 bytes**. Its 753 tensor records count 35,505,251,456 parameters, of which
  844,640,768 are the multi-token-prediction block below, so **34,660,610,688** in the trunk — the 34.66B the Clover and
  KAT-Coder rows on the same base already carry, and the card's "35B total / 3B active". 4.87 bits a parameter.
- **Cache.** The header, read by `curl -H "Range: bytes=0-40000000"`: `general.architecture qwen35moe`, `block_count` 41 with
  `nextn_predict_layers` 1, `head_count` 16, `head_count_kv` 2, `key_length` and `value_length` 256,
  `attention.recurrent_layers` false on layers 3, 7, 11 and every fourth to 39, `full_attention_interval` 4, `expert_count` 256,
  `expert_used_count` 8, `ssm.conv_kernel` 4, `ssm.state_size` 128, `ssm.group_count` 16, `ssm.inner_size` 4096,
  `context_length` 262144. So 10 of 40 layers cache 2,048 bytes a token, 20,480 across the model: **0.168 GB per 8k, 0.67 GB at
  32k, 5.37 GB at the whole 256k window**, which never passes the weights. The 30 linear-attention layers hold about 0.07 GB of
  fixed state between them.
- **`blk.40` is the one new thing.** The file carries a multi-token-prediction block and llama.cpp does not load it:
  `nextn_flags()` in `src/llama-model.cpp` ORs `TENSOR_SKIP` into its flags where `ml.load_mtp` is false,
  `llama_model_default_params` leaves `load_mtp` false, `--mtp` is what turns it on, and the loader logs a skipped tensor as
  unused and subtracts it from the model size. So **476,956,672 of the file's bytes are never resident**, leaving
  21,133,117,952. `weights_gb` stays the whole file: 0.48 GB is under the resolution `fmtGb` prints, so routing it through
  `lazy_weights` would have given the page "22 GB to download, 21 GB stays in memory, the other 0.5 GB", which does not
  subtract. The page says the difference in words and in the direction that is safe.
- **The config is Qwen3.5 35B-A3B's.** Flattened and compared key by key,
  [Sage-Evolve's config.json](https://huggingface.co/internlm/Sage-Evolve-35B/raw/main/config.json) and
  [Qwen/Qwen3.5-35B-A3B's](https://huggingface.co/Qwen/Qwen3.5-35B-A3B/raw/main/config.json) agree on all sixty fields, vision
  tower included. That is the basis for the stand-in price as well as the geometry: nobody rents these weights, and Qwen3.5-35B-A3B
  goes for **$0.065 and $0.75** per million at Darkbloom, cheapest of six endpoints on both prices.
- **The rest.** 333 vision tensors under `model.visual` in the safetensors index, published as
  `mmproj-Sage-Evolve-35B-f16.gguf` at 899,283,264 bytes, 27 blocks of 1,152 at projector type `qwen3vl_merger`. Reads video too.
  Thinking on by default, switchable in the chat template. 262,144 native and the deployment guide reaches further with YaRN.
  Artificial Analysis has no page for it (`/models/sage-evolve-35b` answered 404), so the row is unscored.

**Nothing else today.** Of the 300 most-liked text-generation repositories on Hugging Face, one created since 2026-12-05 is new:
Nanbeige4.3-3B, read in full yesterday and blocked on `src/fit.ts`. Two names to look at on a later run:
[higurashi-ai/Haru-122B-A10B-Preview](https://huggingface.co/higurashi-ai/Haru-122B-A10B-Preview) (2026-11-25, 415 likes), whose
122B-A10B shape is the Qwen3.5 122B row's, and `weightspacelabs/theta-3B` (2026-12-04, 284 likes).
`sliderforthewin/Looped-Qwen4-35B-A3B` is the `src/fit.ts` blocker again, and `Lucebox/LuceQwen4-35B-Fast-GGUF` is a
third-party `qwen4exp` quant of weights this site already prices. `abhisheke203/cadence-9b` is still the next unread name in the
queue.

### 2026-12-09 · Nanbeige4.3-3B is read in full and blocked on one line of arithmetic this agent may not change

**[Nanbeige/Nanbeige4.3-3B](https://huggingface.co/Nanbeige/Nanbeige4.3-3B)** (2026-12-08, Apache 2.0, 363 likes) is the sibling of
the Nanbeige4.3 33B row already here, distilled from it, and every field a row needs is in hand. It is **not addable today**, and
the reason is worth writing down because it will come up again.

What was read, all of it off the files:

- **Looped Transformer.** `config.json` states `num_loops: 2` over `num_hidden_layers: 22`, and the publisher's own GGUF carries the
  same as `nanbeige.num_loops = 2`. `modeling_nanbeige.py` calls its attention "parameter-free dispatch with a distinct KV cache
  index for each loop", and llama.cpp master bears it out from the other side: `src/models/nanbeige.cpp` expands
  `hparams.n_layer_all` to `n_layer_phys * n_loops` before the KV cache is allocated. So **a token is held in 44 slots from 22
  layers of weights**, which is the Inkling 2 Mini shape and what `loop_layers: 22, loop_passes: 2` would state.
- **Cache.** `head_count_kv` 8, `key_length` and `value_length` 128 on every layer, no sliding window of any kind: 4,096 bytes a
  token a slot, 180,224 across the 44. **1.476 GB per 8k, 5.91 GB at 32k, 94.49 GB at the whole 512k window**, which passes the
  weights at about 15,500 tokens — 34 times the weights at the ceiling, the widest ratio any row here would have.
- **Weights.** The publisher's own GGUF repository, [Nanbeige4.3-3B-GGUF](https://huggingface.co/Nanbeige/Nanbeige4.3-3B-GGUF):
  `Nanbeige4.3-3B-Q4_K_M.gguf` is 2,793,675,360 bytes, `general.file_type` 15, so **2.79 GB**. Q6_K is 3,722,832,480 and Q8_0
  4,434,786,912 beside it. The header's 201 tensor records count **4,169,800,704 parameters**, of which 1,020,788,736 are the
  untied `token_embd` and `output` pair at Q6_K, so 3.15B are the "3B non-embedding parameters" the card claims. 5.36 bits a
  parameter, high for a Q4_K_M and explained by those two tensors.
- **The rest.** 512k window (`context_length` 524288, stated on both cards). Apache 2.0. Text only. Artificial Analysis
  [scores it 15 on Intelligence Index v5.0.2](https://artificialanalysis.ai/models/nanbeige4-3-3b) and records no public API, so
  the price would be the Granite 4.2 8B stand-in the other small rows carry. Architecture `nanbeige`, which master has had since
  the 33B row went in, and the GGUF card asks only for a release new enough to carry it.

**The blocker is the speed estimate, and it is in a file this agent may not touch.** `bytesReadPerTokenGb()` in `src/fit.ts` is
`weights_gb × (active_params_b / params_b)`, and `validate-data.ts` refuses `active_params_b` above `params_b`. A loop needs a
multiplier above one: this model reads its 22 layers twice a token, 2 × 1.96 GB of layer weights plus the 0.42 GB output head,
**4.33 GB a token against the 2.79 GB the formula would use**, so every tok/s figure on its page and on 50-odd machine pages would
read 55% fast and the pay-back with them. Inkling 2 Mini is in the data only because it is a mixture of experts, where the loop
folds into an active fraction still below the total — its 5.4B effective against 26.39B — and a dense looped model has no such
room. This is the same fault SenseNova-Loop-9B was rejected for on 2026-11-16, so the ruling is consistent, but it now blocks a
model that is otherwise the best-sourced candidate on this list. **It is one field in `src/fit.ts` and therefore Ryan's**: a
`bytes_read_per_token_gb` the formula prefers where a row states it, or a loop term in it, would add this row and unblock
SenseNova-Loop-9B and any dense looped model after them. Logged in seo/LOG.md.

**Next in the queue: [internlm/Sage-Evolve-35B](https://huggingface.co/internlm/Sage-Evolve-35B)** (2026-12-03), whose config
declares `qwen3_5_moe` — an architecture master has carried since the Qwen3.5 rows went in — with
[bartowski/Sage-Evolve-35B-GGUF](https://huggingface.co/bartowski/Sage-Evolve-35B-GGUF) beside it, and a family name this site
already prices in Sage S2.1 Flash. Its own `config.json` nests the geometry under a sub-config, so the read starts there.
Behind it, `abhisheke203/cadence-9b` (2026-12-06) is a `qwen3_5_text` build of 32 layers at a 262,144 window with four GGUFs
including bartowski's, which is addable on the same reasoning and is one person's finetune rather than a lab's.

**Ling-3.2-flash has GGUFs now and none of them is the one to price.** Of the five that appeared since 2026-12-08, the best read is
`Lowkey-Loki/Ling-3.2-flash-IQ2_M-GGUF` at 119 downloads, beside a nought-download `Xylolabs` build and the `VQ` one already
noted. `bailing_moe_v3_vl` is still not in master's table. Re-read the week bartowski, unsloth or ggml-org publishes one.

**Nothing else this week.** Qwen4-35B-A3B went in on 2026-12-05 and Amazon Ergo on 2026-12-08. `black-forest-labs/flung-8b`
(2026-12-04) declares a `flung` architecture master does not carry and has no publisher GGUF; `MinimaLabs/KLM-1.6-Chat` has no
GGUF at all.

### 2026-12-08 · Amazon Ergo is a row, and a ranged read of a GGUF header is how it got here

**`ergo-1.1t-iq2-s` is in `data/models.json`**, the largest model this site prices and the only one that runs on exactly
one machine. [Amazon-FMR/Ergo](https://huggingface.co/Amazon-FMR/Ergo) (released 2026-12-01, 2,697 likes) is 1.1T
parameters with 55B active from 8 of 256 routed experts plus one shared, text only, a 1M window with output capped at
128k, knowledge to June 2026, under Amazon's own open-weights licence. Both open questions the 2026-12-07 watch left
closed today.

**The geometry came off the file by a ranged request**, which is the useful half of this run for later ones:
`curl -H "Range: bytes=0-40000000"` against `Ergo-IQ2_S-00001-of-00009.gguf` returns the magic, the 48 key-value pairs
and the first shard's 123 tensor records in 40 MB of a 37 GB shard, so a 361 GB file's header is one request. It reads
`general.architecture ergo`, `block_count` 64, `embedding_length` 8192, `head_count` 64, `head_count_kv` 8,
`key_length` and `value_length` 128, `attention.sliding_window` 512 with `sliding_window_pattern` true on 48 layers and
false on 16 in a repeating group of four, `leading_dense_block_count` 1, `expert_count` 256, `expert_used_count` 8,
`expert_shared_count` 1, `context_length` 1048576 and `rope.freq_base` 1000000. So 16 layers grow at 4,096 bytes a
token each, 65,536 across the model, and the other 48 stop at 0.10 GB: **0.638 GB per 8k, 2.25 GB at 32k and 68.8 GB at
the whole 1M window**. The quantiser's own card reports ~4.3 GiB of FP16 cache at 65,536 tokens; this geometry gives
4,395,630,592 bytes, 4.09 GiB, and the difference is llama.cpp padding the windowed allocation rather than a
disagreement about the shape. llama.cpp master registers `ergo` in `src/llama-arch.cpp` and builds it
in `src/models/ergo.cpp`, both read today; the loader calls `load_swa_pattern` with a stride of four and sets
`rope_pattern` from the window pattern, so the growing layers are NoPE. Support merged as
[ggml-org/llama.cpp#33485](https://github.com/ggml-org/llama.cpp/pull/33485) on 2026-12-02.

**Which file to price was the other question, and four repositories publish one.** Amazon's released MXFP4 is
[ggml-org/Ergo-GGUF](https://huggingface.co/ggml-org/Ergo-GGUF) at 621,969,479,840 bytes, which nothing here holds.
[Firworks/Ergo-IQ2_S-GGUF](https://huggingface.co/Firworks/Ergo-IQ2_S-GGUF) (27,313 downloads) is nine shards totalling
**361,226,377,120 bytes**, 2.61 bits over the GGUF's own count of 1,105,550,933,760 parameters, with the routed experts
at imatrix `IQ2_S`, attention and shared experts at `Q4_K`, the output head at `Q6_K` and the routers at `F32`; its card
reports perplexity 3.2706 on 1,024 tokens and says it runs on master with no `--override-kv`. `antirez/ergo-gguf` has
seven times the downloads at 368,112,467,968 bytes, but it is an `IQ2_XXS`/`Q2_K` build for his own DwarfStar runtime
and expects SSD streaming, so it is not a llama.cpp file. `Tomd7/Ergo-1.0-Compact-GGUF` is 207.49 GB over a
**731,260,545,336**-parameter tensor table, so it is a pruned model rather than this one and wants its own read.
unsloth publishes nothing for Ergo. **So the row is Firworks' IQ2_S**, the one its publisher verified end to end.

Price is an exact match: 14 OpenRouter endpoints rent Ergo, cheapest **$0.765 and $2.385** at Chutes at MXFP4 and the
full 1M window, against Amazon's own Bedrock listing at $1 and $3. Artificial Analysis scores it **38 on Intelligence
Index v5.0.2**. The fit is the page: 361.23 GB of weights clear the 384 GB the roomiest machine here hands a model by
about 23 GB, and the windowed layers keep the cache small enough that it still fits at 256k, the longest the slider
reaches. At the native 1M it does not — 430 GB in all.

**Three other names, none of them a row yet.**
[inclusionAI/Ling-3.2-flash](https://huggingface.co/inclusionAI/Ling-3.2-flash) (2026-12-07, 73 likes, MIT) is the
closest to one: `bailing_moe_v3_vl`, 72 layers, latent attention at `kv_lora_rank` 512, 512 experts with 8 per token, a
262,144 window and a vision tower, and the family already has four rows here. It is published at FP8 only, and the one
GGUF of it today is `Baekpica/Ling-3.2-flash-VQ-GGUF` at nought downloads, so the weights figure has nowhere to come
from. Re-read the week a real GGUF appears.
[black-forest-labs/flung-8b](https://huggingface.co/black-forest-labs/flung-8b) (2026-12-04, 351 likes) is Black Forest
Labs' first language model, a `FlungModel` "language-flow" architecture under CC-BY-NC-4.0: non-commercial, no GGUF, and
nothing in llama.cpp's architecture table, so it is out on all three counts for now.
`SyzygyResearch/Majorana-1` (2026-12-07) is not a model but a modelopt quantisation of Inkling 2 Mini for vLLM, so it
changes nothing about what fits here.

### 2026-12-07 · MedGemma 2 E4B is a row, and Amazon's Ergo is the first candidate that nearly outgrows this site

**`medgemma-2-e4b-q4` is in `data/models.json`.**
[google/medgemma-2-E4B-it](https://huggingface.co/google/medgemma-2-E4B-it) (2026-12-01, 397 likes) is the second half of MedGemma 2, and
the open question the 2026-12-06 watch left — where an E4B build's weights figure lands — came out at the whole download. The shape is
the base model's again: the safetensors index counts **7,996,156,490** parameters, the same count google/gemma-4-E4B-it publishes.
[ggml-org's GGUFs](https://huggingface.co/ggml-org/medgemma-2-E4B-it-GGUF) are ungated and carry the rest. `Q4_K_M` is **5,648,984,352
bytes**, 6.01 bits over the 7,518,069,290 parameters its own tensor table counts, which is high for a four-bit file and the card says why:
both embedding tables are `Q6_K` and the attention and per-layer embedding projections are `Q8_0`. The mmproj at `Q8_0` is **559,874,688
bytes**, and it is a vision *and audio* encoder. **The per-layer embedding table is the figure that needed deciding**:
`per_layer_token_embd.weight` is 10,752 by 262,144 at `Q6_K`, **2,312,110,080 bytes**, 41% of the download. Qwen4 35B-A3B left its 11.5 GB
one on disk, but `lazy_read::add` in `src/llama-model-loader.cpp` sets `auto_min_size` at 4 GiB and the default `--lazy-mode auto` skips
anything at or under it, so 2.15 GiB of table stays resident: the download is the footprint, and the row needs no `lazy_weights`. The cache
is Gemma 4 E4B's exactly, off the file's own header: `gemma4`, `block_count` 42, `head_count_kv` 2, `key_length` 512 against
`key_length_swa` 256, `sliding_window` 512, `attention.shared_kv_layers` 18, so only the first 24 layers cache at all and four of those
grow — **16,384 bytes a token, 0.155 GB per 8k**, 2.17 GB at the whole 128k window. Google's own non-gated
[model card](https://developers.google.com/health-ai-developer-foundations/medgemma/model-card) carries what the repository would not: this
is the edge and mobile size, ~4.5B effective parameters, **the only one of the two that takes audio**, trained on radiology, histopathology,
dermatology and ophthalmology images, and validated at 128K tokens. The licence is the 26B's, Health AI Developer Foundations. Nobody rents
it — not on OpenRouter's 470 models, DeepInfra's 168 or Vercel's 531 — and nor does anybody rent Gemma 4 E4B, so it borrows what that row
borrows, gpt-oss-20b, repriced today to **$0.017 and $0.085** at Darkbloom, cheapest of 11, which carried four other rows with it.
Artificial Analysis 404s on it.

**Amazon's Ergo is a candidate, and it is the first one that the roomiest machine here only just holds.**
[Amazon-FMR/Ergo](https://huggingface.co/Amazon-FMR/Ergo) (2026-11-23, 2,633 likes) is a 1.1T mixture of experts, `ErgoForCausalLM` with
256 experts and 8 per token, published at `mxfp4` under Amazon's own open-weight licence. `ergo` is on llama.cpp master
(`LLM_ARCH_ERGO` in `src/llama-arch.cpp`, read today), and [ggml-org/Ergo-GGUF](https://huggingface.co/ggml-org/Ergo-GGUF) publishes the
`MXFP4` at **621,969,479,840 bytes**, which runs on nothing here: the roomiest machine priced on this site hands a model 384 GB.
[Firworks/Ergo-IQ2_S-GGUF](https://huggingface.co/Firworks/Ergo-IQ2_S-GGUF) is **361,226,377,120 bytes**, which fits that one machine with
about 23 GB left over, and this site already prices a two-bit community build (GLM-5.3-SLIM at `UD-IQ2_M`). It is rented too, which is rare
at this size: 14 OpenRouter endpoints, cheapest **$0.765 and $2.385** at Chutes at a 1M window. So the open questions are the geometry — a
1.1T model's cache against 23 GB decides whether the page says it runs at all, and the header is a ranged read off a 361 GB file — and
whether a 25,615-download quantiser is the file to price when unsloth has published none. Worth a run of its own.

### 2026-12-06 · MedGemma 2 26B-A4B is a row, and Bienenelfe 1.1 is out on the runtime its own card names

**`medgemma-2-26b-a4b-q4` is in `data/models.json`.**
[google/medgemma-2-26B-A4B-it](https://huggingface.co/google/medgemma-2-26B-A4B-it) (2026-12-01, 454 likes) is the medical
post-training of Gemma 4 26B-A4B, and the judgement the 2026-12-05 watch left open — a row or an alias — came out a row, on the
precedent the data already holds: Devstral Small 2 24B and Mistral Small 3.2 24B are two rows at one weights figure and one
geometry, as are the two Olmo 3.1 builds. The shape here is the base model's **byte for byte**: the safetensors index counts
**25,805,936,206** parameters, the same count google/gemma-4-26B-A4B-it publishes, and the card says the two share the
architecture "with no base architectural modifications". What differs is the training, what it reads and the terms. **The licence
was the first question and it has an answer**: these weights are under the
[Health AI Developer Foundations terms](https://developers.google.com/health-ai-developer-foundations/terms), not the Apache 2.0
the base model carries. Passing them on is allowed with the terms attached and commercial use is not forbidden outright, but you
must seek health regulatory authorisation where your use needs it, and not use the model in a way that would have a regulator
treat Google as a medical-device manufacturer. Google's own repository is gated behind accepting them, so `config.json` could not
be read from here; [ggml-org's GGUFs](https://huggingface.co/ggml-org/medgemma-2-26B-A4B-it-GGUF) are not gated and carry
everything the row needs. `Q4_K_M` is **17,545,884,832 bytes**, 5.56 bits over the 25,233,142,046 parameters its own tensor table
counts, and the mmproj it publishes at `Q8_0` is **806,408,256 bytes**, which is the projector figure — nine vision rows here
still have none. The cache is Gemma 4 26B-A4B's exactly: `gemma4` on master, `block_count` 30, `head_count_kv` 8 on the 25
windowed layers and 2 on layers 5, 11, 17, 23 and 29, `key_length` 512 against `key_length_swa` 256, `sliding_window` 1024, so
**4,096 bytes a token on the five that grow and 0.377 GB per 8k**, 5.58 GB at the whole 256k window. **One thing in that file is
new here**: those five layers hold `attn_k` and no `attn_v` at all. llama.cpp's `src/models/gemma4.cpp` creates the value
projection as optional and uses the key in its place, and `build_attn` writes both halves of the cache either way, so the missing
tensor saves weights and not cache. Nobody rents it — none of OpenRouter's 464 models, DeepInfra's 415 or Vercel's 531, and
Google serves it from Vertex AI — so it stands in on its base model at `base_model`, which repriced today to **$0.04 and $0.15**
at Chutes, cheapest of 16 endpoints, and carried the base row with it. Artificial Analysis 404s on it.

**Bienenelfe 1.1 is out, on the ruling GigaChat4-37B-A4B and Solar-Open2-250B already hold.**
[Aleph-Alpha/Bienenelfe-1.1-GGUF](https://huggingface.co/Aleph-Alpha/Bienenelfe-1.1-GGUF)'s own card says it plainly: "llama.cpp
can't load Bienenelfe 1.1 until [ggml-org/llama.cpp#32891](https://github.com/ggml-org/llama.cpp/pull/32891) merges; until then,
build llama.cpp from that PR." That PR is **open, not merged** (opened 2026-11-23, read today), and master at `e07f2c6` bears it
out from the other side. The `Q4_K_M` file's header declares `kolibri1`, which master does carry, but the file is not a Kolibri 1:
`attention.kv_source_map` sends layers 9, 14, 34, 39, 44 and 49 to another layer's keys and values, and those six blocks ship
`attn_q` and `attn_output` and **no `attn_k` or `attn_v` at all**. `src/models/kolibri1.cpp` reads neither that key nor any of the
`indexer.*` keys beside it — only `mistral-large4.cpp` reads `kv_source_map` on master — and it creates K and V as required
tensors for all 50 layers, so a stock build stops at `missing tensor 'blk.9.attn_k.weight'`. Re-read it the week #32891 merges:
the figures are all in hand. 50 layers, 40 sliding at a 513-token window and 10 full of which four own a cache, 4 `indexed_attention`
layers at `indexer.top_k` 2048 over 1,024 candidate blocks of 16, `Q4_K_M` at 45,508,762,048 bytes, 262,144 context.

**Three new names, none of them a row.** [black-forest-labs/flung-8b](https://huggingface.co/black-forest-labs/flung-8b)
(2026-12-04, 251 likes) is the lab's first language model and a flow-matching one: `model_type` `flung`, `custom_code`, a
denoising sampler rather than a token loop, and **CC-BY-NC-4.0**. Out on licence and on kind, and nothing runs it here anyway:
master's architecture table has no `flung`, the lab publishes no GGUF, and the one GGUF anybody has is of an abliterated
derivative, uploaded today with no downloads. `inclusionAI/SingVL_S1_27B` (2026-12-01) publishes its own GGUF three days later
but declares `qwen3_5`, 3 likes against 1,148 downloads, and reads as a typed-decision post-training of weights this site
already prices — worth a second look if it gains any following. **Amazon Ergo is out on size**: the feeds name Bedrock, and the
weights are at [Amazon-FMR/Ergo-bf16](https://huggingface.co/Amazon-FMR/Ergo-bf16) (2026-11-27, 140 likes, licence "other",
ungated) rather than under `amazon/`, **1,105,550,933,760 parameters** on an `ergo` architecture, which is about 553 GB at four
bits against the 384 GB this site's roomiest machine holds. MedGemma 2 E4B (7,996,156,490 parameters, the same terms) is the
sibling behind the row added today.

Searched: the queries this file lists, Hugging Face's newest and 7-day trending text-generation feeds, the recent repositories of
thirteen labs by author, both MedGemma repositories with the card, ggml-org's and unsloth's GGUF file lists and the `Q4_K_M`
file's own GGUF header, Google's HAI-DEF terms, llama.cpp master at `e07f2c6` (the architecture table, the model loader,
`src/models/gemma4.cpp` and `src/models/kolibri1.cpp`, and a tree-wide grep for `kv_source_map`), the Bienenelfe GGUF card, header
and tensor table, PR #32891, OpenRouter's whole 464-model list and the Gemma 4 26B-A4B endpoint table, DeepInfra's 415 models,
Vercel AI Gateway's 531, Artificial Analysis under two MedGemma slugs, and a GGUF search for each new name.

### 2026-12-05 · Qwen4-35B-A3B is a row, and a third of its download never enters memory

**`qwen4-35b-a3b-q4` is in `data/models.json`.** [Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) (2026-12-03,
Apache 2.0, 5,060 likes in two days) is the candidate the 2026-12-04 watch named next, and both of the hard parts it listed are
closed. **The weights are two figures, not one.** The row prices
[ggml-org's `Q4_K_M`](https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF), three files totalling **32,897,838,496 bytes**, and
`per_layer_token_embd.weight` is **11,520,258,048** of that at IQ4_NL: a 128 by 160,003,584 n-gram embedding table, the "20B
n-gram embedding" the card names beside its 35B and its 2B MTP head. llama.cpp does not keep it in memory. `--lazy-mode`
defaults to `auto` in
[common/arg.cpp](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/common/arg.cpp), which reads the rows of a
per-layer embedding tensor above 4 GiB from disk on demand "instead of keeping them resident", ggml-org's own card says the
table "is not resident in RAM", and unsloth's
[engram folder](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF) publishes the same table at four precisions and runs it with
`-ot per_layer_token_embd=CPU`. So the file's own tensor table, read today, gives **35,037,607,040 parameters in
21,366,575,616 bytes** resident, 4.88 bits a parameter, which is what the row carries, with the download printed beside it on
the page and a new `lazy_weights` field holding the three figures against each other.

**The cache is two kinds at once and still cheap.** The first file's GGUF header, read today: `general.architecture`
**qwen4exp**, `block_count` 40, `attention.head_count` 16, `head_count_kv` **2**, `key_length` and `value_length` **256**,
`attention.recurrent_layers` false on layers 3, 7, 11 and every fourth to 39 and true on the other 30,
`full_attention_interval` 4, `attention.indexer.head_count` 4, `indexer.key_length` 128, `indexer.top_k` **2048**, and
`attention.compress_ratios` 4 on exactly those ten layers;
[config.json](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/main/config.json) agrees on every line and `layer_types` lists the
same ten `full_attention` layers against 30 `linear_attention`. llama.cpp master registers `qwen4exp` and builds it in
`src/models/qwen4exp.cpp`, and `llama_memory_hybrid_idx` gives the indexer **one key head of 128 over two rows, raw and
pooled, with no V cache**: 512 bytes a token on each of the ten layers above the 2,048 of keys and values. **2,560 bytes a
layer, 25,600 across the model, 0.21 GB per 8k**, 0.84 GB at 32k, and the whole **1M window costs 26.84 GB**, which the
weights are passed at about 835,000 tokens. The 30 Gated DeltaNet layers hold about 0.07 GB of fixed state between them.
**Price is an exact match for once**: OpenRouter lists nine endpoints for these weights, cheapest **$0.03 in and $0.18 out** at
PrimeIntellect at the full 1M window, with Alibaba's own at $0.06 and $0.36. Artificial Analysis scores it **24.71 on
Intelligence Index v5.0.2**. It reads images and video, and ggml-org publishes a **Q8_0 mmproj of 614,194,208 bytes**, which the
row prices as the projector.

**Two new names, both with GGUFs and both wanting a read.**
[google/medgemma-2-26B-A4B-it](https://huggingface.co/google/medgemma-2-26B-A4B-it) (2026-12-01, 333 likes) is
25,805,936,206 parameters on the `gemma4` architecture this site already prices, with
[ggml-org](https://huggingface.co/ggml-org/medgemma-2-26B-A4B-it-GGUF) and unsloth GGUFs from 2026-12-02, and an E4B build
beside it. Its licence is **"other"**, Google's Health AI terms rather than the Gemma licence, so the first question is what
they permit; the second is whether a medical post-training of a model already here is a row or an alias, since the Gemma 4
26B-A4B row is 25.2B at 16.90 GB. [LumineResearch/Lumine2](https://huggingface.co/LumineResearch/Lumine2) (2026-12-02, 396
likes, Apache 2.0) is 9,653,104,368 parameters on `Qwen3_5ForConditionalGeneration`, the same total as the Qwen3.5 9B row here,
so the read is whether it is those weights with a vision tower on top or a model of its own; its GGUFs are third-party only.

**The rest of both feeds is Qwen4.** Abliterations, uncensored builds, MLX and FP8 re-uploads, a pruned
`Qwen4-29B-A3B`, a looped variant, DFlash2 drafts, Strata and Basalt finetunes, `bartowski/Qwen4-35B-A3B-GGUF`, and Qwen's own
FP8 build. Beside those, Inkling 2 Mini, Ergo and Gemma 4 E4B derivatives and MiniCPM5-15B conversions.
`black-forest-labs/flung-8b` holds its cc-by-nc ruling, and Xing4.1-Preview, KLM-1.6-Chat, RightNow-Mini, LuceLoop-26B-Fast,
Solar-Open2-250B, EKA-1 and Ergo hold theirs.

Searched: the queries this file lists, Hugging Face's newest and trending feeds and a GGUF search for each new name, the Qwen
repository with its card, config and safetensors index, the ggml-org and unsloth GGUF file lists with their READMEs and the
`Q4_K_M` files' own headers and tensor tables, llama.cpp master's architecture table, model loader, KV-cache and hybrid-indexer
sources and `common/arg.cpp`, OpenRouter's whole 464-model list and the Qwen4-35B-A3B endpoint table, Artificial Analysis's
Qwen4-35B-A3B page, and the medgemma-2 and Lumine2 repositories.

### 2026-12-04 · MiniCPM5-15B-A2.5B is a row, and Qwen4-35B-A3B is the name that beats everything else in the queue

**`minicpm5-15b-a2.5b-q4` is in `data/models.json`.** [MiniCPM5-15B-A2.5B](https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B)
(2026-11-18, Apache 2.0, 652 likes) is the candidate the 2026-12-03 watch named next, and all three of the fields it left open
are closed today. **Active parameters**: the card's own Model Information table says **15B in total and 2.5B activated**, from
16 of 160 routed experts plus one shared, with layer 0 a dense feed-forward block and layers 1 to 27 the mixture; the
safetensors index totals **15,002,556,640**. Artificial Analysis's page says 2.8B, so the row carries the card's figure, says
so and names the other. **The window**: the GGUF states the same ceiling as the config, `context_length` **524288** against
`max_position_embeddings` 524288, and openbmb's own vLLM and SGLang commands both start at 524,288 with no position scaling, so
the row prices 512k with nothing to qualify. **Price**: nobody sells it. No endpoint among OpenRouter's 474 models, DeepInfra's
415 or Vercel AI Gateway's 530, and the one provider Artificial Analysis records is openbmb's own platform at **$0.00 in and
$0.00 out**, a free tier rather than a price. So the row stands in on **Qwen3.5 9B at nearest size**, 9.65B against 15B,
**re-read today and unmoved** at $0.0425 and $0.0625 at PrimeIntellect, cheapest of 10 endpoints, so no reprice carried. Qwen3
14B is nearer on the total at 14.77B and is dense, which is the reading the Mellum2.1 row already takes at the same 2.5B active.

**The weights, the cache and the runtime are the file's own.** The row prices **`MiniCPM5-15B-A2.5B-Q4_K_M.gguf`,
9,115,883,936 bytes**, 4.86 bits a parameter, against Q8_0 at 15.97 GB and BF16 at 30.03 GB in
[the same repository](https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B-GGUF). That file's own GGUF header, read today:
`general.architecture` **minicpm5_moe**, `block_count` 28, `attention.head_count` 32, `head_count_kv` **2**,
`attention.key_length` and `value_length` 128, `expert_count` 160, `expert_used_count` 16, `expert_shared_count` 1,
`leading_dense_block_count` 1, and **no sliding-window key at all**, which
[config.json](https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B/raw/main/config.json) agrees with on every line. So all 28
layers grow with the context at 1,024 bytes a layer, **28,672 bytes a token, 0.235 GB per 8k**: 0.94 GB at 32k against 9.12 GB
of weights, and **15.03 GB at the full 512k window**, which the weights are passed at about 318,000 tokens. The runtime answer
is clean for once: llama.cpp master registers `minicpm5_moe` in
[llama-arch.cpp](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/src/llama-arch.cpp) and builds it in
[src/models/minicpm5-moe.cpp](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/src/models/minicpm5-moe.cpp), both
read today, and openbmb's own GGUF card points at official llama.cpp b12847 or later with no fork, the opposite of the Raon-1
nano position. Apache 2.0 over the weights, and Artificial Analysis lists it text only.

**[Qwen/Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) is the next run, and it is the biggest release this watch has
recorded.** Out 2026-12-03, Apache 2.0, **3,981 likes in a day**, with `ggml-org`, `unsloth` and `bartowski` all publishing
GGUFs and the newest feed carrying dozens of derivatives. The figures already read: **56,823,261,843 parameters** in the
safetensors index, which the name does not say, 40 layers, and
[ggml-org's `Q4_K_M`](https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF) at **32,897,838,496 bytes** over three shards, well
inside the 384 GB here. The first shard's GGUF header, read today, declares **`qwen4exp`**, which **is on llama.cpp master**,
with `block_count` 40, `head_count_kv` 2 by a **256-wide** head, `full_attention_interval` 4 and an
`attention.recurrent_layers` list of 30 recurrent layers to **10 full-attention ones**, so only a quarter of the model holds a
growing cache. Two things make it a run of its own rather than a line here. It carries a **DeepSeek-style indexer** on the full
layers, `attention.indexer.head_count` 4, `indexer.key_length` 128, `indexer.top_k` **2048** and
`attention.compress_ratios` of 4 on exactly those 10 layers, so the cache is two kinds at once, the shape that has held
Whittle-Next-27B-A3B back. And it is **multimodal**: `Qwen4MoeForConditionalGeneration` with a 27-layer vision tower, an
`mmproj` of its own in both GGUF repositories, and a separate MTP head, so the row wants the `vision` field and a projector
figure. `context_length` is **1048576**, longer than anything priced here.

**Three more names written down, all of them short of a runtime.**
[black-forest-labs/flung-8b](https://huggingface.co/black-forest-labs/flung-8b) (2026-12-04, 89 likes) is 9,032,087,168
parameters on a `flung` architecture with `custom_code`, no GGUF, and **cc-by-nc-4.0**, which forbids commercial use.
[obitresearch/Obit-Mallard-1.0-27B](https://huggingface.co/obitresearch/Obit-Mallard-1.0-27B) (2026-11-30, Apache 2.0) is
26,971,332,096 parameters on a `mallard` architecture, and
[webbrain-one/WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B) (2026-11-29, MIT) is
16,266,170,112 on `looped_bailing_moe`; master's table has neither name, and carries `bailingmoe`, `bailingmoe2` and
`bailingmoe3` but no looped variant. **One thing moved for an older candidate**: master now carries **`kolibri1`**, the family
the Kolibri 1 entries have been waiting on since 2026-10-12, which is worth re-reading against Aleph-Alpha/Bienenelfe-1.1's
`kolibri1_1` before that run starts. The rest of both feeds is Qwen4-35B-A3B abliterations, quantisations, MLX re-uploads and
steering matrices, MiniCPM5-15B OpenVINO and EXL3 conversions, Ergo and Inkling 2 Mini derivatives, and
`Cold-ServeLabs/Kessan-15B-A2.5B-GGUF`, a one-like repackaging of the row added today. Xing4.1-Preview, KLM-1.6-Chat,
RightNow-Mini, LuceLoop-26B-Fast and Solar-Open2-250B hold their earlier rulings.

Searched: the queries this file lists, Hugging Face's newest and trending text-generation feeds, the openbmb repositories with
the card, the config, the GGUF file list and the `Q4_K_M` file's own header, the DSpark and MLX repositories, llama.cpp master's
architecture table and `src/models` tree, OpenRouter's whole 474-model list and the Qwen3.5 9B endpoint table, DeepInfra's 415
models, Vercel AI Gateway's 530, Artificial Analysis's MiniCPM5-15B-A2.5B page and its provider page, the Qwen4-35B-A3B
repository with its config and the ggml-org and unsloth GGUF file lists and header, and the metadata of each new name in the
feeds.

### 2026-12-03 · Raon-1 mini is a row, and llama.cpp carries its architecture where its own card still points at a fork

**`raon-1-mini-q4` is in `data/models.json`.** [Raon-1-mini](https://huggingface.co/KRAFTON/Raon-1-mini) (2026-11-24, Apache 2.0,
204 likes) is the name the 2026-11-25 watch queued, and all three of the fields it left open are closed today.
**Active parameters**: the card's own specification table says **28.8B total and 4.3B activated** a token, from 6 of 128 routed
experts plus one shared, and calls the model 30B-A4B; the safetensors index totals **28,783,231,202**, most of it F8_E4M3.
**Licence**: Apache 2.0 over the weights, the configuration and the related components, which the card says covers commercial
use, with KRAFTON's training data, training methods, undistributed software and its own playground and hosted API carved out
under separate terms. So the field reads Apache 2.0 and the page says what is excluded, which matters here the way it did for
EXAONE 4.5 33B. **Price**: nobody rents it. No endpoint for it among OpenRouter's 468 models, DeepInfra's 413 or Vercel AI
Gateway's 529, and KRAFTON's own playground is free for a limited time and publishes no price per token, which is the nano row's
position too. So the row stands in on **GLM-4.7-Flash at nearest size**, 31.22B with 3B active against 28.78B with 4.3B,
**re-read today and unmoved**: $0.0605 and $0.40 at Cloudflare, the one active endpoint. Artificial Analysis has not placed it,
three 404s.

**The weights and the cache are the file's own.** The row prices **`raon-1-mini-Q4_K_M.gguf`, 19,686,485,760 bytes**, 5.47 bits a
parameter, against IQ4_XS at 16.21 GB, Q5_K_M at 22.18, Q6_K at 25.84 and Q8_0 at 30.69 in
[the same repository](https://huggingface.co/KRAFTON/Raon-1-mini-gguf), beside a 0.73 GB DFlash2 draft model for speculative
decoding that is a second download and is not priced. That file's own GGUF header, read today: `general.architecture` **raon1**,
`block_count` 25, `attention.head_count` 40, `head_count_kv` **1 on layers 3, 7, 11, 15, 19, 23 and 24 and 0 on the other 18**,
`attention.kv_lora_rank` 512, `rope.dimension_count` 64, `attention.key_length` 576, `context_length` 262144, which
[config.json](https://huggingface.co/KRAFTON/Raon-1-mini/raw/main/config.json) agrees with at `max_position_embeddings` and at
`rda_config.mla_layers` [4, 8, 12, 16, 20, 24, 25] one-indexed. So 7 latent-attention layers cache 1,152 bytes a token and 18
Raon Delta Attention layers hold a state of a fixed size: **8,064 bytes a token, 0.066 GB per 8k**, and the whole 256k window
costs about 2.11 GB, which is the **2.0 GiB** KRAFTON's own memory table states. 19.69 GB of weights and 2.11 GB of cache is
21.8 GB, so a 24 GB card holds this model at the longest context it takes.

**The runtime answer is the other way round from the card.** KRAFTON's GGUF card, last changed 2026-11-27, says to build from the
company's own `raon-1-mini` branch and that upstream support is pending. Master has it:
[llama-arch.cpp](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/src/llama-arch.cpp) maps `LLM_ARCH_RAON1_MINI` to
the string **raon1**, which is what this file declares, `llama-model.cpp` returns `llama_model_raon1_mini`, and
[src/models/raon1-mini.cpp](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/src/models/raon1-mini.cpp) builds the
graph, all read today. **The nano is not there.** The `raon-1-nano-q4` row prices a file whose header says `raon1nano`, master's
architecture table has no such name, and KRAFTON's nano GGUF card says those files were converted with the company's
`raon-1-nano` branch. That is the ruling that keeps GigaChat4-37B-A4B and Solar-Open2-250B out of the data, and it is a backlog
line in LOG.md now rather than a quiet difference between two rows of the same family.

**Two names the feeds carry that this watch never wrote down, and both beat the queue.**
[openbmb/MiniCPM5-15B-A2.5B](https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B) (2026-11-18, Apache 2.0, 252 likes) is the
successor to the MiniCPM5 2B row here, **15,002,556,640 parameters** in bfloat16, and openbmb publishes
[its own GGUFs](https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B-GGUF): `Q4_K_M` **9,115,883,936 bytes**, 4.86 bits a parameter,
with Q8_0 at 15.97 GB and BF16 at 30.03 GB. `minicpm5_moe` is on llama.cpp master, and the cache needs no GGUF read:
[config.json](https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B/raw/main/config.json) is 28 layers, `num_key_value_heads` 2 by a
128-wide head and no window of any kind, so every layer grows, 1,024 bytes a layer and **28,672 bytes a token, 0.235 GB per 8k**,
with `max_position_embeddings` **524,288**. Open: the active-parameter count off the card, whether the GGUF states the same
window, and the price. **The best-sourced candidate on this list.**
[Aleph-Alpha/Bienenelfe-1.1](https://huggingface.co/Aleph-Alpha/Bienenelfe-1.1) (2026-11-20, Apache 2.0, 165 likes) is
**75,112,665,344 parameters** on a `kolibri1_1` architecture, which is the Kolibri 1 family this watch has had waiting since
2026-10-12, and Aleph-Alpha publishes [its own GGUFs](https://huggingface.co/Aleph-Alpha/Bienenelfe-1.1-GGUF), 86,934 downloads,
`Q4_K_M` at 45,508,762,048 bytes. Its cache is the hard kind: `layer_types` interleaves sliding attention with four
`indexed_attention` layers over a 16,384-slot pool at `index_topk` 2048, and `kv_source_layers` has layers reading other layers'
keys and values, so the number of distinct caches is not the number of layers. Readable, but a run of its own.

**The rest of the feeds is names already ruled on or not a model.** `soketlabs/EKA-1` (26.3B, Apache 2.0) ships `custom_code` and
no GGUF anywhere; `allenai/DR-Tulu2-4B` (4.54B, Apache 2.0) is a deep-research post-training with a bartowski GGUF and a
predecessor this site does not price; `Akahsizrr/voltron-1.1-mini` (1.99B) is licensed "other"; `Ex0bit/Inkblot-2-mini` counts
26,388,646,440 parameters, which is the Inkling 2 Mini row's own total, so it is that model under a second name;
`inclusionAI/Qwen3.8-27B-UBTree` is 1.84B of adapter rather than a model; and `joebos/Second-1.1` arrived today at 0.8B, 2B and 4B
from a publisher with no downloads yet. Beside those, Flint 1.1 abliterations, Ergo re-quantisations, Inkling 2 Mini
derivatives, MLX re-uploads and Qwen3.8-27B finetunes. KLM-1.6-Chat, RightNow-Mini, Xing4.1-Preview and LuceLoop-26B-Fast hold
their 2026-12-02 rulings.

Searched: the queries this file lists, Hugging Face's newest and trending text-generation feeds, both KRAFTON repositories with
the card, the config and the `Q4_K_M` file's own GGUF header, the nano GGUF card and the nano file's header, llama.cpp master's
architecture table, model loader and `src/models` tree, OpenRouter's whole 468-model list and the GLM-4.7-Flash endpoint table,
DeepInfra's 413 models, Vercel AI Gateway's 529, Artificial Analysis under three Raon slugs, the openbmb and Aleph-Alpha
repositories with their configs and GGUF file lists, and a GGUF search for each new name.

### 2026-12-02 · Flint 1.1 is a row the day it came out, and Solar-Open2-250B is out on its runtime

**`flint-v1.1-40b-a2.5b-q4` is in `data/models.json`.** [flint-v1.1](https://huggingface.co/RecursiveSI/flint-v1.1) (2026-12-02,
Apache 2.0, 37 likes) is Recursive's second Flint release, and [ggml-org published the GGUFs](https://huggingface.co/ggml-org/Flint-v1.1-GGUF)
the same day, which settles the runtime question before it is asked: `flint` is one of the 185 architectures on llama.cpp master's
own table. The card is a full specification sheet. **39.79B parameters**, which is the GGUF's own `general.total` of
**39,785,287,456** and the 79,570,574,912 bytes of the BF16 safetensors index at two bytes a parameter, with **about 2.5B active**
a token on a 6-of-256 route plus a shared expert; the card says that figure counts the output head and excludes the input
embedding matrix, and puts the active body alone at about 2.2B. The row prices **`Flint-v1.1-Q4_K_M.gguf`, 23,387,911,136 bytes**,
4.70 bits a parameter, against NVFP4 at 22.62 GB, Q8_0 at 42.35 GB and BF16 at 79.63 GB in the same repository. **The cache is the
same geometry as Flint's**, read off that file's own GGUF header today: `block_count` 49, `head_count_kv` 4 by a 128-wide head,
`attention.sliding_window` **513** and an `attention.sliding_window_pattern` of 35 windowed layers to 14 full, which
[config.json](https://huggingface.co/RecursiveSI/flint-v1.1/raw/main/config.json) lists the same way in `layer_types`. So a token
costs 2,048 bytes in any layer holding it, 28,672 across the 14 that grow, 0.27 GB per 8k, and the whole 256k window comes to
about 7.6 GB against 23.39 GB of weights: the download decides the machine and the context is nearly free. **Nobody sells it.**
OpenRouter's 464 models carry one Flint endpoint, `recursive/flint-v1.0:free` at zero; Vercel's AI Gateway carries
`recursive/flint-v1.0` at zero too; DeepInfra has none; Recursive's own documentation points at a free tier and publishes no price
list; and Artificial Analysis has no page for either Flint. So the price stands in on Qwen3.6 35B-A3B at nearest size, the same row
Flint borrows, **re-read today and unmoved**: $0.05 and $0.70 at Darkbloom, cheapest of 12 active endpoints, so no reprice carried.
Both Flint rows stay `current`, the way Bonsai 2 and 2.5 do, because `generation: legacy` still wants the work the LOG backlog
describes and neither Flint is scored.

**Solar-Open2-250B is out, and not on size.** [upstage/Solar-Open2-250B](https://huggingface.co/upstage/Solar-Open2-250B) is
250,287,810,304 parameters, 48 layers interleaving one softmax-attention layer with three linear-attention ones, 320 experts with
8 per token, and the IQ4_XS the 2026-12-01 watch found is **136,236,466,304 bytes** over four shards, 4.35 bits a parameter, well
inside the 384 GB here. The blocker is what loads it. The quantiser's own card is explicit: the files declare
`general.architecture` **solar-open2**, a stock llama.cpp build fails with `unknown model architecture`, and the repository ships a
951-line patch across 11 files to be built by hand, with
[an open feature request](https://github.com/ggml-org/llama.cpp/issues/26115) and no pull request. Master's architecture table
confirms it from this end: **no solar architecture at all**, of any version. The Apple side is the same shape —
[TensorFold's MLX 4-bit](https://huggingface.co/TensorFold/Solar-Open2-250B-MLX-4bit) is 140,883,768,096 bytes of safetensors and
ships `solar_open2.py` beside an `install_omlx_solar_open2_patch.sh`, so stock mlx-lm does not load it either. That is the ruling
GigaChat4-37B-A4B, Maxwell-V1-Flash, Tencent Hy4-flash and Param2 already hold. Worth re-reading the week the architecture lands
on master, because the weights fit and the cache would be cheap: only 12 of the 48 layers hold a growing KV cache.

**Three names in the feeds wanted writing down.** [MinimaLabs/KLM-1.6-Chat](https://huggingface.co/MinimaLabs/KLM-1.6-Chat)
(2026-11-28, Apache 2.0, 46 likes) is a hybrid gated-deltanet small model on a `klm` architecture with `custom_code` and no GGUF
anywhere, so it wants a quantiser and an architecture on master.
[RightNowAI/RightNow-Mini](https://huggingface.co/RightNowAI/RightNow-Mini) (2026-12-01, Apache 2.0, 42 likes) is a
speculative-decoding coding mixture of experts publishing no GGUF yet and no parameter count in its metadata.
[Lucebox/LuceLoop-26B-Fast-GGUF](https://huggingface.co/Lucebox/LuceLoop-26B-Fast-GGUF) (2026-11-23, Apache 2.0, 33,965 downloads)
is the interesting one of the three: an `inkling2_loop` build of 26,070,385,152 parameters in 15.03 GB of files, close to but not
the same as the Inkling 2 Mini row's 26.39B at 17.63 GB, so it is either an alias of those weights or a row of its own, and which
one takes a read of its card. The rest of the newest and trending feeds is names already ruled on: Ergo re-quantisations and
finetunes, GigaChat4-37B-A4B finetunes, Inkling 2 Mini derivatives, Gemma 4 and Qwen3.5 LoRAs, OpenVINO LFM2.5 builds and a batch
of `gergei` re-uploads of ERNIE-5.5-Flash-Preview, LongCat, Kimi K3.1 Pro and DeepSeek V4.1-Flash.

Searched: the queries this file lists, Hugging Face's newest and trending text-generation feeds, the Solar-Open2 name across all 28
repositories that carry it, the upstage config, the prometheusAIR card and the TensorFold MLX file tree, llama.cpp master's whole
architecture table, both Flint repositories, the Flint card and config, the `Q4_K_M` file's own GGUF header, OpenRouter's whole
464-model list and the Qwen3.6 35B-A3B endpoint table, DeepInfra's 169 models, Vercel AI Gateway's 526, Recursive's documentation,
and Artificial Analysis for Flint under two slugs.

### 2026-12-01 · Trinity Large Thinking is a row, and three names in the feeds had never been written down here

**`trinity-large-thinking-q4` is in `data/models.json`.** [Trinity-Large-Thinking](https://huggingface.co/arcee-ai/Trinity-Large-Thinking)
(2026-04-01, OpenMDW 1.1, 192 likes) is Arcee AI's 398B sparse mixture of experts, the candidate the family pass named next on
2026-11-28. The safetensors index counts **398,635,286,016** parameters and the card puts **about 13B** of them active a token, a
4-of-256 route with one shared expert and six leading dense layers. [Arcee's own GGUFs](https://huggingface.co/arcee-ai/Trinity-Large-Thinking-GGUF)
publish 28 quantisations and the row prices `Q4_K_M`, **241,848,238,432 bytes** over seven shards, 4.85 bits a parameter, with
IQ1_S at 81.22 GB and Q8_0 at 423.68 GB the two ends of the range. **The cache geometry is the first shard's own GGUF metadata,
read today**: `general.architecture` **afmoe**, `block_count` 60, `attention.head_count` 48 and `head_count_kv` 8 over
`embedding_length` 3072, `key_length` and `value_length` 128, `context_length` 262144, `attention.sliding_window` **4096** and no
sliding-window pattern key at all. The split comes from llama.cpp itself: its afmoe loader calls `load_swa_pattern(ml, 4)`
([src/models/afmoe.cpp](https://github.com/ggml-org/llama.cpp/blob/master/src/models/afmoe.cpp)), three windowed layers to every
full one, so 15 of the 60 grow with the context and 45 stop at 4,096 tokens, and
[config.json](https://huggingface.co/arcee-ai/Trinity-Large-Thinking/raw/main/config.json) lists the same split layer by layer in
`layer_types`. That is **1.258 GB per 8k** and 16.86 GB at the full window against 241.85 GB of weights, so the download is what
decides the hardware and only the two 512GB Mac Studios hold it. The publisher's card says stock llama.cpp loads it from **b7061**.
**The window is where the sources part**: the config and the file both count **262,144**, and the model card, the Arcee docs page
and Artificial Analysis all say 512k, so the row prices 256k and says why. **Nobody rents it.** Its
[OpenRouter record](https://openrouter.ai/arcee-ai/trinity-large-thinking) is live with an empty endpoint list and reads "no
provider has served this model since October 26, 2026"; its
[Artificial Analysis page](https://artificialanalysis.ai/models/trinity-large-thinking) lists it unscored at 399B, 13B active and
512k, and says it is not available through any provider they benchmark; Arcee's own
[price list](https://docs.arcee.ai/get-started/pricing.md) sells six models from other labs and none of its own; and there is no
Trinity in Chutes's catalogue, DeepInfra's, Novita's or the 520 on Vercel's AI Gateway. So the price stands in on MiniMax M3.1
Flash at nearest size, 428B against 398.64B, and **that row's own price had moved on today's re-read**: $0.075 and $0.30 at
Inferact vLLM, cheapest of 11 active endpoints, against the $0.135 and $0.54 Relace was cheapest at on 2026-10-29.

**Three names in the feeds had no record here, and all three are out for now.**
[Amazon-FMR/Ergo](https://huggingface.co/Amazon-FMR/Ergo) (2026-11-23, 337 likes, Amazon's own open-weight licence) is
**1,105,550,933,760** parameters on an `ergo` architecture with no GGUF anywhere: four-bit would be about 660 GB against the 384 GB
the roomiest machine here addresses, so it is out on size whatever the runtime does.
[InfiX-ai/InfiX-V1-base](https://huggingface.co/InfiX-ai/InfiX-V1-base) (2026-11-20, 1,001 likes, MIT) is **210,619,581,312**
parameters, which four-bit would fit, but it is a base checkpoint, publishes no GGUF, has none anywhere else, and master carries no
`infix_v1`. [Param2-17B-A2.4B-Thinking](https://huggingface.co/bharatgenai/Param2-17B-A2.4B-Thinking) (2026-02-16, Apache 2.0,
**17,151,125,376** parameters, 64 experts and 6 per token) is the family-pass shape rather than a new release and would fit
everything here, but `param2moe` is not on master and the best-filled community GGUF ships a `scripts/patch_llama_cpp.py` beside
its one `Q4_K_M` file, which is the ruling Maxwell-V1-Flash and Tencent Hy4-flash already hold. The rest of the newest and trending
feeds is finetunes and re-quantisations of names already ruled on: Inkling 2 Mini derivatives, Ternary Bonsai 2.5 re-uploads,
Gemma 4 31B and Qwen3.8 27B rebuilds, a LuneLight 31B, an LFM3 `voltron-1.1-mini` at 1.99B.

**Solar-Open2-250B has GGUFs now**, which is the blocker the 2026-11-28 entry gave it:
[prometheusAIR](https://huggingface.co/prometheusAIR/Solar-Open2-250B-GGUF) publishes IQ1_M at 60.45 GB, Q2_K at 95.43 GB, IQ4_XS
at **136.24 GB** and Q6_K at 205.55 GB, all inside 384 GB. What it wants before it can be a row is what architecture those files
declare, since `solar_open2` is the config's `model_type` and master's table has no solar entry at all. **It is the candidate
next**, with **Raon-1-mini** still queued from 2026-11-25 (28,783,231,202 parameters, 128 experts, Apache 2.0).

Searched: the queries this file lists, Hugging Face's newest text-generation and newest image-text-to-text feeds and the trending
feed, a December release roundup, OpenRouter's whole 470-model list and the Trinity model and endpoint records, the endpoint table
for MiniMax M3.1 Flash, Chutes, DeepInfra, Novita and Vercel AI Gateway catalogues, Arcee's own docs, pricing page and API model
list, both Trinity repositories, the config and the licence, the Artificial Analysis model and provider pages, llama.cpp master's
architecture table, hparams and afmoe loader, the Ergo, InfiX, Param2 and Solar-Open2 repositories, and the `Q4_K_M` file's own
GGUF header.

### 2026-11-30 · Hermes 4.3 36B is a row, and two names in the trending feed had never been written down here

**`hermes-4.3-36b-q4` is in `data/models.json`.** [Hermes-4.3-36B](https://huggingface.co/NousResearch/Hermes-4.3-36B)
(Apache 2.0, 333 likes) is Nous Research's hybrid reasoning model on ByteDance's Seed-OSS 36B base, the candidate the
family pass named next on 2026-11-28. Dense: the safetensors index and the GGUF's own `general.total` both count
**36,151,104,512** parameters. [NousResearch's own GGUFs](https://huggingface.co/NousResearch/Hermes-4.3-36B-GGUF)
publish six files and the row prices `Q4_K_M`, **21,762,145,216 bytes**, 4.82 bits a parameter, with Q3_K_M, Q5_K_M,
Q6_K, Q8_0 and the f16 original beside it. **The cache geometry is that file's own GGUF metadata, read today**:
`general.architecture` **seed_oss**, `block_count` 64, `attention.head_count` 80 and `head_count_kv` 8 over
`embedding_length` 5120 for a 128-wide head, `key_length` and `value_length` 128, and **no sliding-window key at all**,
so every layer caches the whole context at 4,096 bytes a token and 262,144 across the model: **2.147 GB per 8k**,
8.59 GB at 32k and 137.44 GB at the full window against 21.76 GB of weights. That is the page's point — the cache
passes the weights at about 83,000 tokens — and the window is not in doubt for once:
[config.json](https://huggingface.co/NousResearch/Hermes-4.3-36B/raw/main/config.json) states
`max_position_embeddings` 524288 with `rope_scaling` of `rope_type` default, and the file counts the same 524,288.
`seed_oss` is on llama.cpp master at `src/llama-arch.cpp`, so the file loads with no patch. **Nobody rents it**: no
Hermes 4.3 among OpenRouter's 469 models, none among the 492 chutes Chutes publishes or the 370-odd models on
[Nous's own portal](https://portal.nousresearch.com/), the two providers the card names, and Artificial Analysis has
no page for it — the leaderboard carries Hermes 3 and Hermes 4 and nothing newer. It does carry the base model, as
[Seed-OSS-36B-Instruct](https://artificialanalysis.ai/models/seed-oss-36b-instruct), unscored, 36.2B, 512,000 tokens,
Apache 2.0, with **SiliconFlow as its one host at $0.21 and $0.57**, which is what the row's price stands in on, on a
`base_model` basis and a `stand_in_hosted` of its own since no row here prices it. The card's own table puts the build
within two points of Hermes 4 70B on everything but SimpleQA, where it is 12 behind.

**Nothing new came out since yesterday**, and the trending feed turned up the first two names this watch has no record
of at all. [XingChen-AGI/Xing4.1-Preview](https://huggingface.co/XingChen-AGI/Xing4.1-Preview) (2026-11-25, 1,061
likes, Apache 2.0) is **286,548,019,456** parameters, which at four bits would land inside the 384 GB the roomiest
machine here addresses, and it is **blocked on a quantisation**: its own repository publishes no GGUF, a search finds
none anywhere, and llama.cpp master carries `xing4_0` and no `xing4_1`, so there is nothing yet to say whether the
older converter reads it. Worth re-reading the week a GGUF appears.
[stepfun-ai/Step-5-Preview](https://huggingface.co/stepfun-ai/Step-5-Preview) (2026-09-20, licence "other") is
**604,339,504,832** parameters shipped in FP8, and four community GGUFs exist; the best-downloaded,
[L-Alchemyst/Step-5-Preview-GGUF](https://huggingface.co/L-Alchemyst/Step-5-Preview-GGUF), is `step5` architecture at
`IQ4_KS` 332.97 GB and `IQ3_KS` 248.79 GB, both inside 384 GB. **It is out on two counts**: master's architecture
table has `step35` and no `step5`, and `IQ4_KS` and `IQ3_KS` are ik_llama.cpp types that `ggml.h` does not define —
the quantiser's own imatrix path says `IkLlamaCPP` — so the files run in nothing you can install, the ruling
Maxwell-V1-Flash and Tencent Hy4-flash already hold. The rest of the newest and trending feeds is finetunes and
re-quantisations of names already ruled on: Inkling 2 Mini derivatives, a Ternary Bonsai 2.5 re-upload, a Mellum2.1
v0.2.0, Spark-X2.6 4B re-uploads and abliterated Qwen3.8 27Bs. **Trinity-Large-Thinking is the candidate next** and
its architecture is not a blocker: `afmoe` is on llama.cpp master. **Raon-1-mini stays queued** from 2026-11-25.

Searched: the queries this file lists, Hugging Face's newest text-generation and newest image-text-to-text feeds and
the trending feed, a November release roundup, OpenRouter's whole 469-model list for a Hermes or Seed-OSS endpoint,
the whole Chutes catalogue, Nous Research's own portal price list, both Hermes repositories and the base model's
config, the Artificial Analysis leaderboard for a Hermes page and the Seed-OSS-36B-Instruct model and provider pages,
llama.cpp master's architecture table and `ggml.h` type list, the Xing4.1 and Step-5 repositories and a GGUF search
for both, and the `Q4_K_M` file's own GGUF header.

### 2026-11-29 · Apriel 1.6 15B Thinker is a row, and the window its own file states is twice the one anybody serves

**`apriel-1.6-15b-thinker-q4` is in `data/models.json`.** [Apriel-1.6-15b-Thinker](https://huggingface.co/ServiceNow-AI/Apriel-1.6-15b-Thinker)
(MIT, 308 likes) is ServiceNow's multimodal reasoning model and the candidate the family pass named next. Dense: the safetensors index reports
**14,863,859,712** parameters, which the card and Artificial Analysis both round to 15B, and the 0.43B of difference from the GGUF's own count is the
vision tower the projector carries. [ServiceNow's own GGUF](https://huggingface.co/ServiceNow-AI/Apriel-1.6-15b-Thinker-GGUF) is one file,
`Q4_K_M` **8,785,478,848 bytes**, 4.87 bits against the 14,428,902,400 parameters it counts, with `mmproj-Apriel-1.6-15b-Thinker-f16.gguf` at
**870,070,272** beside it. **The cache geometry is that file's own GGUF metadata, read today**: `general.architecture` **llama**, `block_count` 48,
`attention.head_count` 32 and `head_count_kv` 8 over `embedding_length` 5120 for a 128-wide head, `key_length` and `value_length` 128, and **no
sliding-window key at all**, so every layer caches the whole context at 4,096 bytes a token and 196,608 across the model: **1.611 GB per 8k**, 6.44 GB
at 32k and 25.77 GB at 128k against 8.79 GB of weights.
[config.json](https://huggingface.co/ServiceNow-AI/Apriel-1.6-15b-Thinker/raw/main/config.json) agrees on all of them, with `text_config.model_type`
mistral and a pixtral `vision_config`, so stock llama.cpp loads both files and the card's own command is `llama-cli` with `--mmproj`. **The window is
where the sources part.** The config and the file both count **262,400** token positions; ServiceNow's own vLLM command in the card runs it at
`--max-model-len 131072`, its [Artificial Analysis page](https://artificialanalysis.ai/models/apriel-v1-6-15b-thinker) lists `contextWindowTokens`
128000 and [Together AI](https://www.together.ai/models/apriel-1-6-15b-thinker) prints 128K with no endpoint live, so the row prices 128k and says why.
The card's long-context score is 50 with dual chunk attention enabled and 36 without. **Nobody rents it**: no Apriel among OpenRouter's 475 models and
`hosts` empty on the Artificial Analysis record, which also carries `intelligenceIndex` null, `parameters` 15 and `licenseName` MIT, so the score is
null and the price stands in on Qwen3.5 9B at nearest size. That row's own price had moved on today's re-read, **$0.0425 and $0.0625** at
PrimeIntellect's flex tier, cheapest of 10 active endpoints on both against the $0.08 and $0.12 DeepInfra was cheapest at on 2026-11-21, and the
reprice carried to the three rows that borrow it. The card's headline **57 on the Artificial Analysis index** is cited at index **v3.0**; the index
read today is **v5.0.2**, which is the version the backlog's index item should move to rather than the v5.0.1 `superseded_by` still names.

**Nothing new came out since yesterday.** The newest text-generation feed is finetunes and re-quantisations hours old (`trymirai`'s Qwen3.8-27B and
Qwen3.5-9B vision builds, `flintglass/PrismParse`, NVFP4 conversions of Hy4-flash and Qwen3.8 27B, Gemma 4 31B requantisations), and the trending feed
is the same names as yesterday: Inkling 2 Mini and its derivatives, Ternary Bonsai 2.5, Sulphur-3, ERNIE-5.5-Flash-Preview, GigaChat4, Raon-1-mini,
Kolibri 1.1, LingSante-3.1-flash, SenseNova-Loop-9B, DeepSeek V4.1-Flash and MemT-1.0-Pro, every one of them ruled on or queued already. A November
roundup search turned up nothing this site has not seen. **Hermes-4.3-36B is the candidate next**, and **Raon-1-mini stays queued** from 2026-11-25.

Searched: the queries this file lists, Hugging Face's newest text-generation and newest image-text-to-text feeds and the trending feed, a November
release roundup, OpenRouter's whole 475-model list for an Apriel, ServiceNow or Pixtral endpoint and its endpoint tables for Qwen3.5 9B, Qwen3 14B,
Ministral 3 14B, Mistral Small 3.2 24B and Pixtral 12B, both Apriel repositories and the base model's config, the Apriel page at Artificial Analysis
and Together AI, and the `Q4_K_M` file's own GGUF header.

### 2026-11-28 · EXAONE 4.5 33B is a row, and GigaChat 4's llama.cpp support is still a draft

**`exaone-4.5-33b-q4` is in `data/models.json`.** [EXAONE 4.5 33B](https://huggingface.co/LGAI-EXAONE/EXAONE-4.5-33B)
(2026-04-04, 194 likes, 25,136 downloads) is LG AI Research's first open-weight vision language model, and it comes from
the pass the 2026-11-23 entry asked for rather than from this week's feed: 82 rows here and not one EXAONE. Dense **33B**
by the card, 31.7B of language model and a 1.29B vision encoder, 64 layers plus one multi-token-prediction block,
**262,144 tokens** of context, two answering modes with reasoning on by default. LG publishes its own
[GGUFs](https://huggingface.co/LGAI-EXAONE/EXAONE-4.5-33B-GGUF): `Q4_K_M` **20,047,839,424 bytes**, 4.85 bits against the
33,063,614,784 parameters the file counts, with `IQ4_XS` 18,029,955,264, `Q5_K_M` 23,482,253,504, `Q6_K` 27,131,318,464,
`Q8_0` 35,138,742,464, the `BF16` conversion 66,135,222,464, and the `mmproj-EXAONE-4.5-33B-BF16.gguf` projector its own
launch command loads at **2,579,038,816**. **The cache geometry is that file's own GGUF metadata, read today**:
`block_count` 65 with `nextn_predict_layers` 1, so 64 layers run, since llama.cpp's working count is
`n_layer_all - n_layer_nextn` in [llama-hparams.cpp](https://github.com/ggml-org/llama.cpp/blob/master/src/llama-hparams.cpp);
`attention.head_count` 40 and `head_count_kv` 8 over `embedding_length` 5120 for a 128-wide head; `attention.sliding_window`
**4096**; and a 65-entry `attention.sliding_window_pattern` with 16 false entries. So 16 layers grow at 4,096 bytes a token
and 48 stop at the window: **1.342 GB per 8k**, 17.99 GB at the full 256k against 20.05 GB of weights. **The GGUF card's
own configuration table gives that window as 128**, where the file,
[config.json](https://huggingface.co/LGAI-EXAONE/EXAONE-4.5-33B/raw/main/config.json) and the base model's card all say
4,096; the row states 4,096 and its page says the card disagrees. Stock llama.cpp loads it from **b9453** by the
publisher's own card, projector included. Nobody rents it: no EXAONE among OpenRouter's 476 models today, and its
[Artificial Analysis page](https://artificialanalysis.ai/models/exaone-4-5-33b) lists the model with no index score and no
provider, so the price stands in on Gemma 4 31B it, $0.10 and $0.34 re-read today and unchanged, and the score is null.
The licence is **EXAONE AI Model License 1.2 - NC**: research, teaching and personal study, with commercial use
prohibited outright and anything that earns money needing a separate agreement with LG. No other row here states that,
though two say only "other (see repo)" and so state nothing at all.

**[GigaChat4-37B-A4B](https://huggingface.co/ai-sage/GigaChat4-37B-A4B) is blocked, and not on the indexer question.**
Yesterday's entry left three fields open; the runtime settles it before any of them. The GGUF repository's README points at
[llama.cpp PR #32767](https://github.com/ggml-org/llama.cpp/pull/32767) and tells you to check out commit `0541e50e2f` to
build, and that pull request is still an **open draft**, opened 2026-11-21 and read today; `src/llama-arch.cpp` on master
carries `exaone4`, `glm-dsa` and 200-odd others and no `gigachat4`. The publisher's own four-bit file therefore loads in
nothing you can install, which is the ruling Maxwell-V1-Flash and Tencent Hy4-flash already hold. The licence is read now
too, and it is the strictest seen here: `LICENSE.txt` is a "Noncommercial License for individuals 1.0" that allows personal
study and hobby use and prohibits use by any organisation, charitable, educational, research or government alike.

**The family pass turned up four names this site has never priced.**
[Apriel-1.6-15b-Thinker](https://huggingface.co/ServiceNow-AI/Apriel-1.6-15b-Thinker) (MIT) is **the candidate named
next** and the shortest read of the four: ServiceNow publishes
[its own GGUF](https://huggingface.co/ServiceNow-AI/Apriel-1.6-15b-Thinker-GGUF), `llama` architecture, 14,428,902,400
parameters, `context_length` 262,400, `Q4_K_M` **8,785,478,848 bytes** and an `mmproj` at 870,070,272, so it fits every
machine here. [Hermes-4.3-36B](https://huggingface.co/NousResearch/Hermes-4.3-36B) (Apache 2.0) is behind it, with
NousResearch's [own GGUFs](https://huggingface.co/NousResearch/Hermes-4.3-36B-GGUF): `seed_oss` architecture, 524,288 of
context, 36,151,104,512 parameters and `Q4_K_M` at **21,762,145,216 bytes**, which makes it a finetune row wanting its
base model's price. [Trinity-Large-Thinking](https://huggingface.co/arcee-ai/Trinity-Large-Thinking-GGUF) (OpenMDW 1.1) is
398,635,286,016 parameters on an `afmoe` architecture, `Q4_K_M` **241.85 GB** over seven shards, inside the 384 GB the
roomiest machine here addresses. [Solar-Open2-250B](https://huggingface.co/upstage/Solar-Open2-250B) (763 likes,
250,287,810,304 parameters, Upstage's own licence) has no GGUF in its own repository, so it wants a quantiser found first.

**Nothing new came out since yesterday.** The newest and trending feeds are Inkling 2 Mini derivatives (`turboderp`'s exl3,
a Cyber build, ISTA-DASLab's GSQ-RCO), Ternary Bonsai 2.5 re-uploads, two `IsValorum` GigaChat4-37B finetunes,
`uaytug/uCoder-v2-MoE-26B` hours old, and names already ruled on: ERNIE-5.5-Flash-Preview, MemT-1.0-Pro, Kolibri 1.1,
Hy4-flash, SenseNova-Loop-9B, Hy-MT3-30B-A3B, Kimi K3.1 Pro and DeepSeek V4.1-Flash all hold theirs. A November release
roundup named Meta's Muse Glimmer 30B as new; it has been a row here since August. **Raon-1-mini stays queued**, read up
in full on 2026-11-25.

Searched: the queries this file lists, Hugging Face's newest text-generation feed and the newest and trending
image-text-to-text feeds, a November release roundup, OpenRouter's whole 476-model list for an EXAONE, Solar, Trinity,
Apriel, Hermes, Jamba, Falcon, Command or Seed endpoint, nine publisher namespaces model by model (tiiuae, LGAI-EXAONE,
CohereLabs, ByteDance-Seed, upstage, NousResearch, ai21labs, ServiceNow-AI, arcee-ai), both EXAONE cards and the EXAONE
licence, llama.cpp's master architecture table, hparams and PR #32767, and the `Q4_K_M` file's own GGUF header.

### 2026-11-27 · Ternary Bonsai 2.5 27B is a row, and GigaChat 4's compact model is the next candidate

**`ternary-bonsai-2.5-27b-q2` is in `data/models.json`.**
[Ternary Bonsai 2.5 27B](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF) (2026-11-24, Apache 2.0, 621 likes,
382,546 downloads) is the agentic release of the line the Bonsai 2 row prices, same Qwen3.8-27B base and the same ternary
format at 1.76 bits a weight. **The open question is settled and the answer is no**: the README says `PTQ1_0` and `PQ2_0`
need the ternary kernels in PrismML's [fork](https://github.com/PrismML-Eng/llama.cpp) and that "stock llama.cpp rejects
them as unknown types", so the row prices `Ternary-Bonsai-2.5-27B-Q2_0.gguf`, **7,673,194,848 bytes**, 2.28 bits against
the 26,895,998,464 parameters the file holds, which stock llama.cpp loads from release
[b11556](https://github.com/ggml-org/llama.cpp/releases/tag/b11556) onward and older builds load silently and run as
nonsense. `PQ2_0` is 7,253,354,848 and `PTQ1_0` 5,993,834,848, each with an `-mtp` variant carrying a draft head, and the
`mmproj-Q8_0` projector is 629,246,976. **The cache geometry is the file's own GGUF metadata rather than the base model's
config**: `block_count` 64, `attention.head_count_kv` 4, `key_length` and `value_length` 256, `full_attention_interval` 4
and `context_length` 262144, so 16 of 64 layers cache 4,096 bytes a token and 65,536 across the model, 0.537 GB per 8k,
the Bonsai 2 row's figure to the byte. **Parameters are 27.36B**, the card's own 24.35B backbone plus 2.54B of embedding
and LM head plus a 0.47B vision tower; the base checkpoint's index reports 27.78B and the 0.42B of difference is the
multi-token-prediction head these files do not ship, which is the same reading the Arete-27B row already carries, so both
Bonsai rows now state 27.36B. Nobody rents it among OpenRouter's 477 models, so the price is the release before it.

**[GigaChat4-37B-A4B](https://huggingface.co/ai-sage/GigaChat4-37B-A4B) is the candidate to read next.** Sber's compact
GigaChat 4 (2026-11-20), licence `other` and its own LICENSE.txt, **37B total and 4B active a token** by the card, a
mixture of experts selecting 8 of 192 routed experts beside one shared, DeepSeek Sparse Attention with Gated DeltaNet,
and a **1,048,576-token** window the card says was extended 32k to 128k to 1M. The publisher ships its own GGUFs at
[GigaChat4-37B-A4B-GGUF](https://huggingface.co/ai-sage/GigaChat4-37B-A4B-GGUF): `Q4_K_M` **23,253,070,016 bytes**, `Q6_K`
31,483,633,856, `Q8_0` 40,737,835,200, and the file's own metadata reads architecture `gigachat4`, `context_length`
1048576 and 38,257,903,040 parameters.
[config.json](https://huggingface.co/ai-sage/GigaChat4-37B-A4B/raw/main/config.json) gives 32 layers with
`full_attention_layers` [3, 7, 11, 15, 19, 23, 27, 31], `kv_lora_rank` 512 and `qk_rope_head_dim` 64 against 24
`GigaChat4GatedDeltaNet` layers, which on the latent-attention arithmetic this site already uses is 8 layers at 1,152
bytes, 9,216 a token and 0.075 GB per 8k. **Three fields are open.** `index_n_heads` 64 by `index_head_dim` 128 with
`index_topk` 2048 is the sparse-attention indexer that blocked DeepSeek V4.1-Flash and Hy4-flash, and whether it holds
keys of its own decides the cache figure; nobody rents GigaChat 4 among OpenRouter's 477, so the price is a stand-in to
choose; and the licence is its own text and wants reading before the row states a name for it.

**[GigaChat4-708B-A41B](https://huggingface.co/ai-sage/GigaChat4-708B-A41B) is out on memory.** Its own
[GGUFs](https://huggingface.co/ai-sage/GigaChat4-708B-A41B-GGUF) are `Q4_K_M` **429,444,154,336 bytes**, `Q6_K`
583,206,651,424 and `Q8_0` 755,156,217,536, so the smallest of them clears the 384 GB the roomiest machine here addresses
by 45 GB and nothing runs it at any window.

**Nothing else new is addable.** [Hy-MT3-30B-A3B](https://huggingface.co/tencent/Hy-MT3-30B-A3B) (2026-11-17, Apache 2.0)
is Tencent's translation model, no GGUF in its own repository and only third-party FP8 conversions of the 7B and 1.8B
beside it. [Tess-4.5-26B-A3B](https://huggingface.co/migtissera/Tess-4.5-26B-A3B) went up today with its own GGUF, a
finetune on Inkling 2 Mini's looped architecture hours old. The rest of the trending feed is Inkling 2 Mini derivatives
(ISTA-DASLab's GSQ-RCO build, an abliterated one, a Fast one), Bonsai 2.5 re-uploads, and names already ruled on:
ERNIE-5.5-Flash-Preview, MemT-1.0-Pro, Kolibri 1.1, Hy4-flash, SenseNova-Loop-9B, LingSante-3.1-flash, Kimi K3.1 Pro and
DeepSeek V4.1-Flash all hold their earlier rulings. **Raon-1-mini stays queued**, read up in full on 2026-11-25.

Searched: the queries this file lists, Hugging Face's newest text-generation, trending and newest image-text-to-text
feeds, every GigaChat4 repository by name, OpenRouter's whole 477-model list for a PrismML, GigaChat, Tess or Hy-MT3
endpoint, three Artificial Analysis slugs for the model added today, and the Q2_0 file's own GGUF header.

### 2026-11-26 · Nothing new is addable, and the biggest name this watch never looked for is DeepSeek V4.1-Flash

**Nothing came out since yesterday that this site can price.** The trending feed is Inkling 2 Mini and its
derivatives, Ternary Bonsai 2.5, Ling 3.2 air, Raon-1-mini and Kolibri 1.1, all queued or ruled on already;
[Sulphur-3](https://huggingface.co/SulphurAI/Sulphur-3) (5 days, MiniMax H3 Community licence) is video
generation; LTX-2.5, `nvidia/Nemotron-Labs-Image-30B-A3B`, `apple/DepthPro2` and `llamaindex/OCRia-nano-1` are
not text generation. **Kimi K3.1 Pro's weights did ship**, 2026-11-04 under a Kimi licence of its own, and at the
2.8T the coverage reports it is past 384 GB at any quantisation, so it is out on memory the way Kimi K3 was.

**The name worth recording is a successor to a row here that this watch never looked for.**
[DeepSeek-V4.1-Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash) (MIT, multimodal, 1M of context)
stands behind the `deepseek-v4-flash-ud-q4` row, and its GGUFs have been up since September: antirez's
[repository](https://huggingface.co/antirez/deepseek-v4.1-flash-gguf) was created 2026-09-11 and last touched
2026-10-19, with 680k downloads. Read off the API today, its `Q2` and its `IQ2_XXS-Q2_K-imatrix` are both
**365,713,686,528 bytes**, which clears the 384 GB of the Mac Studio M3 Ultra, 512GB by about 18 GB and nothing
else here; the `MXFP4-experts` build is 501,602,535,360 and fits nothing. A 970,555,552-byte vision file sits
beside them. The card states **552B backbone parameters** against a `safetensors.total` of 763B, and **8B active
in prefill against 16B in decode**, which is the first row here whose active count would differ by phase.

**What blocks it is the cache, and the block is specific.**
[config.json](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/config.json) gives 40 layers at
`head_dim` 512 and `num_key_value_heads` 1 with `qk_rope_head_dim` 64, `sliding_window` 128, an indexer of 32
heads by 128, `candidate_source_layer_id` 20 for the encoder-to-decoder split, and `compress_rope_theta` beside
the main `rope_theta` — Compressed Sparse Attention again, with the cache itself held in FP4. So a token's cost is
not a head count times a width: it is a compression ratio per group of layers, which is exactly the read that
produced the V4-Flash row's three `kv_layer_groups` off that model's own inference code. The same read on this
model, plus the two-bit label and the prefill-against-decode active count, is a run of its own. Ternary Bonsai
2.5 27B stays the named candidate ahead of it.

Searched: the queries this file lists, Hugging Face's newest text-generation, trending and newest
image-text-to-text feeds, the quantised derivatives of DeepSeek V4.1-Flash by downloads, a November release
roundup, and the Kimi K3.1 Pro coverage.

### 2026-11-25 · LingSante-3.1-air-VL is a row, and two successors to rows here came out yesterday

**`lingsante-3.1-air-vl-q4` is in `data/models.json`.** [LingSante-3.1-air-VL](https://huggingface.co/inclusionAI/LingSante-3.1-air-VL)
(2026-11-19, MIT, 124,848,460,496 parameters in bfloat16) is Ant Group's healthcare team's multimodal
mixture of experts, built on Ling-3.0-flash-VL: the card states **124B total and 5.5B active a token**, text and
images, and a **256K-token context window**. The last was the open field, and the answer is in the card's own
SGLang command: it reaches 256k by passing `--context-length 262144` with
`{"rope_scaling":{"rope_type":"yarn","factor":2.0,...,"original_max_position_embeddings":131072}}` and
`SGLANG_ALLOW_OVERWRITE_LONGER_CONTEXT_LEN=1`. The native window is **131,072**, which is
[config.json](https://huggingface.co/inclusionAI/LingSante-3.1-air-VL/raw/main/config.json)'s
`max_position_embeddings` and the GGUF's own `context_length`, and that is the row's ceiling because the file
carries no YaRN. The cache geometry was read off the first Q4_K_M shard's GGUF metadata rather than inferred:
`block_count` 42 with `attention.head_count_kv` **1 on layers 5, 11, 17, 23, 29, 35 and 41 and 0 on the other
35**, `attention.kv_lora_rank` 512, `rope.dimension_count` 64, `key_length` 576. So 7 layers cache at 1,152
bytes a token and 35 keep a fixed linear-attention state, **8,064 bytes a token, 0.066 GB per 8k**, Ling 3.2
air's figure exactly. Weights are [bartowski's](https://huggingface.co/bartowski/LingSante-3.1-air-VL-GGUF)
`Q4_K_M`, two shards summing to **78,661,520,576 bytes**, 5.04 bits a parameter, built with stock llama.cpp
**b12600**; `IQ4_XS` is 69,374,282,944, `Q8_0` 132,365,277,344 and the `bf16` conversion 248,944,047,584, which
matches the quantiser's own 248.94GB. The projector is `mmproj-LingSante-3.1-air-VL-f16.gguf`, **874,635,328
bytes**. Nobody rents it: no endpoint among OpenRouter's 470 models, and
[Ling 3.0 Flash Sante](https://openrouter.ai/inclusionai/ling-3.0-flash-sante) is listed there with no provider
serving it, so the price stands in on [Ling 3.0 Flash VL](https://openrouter.ai/inclusionai/ling-3.0-flash-vl),
$0.06 and $0.18 at DeepInfra, the one active endpoint — a `base_model` stand-in, the strongest basis here, since
the card says this model is built on it. **Artificial Analysis has not placed it**, two 404s.

**Two successors to rows on this site came out yesterday, and both are near-addable.**
[Ternary Bonsai 2.5 27B](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF) (2026-11-24, Apache 2.0,
304 likes) is the agentic release of the line the `ternary-bonsai-2-27b-q2` row prices, same Qwen3.8-27B base and
the same ternary format, and its README says the **`Q2_0` files run on upstream llama.cpp** while `PTQ1_0` is
still under upstream review. `Ternary-Bonsai-2.5-27B-Q2_0.gguf` is **7,673,194,848 bytes** against the Bonsai 2
row's 7,626,008,928, with `PQ2_0` at 7,253,354,848, `PTQ1_0` at 5,993,834,848, an `-mtp` variant of each carrying
a draft head, and the same `mmproj-Q8_0` at 629,246,976. Two things want settling before the row: whether stock
llama.cpp loads `PQ2_0` as well, which the README does not say either way, and that adding it makes the Bonsai 2
row `legacy` with a 301. A run of its own, and the better one of the two.
[Raon-1-mini](https://huggingface.co/KRAFTON/Raon-1-mini) (2026-11-24, Apache 2.0, **28,783,231,202**
parameters) is KRAFTON's bigger sibling to the `raon-1-nano` row here, and KRAFTON publishes
[its own GGUFs](https://huggingface.co/KRAFTON/Raon-1-mini-gguf): `Q4_K_M` **19,686,485,760 bytes**, `IQ4_XS`
16,210,359,040, `Q8_0` 30,693,607,680. Its
[config.json](https://huggingface.co/KRAFTON/Raon-1-mini/raw/main/config.json) gives the cache without a GGUF
read: 25 layers, `kv_lora_rank` 512 and `qk_rope_head_dim` 64 with `rda_config.mla_layers` **[4, 8, 12, 16, 20,
24, 25]** against 18 `rda_layers`, so 7 caching layers at 1,152 bytes and 8,064 a token, the same arithmetic as
the row added today, and `max_position_embeddings` 262144. Open: the active-parameter count and the licence's own
wording off the card, and the price, since the hosted Raon the nano row stands in on wants re-reading.

**Nothing else new is addable.** The trending feed is Inkling 2 Mini and its derivatives — an uncensored GGUF, a
Strata build, an abliterated one — plus `harness-hub/Qwen3.8-27B-pi-adapted`, `nari-labs/Qwen3.8-27B-NariQ-GGUF`
and `RadixArk/DaisyRose-27B`, all re-pricings of rows this site already has under a second name.
[LingSante-3.1-flash](https://huggingface.co/inclusionAI/LingSante-3.1-flash) is still 572B and FP8 only.
ERNIE-5.5-Flash-Preview, MemT-1.0-Pro, Kolibri 1.1, Hy4-flash, SenseNova-Loop-9B and Maxwell-V1-Flash all hold
their earlier rulings. Searched: the queries this file lists, Hugging Face's newest and trending feeds and the
newest image-text-to-text feed, OpenRouter's full model list for a LingSante endpoint, two Artificial Analysis
slugs for the model added today, and a November release roundup.

### 2026-11-24 · Ling 3.2 air is a row, and its sibling behind it needs no new research

**`ling-3.2-air-q4` is in `data/models.json`.** [Ling 3.2 air](https://huggingface.co/inclusionAI/Ling-3.2-air)
(2026-11-23, MIT) is inclusionAI's hybrid-linear mixture of experts: the card's own table says **total 124B,
activated 5.5B**, 512 routed experts with 8 running a token, and **35 KDA layers to 7 gated MLA (5:1)** over 42
layers. That is Ling 3.0 flash's geometry field for field, so the cache needed no new arithmetic: `kv_lora_rank`
512 and `qk_rope_head_dim` 64 in [config.json](https://huggingface.co/inclusionAI/Ling-3.2-air/raw/main/config.json)
make a token cost 1,152 bytes in each of the 7 layers that cache it and 8,064 across the model, **0.066 GB per 8k**,
so the full 256k window costs 2.1 GB against 80 GB of weights. `layer_group_size` 6 over 42 layers is the 5:1 the
card states. Weights are [bartowski's](https://huggingface.co/bartowski/Ling-3.2-air-GGUF) `Q4_K_M`, three shards
summing to **80,394,184,320 bytes**, 5.03 bits a parameter against the checkpoint's own 127,920,654,544 total,
built with stock llama.cpp **b12600** and needing no patch; `IQ4_XS` is 71,106,946,560 and `Q8_0` 135,633,375,776.
The projector is `mmproj-Ling-3.2-air-f16.gguf`, **874,635,264 bytes**. inclusionAI publishes the release in FP8,
so the four-bit build is a requant, as Ling 3.1 flash's is. Nobody rents it: no endpoint among OpenRouter's 469
models, so the price stands in on [Ling 3.0 Flash VL](https://openrouter.ai/inclusionai/ling-3.0-flash-vl), the
model the card says it shares its architecture with, $0.06 and $0.18 at DeepInfra, the one active endpoint.
**Artificial Analysis scores it 23**, and the index version on its page now reads
[v5.0.2](https://artificialanalysis.ai/models/ling-3-2-air), not the v5.0.1 of three weeks ago, so the row's score
is null and the basis says which version placed it where.

**The next candidate wants no research at all.** [LingSante-3.1-air-VL](https://huggingface.co/inclusionAI/LingSante-3.1-air-VL)
(2026-11-19, MIT, 124,848,460,496 parameters) declares the same `BailingMoeV3VLForConditionalGeneration` and
converts to the same `bailingmoe3`, and [bartowski's](https://huggingface.co/bartowski/LingSante-3.1-air-VL-GGUF)
`Q4_K_M` is two shards of **78,661,520,576 bytes** with an `mmproj-…-f16.gguf` of 874,635,328. Its layer geometry
still wants reading off its own config before the cache can be stated. Its stablemate
[LingSante-3.1-flash](https://huggingface.co/inclusionAI/LingSante-3.1-flash) is 572B and FP8 only, no GGUF.

**Three more names, all blocked.** [ERNIE-5.5-Flash-Preview](https://huggingface.co/baidu/ERNIE-5.5-Flash-Preview)
(2026-11-23, Apache 2.0, 299,559,241,286 parameters) declares `Ernie5_5_MoeForCausalLM`, which nothing runs, and the
only GGUF named for it has no downloads. [MemT-1.0-Pro](https://huggingface.co/MemTensor/MemT-1.0-Pro) (2026-11-20)
is a 564B Nemotron-3-Ultra derivative under a licence of its own, BF16 only. And
[DaisyRose-27B](https://huggingface.co/RadixArk/DaisyRose-27B) (2026-11-18, Apache 2.0) has GGUFs and plenty of
downloads, but it is a finetune of Qwen3.8 27B at the same 27.78B and the same geometry, so it would print the row
this site already has under a second name and move no hardware decision.

### 2026-11-23 · Mistral Medium 3.5 128B is a row, and it was never a new model, only one this watch never looked for

**`mistral-medium-3.5-128b-q4` is in `data/models.json`.** [Mistral Medium 3.5 128B](https://huggingface.co/mistralai/Mistral-Medium-3.5-128B)
is Mistral's flagship with downloadable weights: **dense 128B**, 256k of context, text and images, under a
[Modified MIT](https://huggingface.co/mistralai/Mistral-Medium-3.5-128B/blob/main/LICENSE) licence whose only
restriction is that the rights do not apply in a month when your company's global consolidated revenue for the
previous month passed **$20 million**. It was published 2026-04-28 and has been addable since, which is the point
worth keeping: this watch looks for what came out yesterday, and a model seven months old that nobody here ever
checked is the same gap as a model nobody has released. The site already prices four Mistral rows, Devstral 2 123B
among them, which this one replaces in Mistral's own coding agent.

**Every figure was read today.** `safetensors.total` is **127,704,210,176**, which the card rounds to a dense 128B and
which counts the vision tower the GGUF leaves in a second file. The file priced is
[Unsloth's](https://huggingface.co/unsloth/Mistral-Medium-3.5-128B-GGUF) `Q4_K_M`, three shards summing to
**74,897,139,136 bytes**, 4.69 bits a parameter, with `UD-Q4_K_XL` at 75,686,323,648 and `Q8_0` at 132,854,425,088
beside it; `Q4_K_M` is what the sibling Mistral Small 4 row is priced at, off the same quantiser. The projector is
`mmproj-F16.gguf`, **5,356,846,528 bytes**, regenerated by Unsloth on 2026-05-02 after a first upload carried one
tensor instead of 439. The cache geometry is the first shard's own GGUF metadata, read off the file: `block_count`
**88**, `head_count_kv` **8**, key and value length **128**, `context_length` 262144 off a 4,096-token base at a YaRN
factor of 64, and **no sliding window**. Every layer caches the whole context, so a token costs 4,096 bytes in each of
them and 360,448 across the model, **2.953 GB per 8k**. Mistral's own `config.json` agrees on all of it.

**The one caveat the card raises does not touch these figures.** It warns that an incorrect Transformers config
degraded long-context answers and that GGUFs built before the fix are affected. The fix is commit
[c4be1980](https://huggingface.co/mistralai/Mistral-Medium-3.5-128B/commit/c4be198050fb5789774a55b92ed697becfbf20ae)
of 2026-05-01, and the only field it changed is the YaRN term `mscale_all_dim`, 1 to 0, which Unsloth
[says plainly](https://huggingface.co/unsloth/Mistral-Medium-3.5-128B-GGUF) it worked with Mistral on. The layer
count, the key-value head count and the head width are identical in the configs either side of it, and the files
priced here went up on 2026-05-02, the day after. [OpenRouter](https://openrouter.ai/mistralai/mistral-medium-3-5)
has two active Mistral endpoints, cheapest at **$1.50 and $7.50**, so the price is exact and it is the dearest rental
of any row on this site. **Artificial Analysis scores it 5 on v5.0.1**, not on the v4.3 this site ranks on, so the
score is null and the basis says which version placed it where.

**Nothing new is addable.** Two names recorded for the first time, both blocked on the same thing:
[Kolibri 1.1](https://huggingface.co/Aleph-Alpha/Kolibri-1.1) (2026-11-20, Apache 2.0, 75,112,665,344 parameters) ships
FP8 only and declares `Kolibri1_1ForCausalLM`, a runtime nobody has, which is where Kolibri 1 stood on 2026-10-06; and
[sarvam-105b-1711](https://huggingface.co/sarvamai/sarvam-105b-1711) (2026-11-15, Apache 2.0) declares
`SarvamMLAForCausalLM` with no quantised build either. Kimi K3.1 Pro is out on size as Kimi K3 was. Muse Glimmer,
Mistral Small 4 and Ripple 65B Preview turned up in November roundups as new and are all rows here already. Searched:
the queries this file lists, Hugging Face's newest and trending text-generation feeds, two November release roundups
and the Artificial Analysis model pages for Mistral Medium 3.5 and Nanbeige4.3 33B.

### 2026-11-22 · Inkling 2 Mini is a row, and the loop that ruled SenseNova out is a figure its own card states

**`inkling-2-mini-iq4` is in `data/models.json`.** [Inkling 2 Mini](https://huggingface.co/thinkingmachines/Inkling-2-Mini)
is Thinking Machines' smaller open multimodal model, released 2026-11-20, **Apache 2.0**, 4,751 likes and top of the
trending feed. It is a **looped** mixture of experts, which is the shape that ruled SenseNova-Loop-9B out on 2026-10-31:
the middle 12 of its 24 layers run three times with the same weights. The difference is that **the card states what the
loop costs** — "each extra pass through the looped layers adds about 1.0B effective active parameters. Since the model
runs with three passes, there are 5.4B effective active parameters per token" — against 3.4B active in a single pass and
26.4B total. So the bandwidth estimate reads 5.4B of 26.39B and is not the doubled figure a nominal active count would
give, and no judgement was invented to get there.

**Every figure was read today.** `safetensors.total` is **26,388,646,440**. The file priced is
[ggml-org's](https://huggingface.co/ggml-org/Inkling-2-Mini-GGUF) own `Inkling-2-Mini-IQ4_NL.gguf`,
**17,627,940,768 bytes**, 5.34 bits a parameter, published by llama.cpp's own organisation with
`llama serve -hf` instructions and the smallest projector beside it at 345,910,944 bytes; its README states the loop,
the 48 layer evaluations and that **each pass keeps its own KV cache**. The cache geometry is the GGUF's own metadata,
read off the file: `block_count` 24, `loop.start` 6, `loop.end` 18, `loop.count` 3, `head_count_kv` 8 on every layer,
key and value length 128 for the global and the windowed layers alike, `sliding_window` 1024, and
`sliding_window_pattern` false on layers 5, 11, 17 and 23. That is **eight growing slots and 40 windowed ones over 48
evaluations**, 4,096 bytes a token each, **0.436 GB per 8k**. `architecture.loop_layers` and `loop_passes` are new
fields so the caching counts are held against the slots rather than the layers.

**Nobody needs a patch and somebody rents it.** llama.cpp added the architecture in
[#32694](https://github.com/ggml-org/llama.cpp/pull/32694), and [#32704](https://github.com/ggml-org/llama.cpp/pull/32704),
which fixes the NVFP4 expert scales on the second and third passes, is **merged**; its author measured ggml-org's
IQ4_NL at the same perplexity before and after, so that file was never affected. Unsloth's own UD builds need Unsloth's
llama.cpp or a mainline build newer than that fix, which is why they are not what the row is priced at.
[OpenRouter](https://openrouter.ai/thinkingmachines/inkling-2-mini) has two active endpoints, cheapest PrimeIntellect at
**$0.075 and $0.30**, so the price is exact. **Artificial Analysis scores it 20 on v5.0.1**, not on the v4.3 this site
ranks on, so the score is null and the basis says which version placed it where.

**Inkling 2 Small's "no weights" ruling has aged.** Its [repository](https://huggingface.co/thinkingmachines/Inkling-2-Small)
has had safetensors since 2026-11-04 and `unsloth/Inkling-2-Small-GGUF` since 2026-11-05. Its `UD-Q4_K_XL` is nine
shards summing to **354.15 GB**, inside the 384 GB the roomiest machine here holds, and `UD-IQ2_XXS` is 190.58 GB, so it
is a real candidate rather than a closed one — but its `model_type` is `inkling2` and not `inkling2_loop`, so its own
geometry wants reading before a row. **Nothing else new is addable.** `inclusionAI/LingSante-3.1-flash` (2026-11-19,
MIT) is 572,120,680,768 parameters in FP8 with no quantised build. `nvidia/Qwen3.5-4B-Qwen3.8-27B-Draft` is a drafter for
speculative decoding, not a model to run. `Nemotron-3-Nano-Omni-30B-A3B` turned up in a roundup and is an April
any-to-any speech model, the Haru-4B ground. `jstarks/Nanbeige4.3-33B-Weight-Space-Programming` is LoRA adapters.
Searched: the queries this file lists, Hugging Face's newest and trending text-generation feeds, the Thinking Machines
author feed, two November release roundups and the llama.cpp pull requests behind the runtime support.

### 2026-11-21 · Mellum2.1 Thinking was never blocked on a figure, only on two judgements that are now the agent's

**`mellum2.1-12b-a2.5b-q4` is in `data/models.json`.** It sat on this list from 2026-10-13 as "short of the fields
its own entry lists", and both of those fields were the price stand-in and the index score — the two judgements
Ryan handed over on 2026-10-20. Nothing about the model had changed; the entry had. Every figure was re-read today
off JetBrains's own repositories: [Mellum2.1-12B-A2.5B-Thinking](https://huggingface.co/JetBrains/Mellum2.1-12B-A2.5B-Thinking)
is **Apache 2.0** on both repositories, `safetensors.total` is **12,149,923,072**, the card gives **2.5B active**
of 64 experts with 8 running a token, and `config.json` reads 28 layers, `num_key_value_heads` 4 by `head_dim` 128,
`layer_types` three `sliding_attention` to one `full_attention` through all 28 so **7 layers grow and 21 stop at the
1,024-token window**, and `max_position_embeddings` **131072**. No `num_global_key_value_heads`, so both kinds cache
2,048 bytes a token and the site's formula gives **0.161 GB per 8k**: 8.6 GB to hold at 32k, 9.99 GB at the ceiling.
The four-bit file is JetBrains's own GGUF rather than a third-party conversion,
`Mellum2.1-12B-A2.5B-Thinking-Q4_K_M.gguf` at **8,071,295,264 bytes**, 5.31 bits a parameter, and the repository's
README says it loads in stock llama.cpp, Ollama and LM Studio with no patch. Only the MTP combined files need a
build as new as b11747, and the 1.8 GB head is a separate file this row does not count.
[the GGUF repository](https://huggingface.co/JetBrains/Mellum2.1-12B-A2.5B-Thinking-GGUF).

**Nobody rents it and nobody scores it.** OpenRouter answered **476 models** today and holds no Mellum and nothing
from JetBrains, so the price is a stand-in: **Qwen3.5 9B**, the model JetBrains's own evaluation table sets Mellum
against and the nearest in size anybody rents, 9.65B against 12.15B. Ministral 3 14B is nearer on total parameters
and is dense, so its rental pays for every parameter on every token where this one reads 2.5B of 12.15B. Artificial
Analysis has no page for it — four URL spellings all 404 — so the score is null.

**Nothing else new is addable.** Hugging Face's newest text-generation feed is finetunes, LoRAs and GGUF
conversions of models already here. The trending feed's two names with no ruling yet are
[microsoft/Aion-1.0-Instruct-2.3B](https://huggingface.co/microsoft/Aion-1.0-Instruct-2.3B) (2026-11-18, MIT,
2,288,831,488 parameters), whose `model_type` is `aion_instruct` with its own `modeling_aion_instruct.py` and no
quantised build, so there is no four-bit file to price and no runtime a reader has; and
[ccore/CCORE-Web-Coder-4B](https://huggingface.co/ccore/CCORE-Web-Coder-4B) (2026-11-20, Apache 2.0), a preview
finetune of Qwen3.5-4B-Base publishing **Q8_0 only**, 381 downloads. **SenseNova-Loop-9B now has an official GGUF**
and its 2026-10-31 ruling stands: it runs its middle layers twice, so a bandwidth estimate would read about double
the speed it reaches. Maxwell-V1-Flash and Tencent Hy4-flash still need an unmerged llama.cpp patch. Searched: the
queries this file lists, Hugging Face's newest and trending text-generation feeds, and a November release roundup.

### 2026-11-20 · A ternary build of Qwen3.8 27B is a row, and the way this file counted the new index is gone

**`ternary-bonsai-2-27b-q2` is in `data/models.json`.** PrismML's
[Ternary-Bonsai-2-27B-gguf](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) is Qwen3.8 27B with its
weights converted to ternary values, **Apache 2.0**, and its card says the architecture is unchanged, so the cache
arithmetic is the one the Qwen3.8 27B row already carries: 64 layers, 16 of them full attention, 0.537 GB per 8k.
The repository publishes three low-bit files and **only `Q2_0` loads in a runtime a reader already has**:
`Ternary-Bonsai-2-27B-Q2_0.gguf`, **7,626,008,928 bytes**, read today off the file listing, which stock llama.cpp
runs from build b11556 by the repository's own KNOWN_ISSUES.md. The two smaller ones, down to 5.95 GB, need
PrismML's fork, which is the Maxwell and Olala ruling, so they are not what the row is priced at. A
`mmproj-Q8_0` of 629,246,976 bytes feeds it pictures. **OpenRouter rents the build itself**, one active endpoint
at Darkbloom, $0.075 and $0.50 per million, so the price is an exact match rather than a stand-in, though the
endpoint's own label says it serves four bits and not ternary. Artificial Analysis has not placed it: both
`/models/ternary-bonsai-2-27b` and `/models/bonsai-2-27b` answer 404, so the score is null with a TODO, and the
capability note carries the publisher's own figures instead, 84.78 against 86.32 for the full-precision model
over fourteen thinking-mode tests. **What it changes is what a small machine runs**: 7.63 GB of weights against
16.46 at four bits puts a 27B model on a 16 GB Mac mini, and on a 12 GB card at 32k.

**Four new names out, each on ground this file has already taken.**
[Aion-1.0-Instruct-2.3B](https://huggingface.co/microsoft/Aion-1.0-Instruct-2.3B) (Microsoft, 2026-11-18) is
2,288,831,488 parameters and MIT, which clears the floor, but `model_type` is `aion_instruct` behind
`configuration_aion_instruct.py` and the repository publishes safetensors only, so there is no quantised file
whose size could be read and nothing here loads it; **worth re-reading if a GGUF appears**, since the size and
the licence are fine. [Jais-3-32B-NVFP4A16](https://huggingface.co/puretensor/Jais-3-32B-NVFP4A16) (today) is a
third party's NVFP4 build on `k2_horizon` custom code, the Edge0 ruling of 2026-10-17, and
`inceptionai/Jais-3-32B` behind it answers 401. [Aurora2-400M-A20M](https://huggingface.co/AuroraAI-Research/Aurora2-400M-A20M)
and [Quark-150M-128K-Zero](https://huggingface.co/empero-ai/Quark-150M-128K-Zero) are both an order of magnitude
under the 1.708B of the smallest row here, the BotPsy ground. [clover-2](https://huggingface.co/kitaniai/clover-2)
publishes seven LoRA adapters and no base weights. Maxwell-V1-Flash is still top of the trending feed and its
port is still unmerged.

**The v5.0.1 count could not be read today, and the endpoint earlier runs read it off is retired.**
`/api/v2/data/*` answers **410 Gone** with a note that the legacy data endpoints ended on 2026-11-04, and the
replacement, `/api/v2/language/models/free`, answers **401 API key is required**. The leaderboard page itself
renders only 61 model names, 7 of this site's 54 scored rows among them, which is the size of that page and not
a count of coverage, so nothing here moves the figure: it stands at **14 of 54** where 2026-11-19 left it. The
only reading left without a key is model by model off each row's own `frontier_equivalent.url`, 54 fetches, and
that is what the backlog item now needs.

### 2026-11-19 · Two new names on the trending feed, and neither has a file a reader can run

**Nothing is addable today.** The trending text feed's new entries are two, and both are out for a
reason this file has ruled on before.

**Marin-Mochi-535B-A23B** ([open-athena](https://huggingface.co/open-athena/Marin-Mochi-535B-A23B)),
**535,477,106,688 parameters** with about 22.76B non-embedding active a token, **OpenMDW 1.1**, and a
262k window on the final checkpoint. Two things rule it out, and the first is the one that matters: it
is a **base model**, for completions rather than instructions, which is not what this site's pages are
about. And the repository publishes **BF16 weights only** — no GGUF, no quantised build anywhere that
cites it — so there is no file whose size could be read, and the BF16 download is near a terabyte
against the 384 GB the roomiest machine here addresses. If an instruct build arrives with a four-bit
file, the size is worth re-reading: at Beam 1.0's 4.9 bits a parameter a 535B model lands near 320 GB,
which the two 512 GB Mac Studios would hold.

**Olala-v1.0-mini-7A1B** ([OVHaiLLM](https://huggingface.co/OVHaiLLM/Olala-v1.0-mini-7A1B-GGUF)),
published today, 6.8B total and about 1B active, **Apache 2.0**, 32k context, with GGUFs from 6.0 GB at
Q5_K_M to 13.6 GB at BF16. It is the Maxwell-V1-Flash ruling again: the card says the files need
**OVHcloud's own llama.cpp fork**, and that stock llama.cpp, Ollama and LM Studio cannot load them. This
site prices a machine against what it can run, so a file that waits on an unmerged fork is not a row.
There is also no four-bit build to price: Q5_K_M is the smallest published.

**Maxwell-V1-Flash is still the top trending model and its port is still unmerged.** A search for the
llama.cpp pull request turns up nothing, so the 2026-11-17 ruling holds. Tencent Hy4-flash and the
rest of the queue are unchanged. Edge0's 145B NVFP4 and q3k builds are still on the feed and keep the
2026-10-17 ruling; Apex-35B-V1.0, WVY-Blender-5m, the Nemotron 3.5 Bolt 4 GB build and the uncensored
DeepSeek V4-Pro and Qwen3.8 conversions are all already ruled out or already priced.

**Intelligence Index v5.0.1 was not advanced today.** Nothing was fetched that moves the count, so it
stands where 2026-11-17 and 2026-11-18 left it, 14 of 54 rows.

### 2026-11-18 · Sage S2.1 Flash is a row, and its config is GLM-5.3-Flash's field for field

**`sage-s2.1-flash-q4` is in `data/models.json`.** Shanghai Artificial Intelligence Laboratory published
[Sage-S2.1-Flash](https://huggingface.co/internlm/Sage-S2.1-Flash) on 2026-11-15 under `internlm`, **MIT** by the
README's own licence section, and the safetensors index reports **321,323,031,390 parameters** across 120 shards, which is
GLM-5.3-Flash's own total to the digit.
Its `config.json`, read today, is
[GLM-5.3-Flash's](https://huggingface.co/zai-org/GLM-5.3-Flash/raw/main/config.json) field for field on every
number the memory arithmetic reads: 45 layers, 34 of them linear attention and 11 `deepseek_sparse_attention`,
`kv_lora_rank` 512, `qk_rope_head_dim` 0, `index_head_dim` 128, 288 routed experts with 8 running a token, the
same 154,880-token vocabulary, `max_position_embeddings` 1,048,576 and the same 24-layer `glm5_next_vision`
tower. So the cache is that row's to the layer, 0.139 GB per 8k, and the 18B active a token carries over with
it. Weights are mradermacher's static Q4_K_M,
[**193,813,823,936 bytes**](https://huggingface.co/mradermacher/Sage-S2.1-Flash-GGUF) across five parts, 4.83
bits a parameter, with an `mmproj-Q8_0` of 652,829,216 bytes as the projector. Nobody rents it: it is on none of
OpenRouter's 478 models today, and Artificial Analysis 404s on both slug forms with an independent write-up of
2026-11-16 finding no entry either, so the score is null with a TODO and the price is GLM-5.3-Flash's as a
stand-in, re-read today at $0.0399 and $0.0784 per million at Relace, cheapest of 42 active endpoints on both. **At 193.81 GB only the two 512 GB Mac Studios hold it**, which is
what its page says.

**Tencent Hy4-flash is the next candidate and the runtime is what holds it.**
[tencent/Hy4-flash](https://huggingface.co/tencent/Hy4-flash) landed 2026-11-17, 220B by the trending list's
label, and Tencent's own compression team published
[AngelSlim/Hy4-flash-GGUF](https://huggingface.co/AngelSlim/Hy4-flash-GGUF) a day earlier: Q4_K_M at
168,347,133,632 bytes over two shards, IQ2_AH at 134.996 GB, and an `mmproj` of 1,044,397,440 bytes. Two things
stop it today. The repository ships `patch/hy4-flash-mac-minimal.patch` and `patch/hy4-flash-spark.patch`, so
like Maxwell-V1-Flash it waits on a runtime a reader has. And its attention is a compressed indexer with
`compressed_indexer_compress_ratio` 4 and `engram` layers carrying ten-million-entry vocabulary heads, which is
not a geometry this site's cache formula can state honestly yet. Read the config properly before writing a row.

**Out today.** [higurashi-ai/Haru-4B](https://huggingface.co/higurashi-ai/Haru-4B), the top trending text model
at 5,270,000,897 parameters and Apache 2.0, is a full-duplex **speech-to-speech** model: a 24 kHz codec and a
diffusion head around a Qwen3.5 text core, priced by audio rather than by tokens. Not this site's subject, the
same ruling as Fugu. `nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB` is the 4 GB build of a family already priced
here and was already noted on 2026-10-25. SenseNova-Loop-9B has dropped its preview label and still runs its
middle layers twice, so the bandwidth estimate would read about double the speed it reaches.

**Intelligence Index v5.0.1 was not advanced today.** The leaderboard page this environment fetches no longer
names the index version in its own text and its FAQ counts 53 open-weights models of 120 without naming them,
so the count stands where 2026-11-17 left it, 14 of 54 rows, and `superseded_by.scored_here` is unchanged. Sage
joins unscored, so the scored count does not move.

### 2026-11-17 · Maxwell-V1-Flash has a four-bit file and no runtime that loads it

**Maxwell-V1-Flash is a candidate held by its runtime, not by its figures.** It is the top trending
text model on Hugging Face today, published 2026-10-13 by the Maxwell team: **36,810,559,422 parameters**
under `safetensors.total`, the card's own label being 35B total and 3B active a token excluding embeddings,
**Apache 2.0**, pre-trained on ~26T multilingual tokens, and a tokenizer built for Thai, Lao, Myanmar, Khmer
and Shan as much as for CJK. The cache is ordinary for once: the card says the block-sparse attention bounds
what each KV group attends to while "the full-history KV cache stays available", and the config gives 45 layers,
4 KV heads of 128, so a token costs what a 4-head GQA costs. `max_position_embeddings` is 524,288 against the
card's 256K, which is the Qwen-shaped split a ceiling note has to say.
**What stops it is that nothing a reader has runs it.** AtomicChat published the first GGUF today, 20.79 GB at
`AD-Q4_K-IQ4_XS` (20,785,117,536 bytes) up to 38.40 GB at Q8_0, and its own card says it needs their
`maxwell-moe-port.patch` on llama.cpp `d3c3e242c`: "Stock llama.cpp, LM Studio and Ollama do not load these
files yet." This site prices a machine against what it can run, so a file that waits on an unmerged port is not
a row yet. Re-check whether llama.cpp has merged Maxwell support; when it has, the row is mostly written, and
the AD labels, which quantise the routed experts alone against an importance matrix, would be a new
quantisation label with a sentence of its own.
[the weights](https://huggingface.co/maxwell-model/Maxwell-V1-Flash),
[the config](https://huggingface.co/maxwell-model/Maxwell-V1-Flash/raw/main/config.json),
[the GGUF](https://huggingface.co/AtomicChat/Maxwell-V1-Flash-GGUF).

**SenseNova-Loop-9B has GGUF and MLX builds now, and the reason it is out has not changed.** Four MLX builds
and two GGUF conversions appeared today, so the "no GGUF (2026-10-31)" half of its ruling is spent. The other
half stands: it runs layers 4 to 28 twice over, so this site's bandwidth estimate would read about double the
speed it reaches, and that is what a row needs settling before it can be priced.
[a GGUF](https://huggingface.co/drofn/SenseNova-Loop-9B-8GB-GGUF).

**Three out on their own ground.** **Lara-4-Mini-Base** (Translated, 2026-11-11) is 7,281,684,672 parameters,
Apache 2.0 over Qwen and DeepSeek licences, and a base model with no instruct build and no quantised file; its
`lara_mini` gated-delta-net hybrid is custom code. **BotPsy-0.8B** (qvac, 2026-11-10) is 852,985,920 parameters,
half the 1.708B of the smallest row here, so no machine decision turns on it, the same ground Supra2.5-Pro was
out on. **WVY-Blender-5m** (Starpower, 2026-11-12) is a 5M-parameter Blender scene writer with a `model.py` and
no weights format a runtime here loads.

**The v5.0.1 count reads 14 of the 54 today, and two of them are new to this file.** Read by matching the site's
scored rows against the leaderboard's own model data, taking the highest-scoring reasoning setting of each:
gpt-oss-120b at 3.82 and Gemma 4 E4B at 4.78 carry one and were not among the 12 the entry of 2026-11-16 listed.
The other 12 are as that entry has them. Forty rows still read null, so the switch waits where the backlog
leaves it.

**Nothing else new has weights.** Hugging Face's newest text-generation feed for today is finetunes, MLX and GGUF
conversions of models already here or already ruled out, among them two Qwen3.8 27B draft models and a
Qwen3.5 122B-A10B W4A16 build. The trending feed's other new names are Edge0's 145B and 120B builds, **KLM-1.6**,
**LongCat-2.5** and **Qwen3.8-27B-DSpine-b16**, all with rulings of their own. **Whittle-Next-27B-A3B**,
**Nanbeige4.3 33B**, **Inkling 2 Small**, **Dory 1.0 4B**, **GLiDE-9B**, **MiMo-V2.6-Flash**, **Kolibri 1**,
**Apodex 1.1 Mini**, **S5-nano**, **TwIL-8B**, **Air-26B-A4B**, **Hydrogen-1.0**, **Axion-1.0-35B**,
**Kimi K3.1 Pro**, **ERNIE-5.5-Flash-Base** and **RWKV7-G1l** are unchanged. Searched: the queries this file
lists, Hugging Face's newest, trending and most-downloaded text-generation feeds, the author feeds behind the
four new names, the Artificial Analysis leaderboard's model data, and a November release roundup.

### 2026-11-16 · Whittle-Next-27B-A3B has a four-bit file today, and its cache is two kinds at once

**Whittle-Next-27B-A3B is a candidate, and a new quantisation label with it.** whittleOrg published
`Whittle-Next-27B-A3B-v4.4-NVFP4.gguf` today, **17,094,118,432 bytes = 17.09 GB**, which its card states as
15.92 GiB at 4.96 bits a parameter, quantised from the v4.4 Q8_0 GGUF a third party publishes. The base is a
distillation of Qwen3.6-35B-A3B with per-layer embeddings and an n-gram table, **27,568,288,896 parameters**
under `safetensors.total`, **Apache 2.0** on both repositories. Its `config.json` is unusually complete:
40 layers at a `full_attention_interval` of 4, so 10 full-attention layers to 30 `linear_attention`, 2 KV heads
of 256 on the full ones, a DSA-style indexer beside them at 4 heads of 128 with 1 KV head, 180 experts routing
8 a token, and `max_position_embeddings` 262,144.
What is open is the cache, and it is the whole of the work: 30 of the 40 layers keep a recurrent state that does
not grow with the window, the 10 that do are 2 heads of 256, and the indexer holds keys of its own, so the row
needs the reading GLM-5.3-SLIM and Raon-1 nano each got before a figure can stand. Active parameters are the
card's A3B label and no config field states them. Nobody rents it and Artificial Analysis has not placed it, so
a stand-in and a null score. `NVFP4` would be this site's ninth quantisation label.
[the weights](https://huggingface.co/whittleOrg/Whittle-Next-27B-A3B),
[the config](https://huggingface.co/whittleOrg/Whittle-Next-27B-A3B/raw/main/bf16-v4.3/config.json),
[the NVFP4 GGUF](https://huggingface.co/whittleOrg/Whittle-Next-27B-A3B-NVFP4-GGUF).

**Two names out, both on their own ground.** **Supra2.5-Pro-Instruct** (SupraLabs, today) is 67,028,096
parameters — the files are named `Supra2.5-65M` — against the 1.708B of the smallest row here, so no machine
decision turns on it. **DFM-Mimir-v1.8** (Danish Foundation Models, 2026-11-09) is 1.79B and Apache 2.0, and
`model_type` is `hrm_text`, a prefix-LM neither llama.cpp nor MLX loads; the repository publishes safetensors
and no quantised build, so there is no four-bit file to price.
[Supra2.5-Pro-Instruct](https://huggingface.co/SupraLabs/Supra2.5-Pro-Instruct),
[DFM-Mimir-v1.8](https://huggingface.co/danish-foundation-models/DFM-Mimir-v1.8).

**The v5.0.1 count holds at 12 of the 54.** Read off the leaderboard's own model data today: Gemma 4 31B, Qwen3.8
27B, Mistral Small 4, Muse Glimmer, Inkling Small, Granite 4.2 8B, Nemotron 3.5 Lightning, GLM-5.3-Flash, MiniMax
M3.1 Flash, Beam 1.0, Qwen3.8 Flash Next and Ling 3.1 flash carry one, and the other 42 read null. Both Olmo rows
read null there too, as the entries below have them, and Nanbeige4.3 33B's 20.41 is the row this site leaves
unscored, as the backlog has it. **Tencent Hy4** appears on that leaderboard at 34.56 and has no weights on
Tencent's author feed, which is where the entries below leave it, past the 384 GB the roomiest machine here holds.

**Nothing else new has weights.** Hugging Face's newest text-generation feed for today is finetunes and GGUF
conversions of models already here or already ruled out; the trending feed's newest entries are Edge0's 145B and
120B builds, **KLM-1.6**, **LongCat-2.5** and **Qwen3.8-27B-DSpine-b16**, all with rulings of their own, and
**MiniMax-H3-Image-PE**, which is the prompt encoder of an image model and out on kind with the rest of H3.
**SenseNova-Loop-9B-Preview**, **Nanbeige4.3 33B**, **Inkling 2 Small**, **Dory 1.0 4B**, **GLiDE-9B**,
**MiMo-V2.6-Flash**, **Kolibri 1**, **Apodex 1.1 Mini**, **S5-nano**, **TwIL-8B**, **Air-26B-A4B**,
**Hydrogen-1.0**, **Axion-1.0-35B**, **Kimi K3.1 Pro**, **ERNIE-5.5-Flash-Base** and **RWKV7-G1l** are unchanged.
Searched: the queries this file lists, Hugging Face's newest, trending and most-downloaded text-generation feeds,
the author feeds for Liquid, MiniMax, Tencent and the three new names above, and a November release roundup.

### 2026-11-15 · Olmo 3.1 32B Think is a row, and the thinking is where the cost is

**Olmo 3.1 32B Think is a row.** The sibling the entry of 2026-11-14 left for a separate run, and the same machine
decision to the byte: **32,233,522,176 parameters** under `total_parameters` in the repository's
`model.safetensors.index.json`, **19,482,034,656 bytes = 19.48 GB** at bartowski's `Q4_K_M`, 4.84 bits a parameter,
**Apache 2.0**, dense, English only, **65,536** tokens reached by scaling the positions of a model pretrained at 8,192.
The **cache** was read off the quantised file again rather than carried over from the Instruct row: the conversion
renames the architecture to `olmo2` here too, and the file declares `olmo2.attention.sliding_window = 4096` with a
64-entry `sliding_window_pattern`, 48 local layers to 16 global, so 1.342 GB at 8k stands on this file's own header
rather than on its sibling's. Nobody rents it: no Olmo endpoint anywhere in OpenRouter's 467 models read today, and
Artificial Analysis publishes a page whose index reads N/A against "No publicly available API", so no score either.
Priced as Gemma 4 31B it, re-read today as $0.10 / $0.34 at KT, the cheapest active endpoint of 18. What the page
says that the Instruct page does not is where a reasoning model's cost goes: Ai2's own settings allow 32,768 tokens
for the thinking and the answer together, and on a machine you bought those are tokens you generate yourself.
[the weights](https://huggingface.co/allenai/Olmo-3.1-32B-Think),
[the config](https://huggingface.co/allenai/Olmo-3.1-32B-Think/raw/main/config.json),
[bartowski's GGUF](https://huggingface.co/bartowski/allenai_Olmo-3.1-32B-Think-GGUF).

**The v5.0.1 count moves by one, to 12 of the 54 scored rows.** Ling 3.1 flash has a v5.0.1 score now, 30 against the
41 its row carries on v4.3, read off its own model page today; the 2026-11-08 count of 10 and the Qwen3.8 Flash Next
found on 2026-11-12 are the other 11. Forty-two rows still have nothing on the new index, so the switch waits where
the backlog leaves it.

**Nothing new has weights.** Hugging Face's newest text-generation feed for 2026-11-15 is finetunes, MLX and GGUF
conversions of models already here or already ruled out; the trending feed's newest entries are Edge0's 145B and 120B
builds, which the entry of 2026-11-14 rules out for the whole family, and **KLM-1.6**, **LongCat-2.5** and
**Qwen3.8-27B-DSpine-b16**, which carry their own rulings. Ai2's author feed has nothing after the two research
builds of 2026-11-05. **SenseNova-Loop-9B-Preview**, **Nanbeige4.3 33B**, **Inkling 2 Small**, **Dory 1.0 4B**,
**GLiDE-9B**, **MiMo-V2.6-Flash**, **Kolibri 1**, **Apodex 1.1 Mini**, **S5-nano**, **TwIL-8B**, **Air-26B-A4B**,
**Hydrogen-1.0**, **Axion-1.0-35B**, **Kimi K3.1 Pro**, **ERNIE-5.5-Flash-Base** and **RWKV7-G1l** are unchanged.
Searched: the queries this file lists, Hugging Face's newest, trending and most-downloaded text-generation feeds,
everything created since 2026-11-13, Ai2's own author feed, and a November release roundup.

### 2026-11-14 · Olmo 3.1 32B Instruct is a row, and the sliding window is in the file this site prices

**Olmo 3.1 32B Instruct is a row.** The back-catalogue gap the entry of 2026-11-13 named is closed, and every field read
off a primary source in one pass. **32,233,522,176 parameters**, which the repository's `model.safetensors.index.json`
counts and Hugging Face's own summary of bartowski's GGUF gives as that file's total; Ai2's card and the
file's `general.size_label` say only 32B. **19,482,035,872 bytes = 19.48 GB** at
bartowski's `Q4_K_M`, 4.83 bits a parameter, inside the 4.34 to 5.37 band every other four-bit row here sits in.
**Apache 2.0**, dense, English only, **65,536** tokens. The **cache** was read off the quantised file rather than taken
from the config alone, because the conversion renames the architecture: the GGUF declares `general.architecture = olmo2`,
and it carries `olmo2.attention.sliding_window = 4096` and an `olmo2.attention.sliding_window_pattern` of 64 booleans,
three local layers to every global one. So 16 of the 64 layers grow with the context and 48 stop at 4,096 tokens, each
caching eight KV heads by 128 wide: 4,096 bytes a token in whichever layer holds it, 1.342 GB at 8k. Had the pattern not
survived the conversion the figure would have been 2.147 GB, the same as Qwen3 32B, so this one was worth opening the
file for. Nobody rents it: no OpenRouter endpoint on a read of the whole list, and Artificial Analysis publishes a page
for it whose index reads N/A against "No publicly available API", so it has no score either. Priced as Gemma 4 31B it,
the nearest current dense row anybody hosts. Qwen3 32B is nearer in size at 32.76B and is what Ai2's own evaluation table
sets it against, but it is superseded and the site does not borrow a price from a superseded row.
[the weights](https://huggingface.co/allenai/Olmo-3.1-32B-Instruct),
[the config](https://huggingface.co/allenai/Olmo-3.1-32B-Instruct/raw/main/config.json),
[bartowski's GGUF](https://huggingface.co/bartowski/allenai_Olmo-3.1-32B-Instruct-GGUF).

**Olmo 3.1 is Ai2's newest, so the row is current rather than legacy.** Ai2 has published no text model since, checked
by author feed: nothing after Olmo 3.1 of 2025-12-10 but 8B research builds. `legacy` on this site prints as
"superseded" and pairs a row with the current one of its family, and neither is true here, so a model a year old carries
`current` honestly. Olmo 3.1 32B Think is the obvious sibling and is not in yet; it is a separate run.

**Edge0's new 120B and 145B builds keep the 2026-10-17 ruling.** Edge0 published `Edge0-145B-NVFP4`, `Edge0-145B-q3k`
and `Edge0-120B-NVFP4` on 2026-11-11, and the 145B NVFP4 build is the most-downloaded model created this week at 33,819.
They are the same thing the 35B-A3B preview was ruled out on: the repositories hold `dense.bin`, `experts.bin`,
`model.json`, `start.sh` and a `model-skeleton.gguf`, not weights a llama.cpp or MLX runtime loads whole, so what they
occupy is not weights plus a cache that grows with the window. Out on the same ground, now for the whole family rather
than one preview.
[Edge0-145B-NVFP4](https://huggingface.co/Edge0/Edge0-145B-NVFP4).

**The rest are unchanged.** **SenseNova-Loop-9B-Preview** still needs the judgement in the entry of 2026-10-31.
**Nanbeige4.3 33B** has a v5.0.1 score and nothing else. **Inkling 2 Small** still has no weights. **Dory 1.0 4B** is
gated. **GLiDE-9B**, **Qwen3.8-27B-DSpine-b16**, **MiMo-V2.6-Flash**, **Kolibri 1**, **Apodex 1.1 Mini**, **S5-nano**,
**TwIL-8B**, **Air-26B-A4B**, **Hydrogen-1.0**, **Axion-1.0-35B**, **Kimi K3.1 Pro**, **ERNIE-5.5-Flash-Base**,
**LongCat-2.5**, **KLM-1.6**, **RWKV7-G1l** and **PLaMo 3 Translate** carry their rulings. Searched: the queries this
file lists, Hugging Face's newest text-generation feed, its trending feed, everything created since 2026-11-11 by
downloads, Ai2's own author feed, and two November release roundups.

### 2026-11-13 · Raon-1 nano is priced here, and the cache its card claims is the geometry its config states

**Raon-1 nano is a row.** Yesterday's open field closed on a second card rather than on a judgement: KRAFTON publishes two, and they
differ. The weights card says "3.1B total, including a 1.5B per-layer embedding table" against 1.5B effective; the GGUF card says
"3.2B parameters, including a 1.6B per-layer embedding table". They agree once the 55M multi-token-prediction module is taken out,
which the weights card states separately and the plain `Q4_K_M` file does not carry — 3.1B in the main model, 1.6B of it the per-layer
table, 1.5B left — so the row carries **3.1B total and 1.5B active**, the treatment Gemma 4 E4B already has here, because a token reads
24 rows of 256 out of that table and not the table. The **cache** was read rather than assumed, and the two forms are an order of
magnitude apart: the repository's own PyTorch code caches each MLA layer's keys and values materialised per head, `[B, H, T, 192]` and
`[B, H, T, 128]` over 32 heads, which would be 120 KiB a token, while the latent form the config describes is the 512-wide compressed
vector plus the 64 key channels the heads share — 1,152 bytes a layer, **6,912 bytes a token** over the 6 MLA layers, which is the
"about 7 KiB per token in BF16" both cards state for this build. Those 64 channels are not RoPE: the model is NoPE and the code says
they "are never rotated". Also **2,082,677,632 bytes = 2.08 GB** at KRAFTON's own Q4_K_M, **Apache 2.0**, **262,144** tokens, 18 of 24
layers Raon Delta Attention with a fixed-size state. Nobody rents it by the token: KRAFTON's playground and hosted API publish no
per-token price and the licence reserves the right to charge later, and OpenRouter's whole list carries no endpoint for it, so Granite
4.2 8B stands in as it does for the other small models here. Not on Artificial Analysis, checked by name and by URL.
[the weights](https://huggingface.co/KRAFTON/Raon-1-nano),
[the config](https://huggingface.co/KRAFTON/Raon-1-nano/raw/main/config.json),
[the GGUF](https://huggingface.co/KRAFTON/Raon-1-nano-gguf).

**GLiDE-9B is out on kind.** fastino's 7.94B (2026-11-01, bartowski's GGUF on 2026-11-12) returns a probability for every option of a
typed question and nothing else — "Nothing is generated", and its tags are `decision-model` and `classification`. Every payback here
sets a machine against the API a person would otherwise rent to write tokens, and this model writes none.
[GLiDE-9B](https://huggingface.co/fastino/GLiDE-9B).

**Olmo 3.1 32B Instruct has never been looked at here**, which makes it a gap in the back catalogue rather than a model from this
week: AI2's fully open 32B, created 2025-12-10, **Apache 2.0**, 21,063 downloads, with GGUFs from bartowski, unsloth
and lmstudio-community. It would be a legacy row, and this site prices 16 of those. Open: every figure. Worth a run of its own once the
candidates above are in.
[the weights](https://huggingface.co/allenai/Olmo-3.1-32B-Instruct),
[bartowski's GGUF](https://huggingface.co/bartowski/allenai_Olmo-3.1-32B-Instruct-GGUF).

**The rest are unchanged.** **SenseNova-Loop-9B-Preview** still needs the judgement in the entry of 2026-10-31. **Nanbeige4.3 33B** has
a v5.0.1 score and nothing else, and **Inkling 2 Small** still has no weights. **Dory 1.0 4B** is gated. **MiMo-V2.6-Flash**, **Kolibri
1**, **Apodex 1.1 Mini**, **S5-nano**, **TwIL-8B**, **Air-26B-A4B**, **Hydrogen-1.0**, **Axion-1.0-35B**, **Kimi K3.1 Pro**,
**ERNIE-5.5-Flash-Base**, **LongCat-2.5**, **KLM-1.6**, **RWKV7-G1l** and **PLaMo 3 Translate** carry their rulings. Searched: the
queries this file lists, Hugging Face's newest text-generation feed, its trending feed and everything created since 2026-11-12 by
downloads and by likes, and a November release roundup.

### 2026-11-12 · RWKV7-G1l is out on kind, and Raon-1 nano is the best-sourced candidate left

**RWKV7-G1l is ruled out, and it is the kind of model rather than the architecture that rules it out.**
Both cards say so in their own words. The weights card: "This checkpoint is a **base model** ... the included chat
template is a prompt interface, not a claim that the checkpoint is a safety-aligned assistant." The GGUF card is
blunter — "This is a base language model, not a safety-aligned instruction-tuned assistant ... the model may not
follow instructions consistently" — and its troubleshooting table answers "the model does not follow the requested
instruction" with "Remember that this is a base model." This site pays a machine back against the API a person would
otherwise rent, and every endpoint rents an instruction-following assistant, so a payback figure here would set a base
checkpoint against an instruct price. Nobody rents it either, on a read of the hosted lists, so even the stand-in would
be an instruct model. Same ruling as **ERNIE-5.5-Flash-Base** on 2026-11-10. The figures were read anyway, in case
BlinkDL ships an aligned G1: 61 layers and no attention layer at all, `num_heads` 64 by `head_dim` 64, **13,270,298,624**
parameters, **Apache 2.0**, a release context of **34,304 tokens**, and Q4_K_M at **8,457,371,584 bytes = 8.46 GB** in the
repository's own file table. With it goes the data-model question the backlog carried: nothing here needs a convention
for a model whose whole context is free, because the two hybrid rows that keep fixed-state layers already ignore them
and no row that would be all of them can be priced.
[the weights](https://huggingface.co/RWKV/RWKV7-G1l-13.3B-20261031),
[the GGUF](https://huggingface.co/shoumenchougou/RWKV7-G1l-13.3B-GGUF),
[the config](https://huggingface.co/RWKV/RWKV7-G1l-13.3B-20261031/raw/main/config.json).

**Raon-1 nano is next, and its card closes almost every field.** KRAFTON AI, created 2026-10-29, with the publisher's
own GGUF, MLX and LiteRT-LM builds up on 2026-11-10 — `raon-1-nano-Q4_K_M.gguf` at **2,082,677,632 bytes = 2.08 GB**,
1,893 downloads. It is an instruct model by its own card, "designed to follow instructions, maintain conversational
context, and call the right tools in both Korean and English", **Apache 2.0**, and natively **262,144** tokens, which
`max_position_embeddings` states again. The architecture is a hybrid this site has a convention for: **18 of the 24
layers are Raon Delta Attention with a fixed-size state and only the 6 latent-attention layers cache anything**, at
`kv_lora_rank` 512 and `qk_rope_head_dim` 64, so 1,152 bytes a token a layer and **6,912 bytes a token** in all, which
is the card's own "about 7 KiB per token in BF16" to the rounding. Open: the parameter count is a judgement rather
than a lookup, because the card gives **3.1B total of which 1.5B is a per-layer embedding table** and calls the model
1.5B effective; plus a score, a price and a capability note.
[the weights](https://huggingface.co/KRAFTON/Raon-1-nano),
[the GGUF](https://huggingface.co/KRAFTON/Raon-1-nano-gguf),
[the config](https://huggingface.co/KRAFTON/Raon-1-nano/raw/main/config.json).

**Three other new names, all closed.** **Qwen3.8-27B-DSpine-b16** (tencent, 2026-11-07, 207 likes) is a 2.03B draft
model for speculative decoding, so it runs beside Qwen3.8 27B rather than instead of anything. **Climb-1.1-Photon**
(2026-11-12) is a 0.75B fine-tune of Qwen3.5. **Synin-Quantum-1.0-300B-A47B-Base-PT** (2026-11-12) is a base model and
a re-upload of ERNIE 4.5's architecture, out on kind and on size. Searched: the queries this file lists, Hugging Face's
newest text-generation feed and its trending feed, and a November release roundup.
[DSpine](https://huggingface.co/tencent/Qwen3.8-27B-DSpine-b16).

**The index count has moved, and not by much.** Qwen3.8 Flash Next now carries **29 on v5.0.1**, which the count of 10
read on 2026-11-08 did not include, so at least 11 of the 54 scored rows here are on the new index. Ling 3.1 flash
still reads N/A there, "No publicly available API". The leaderboard answers a fetch truncated, so the count itself
wants the full re-read its backlog item describes rather than a figure off a partial page.
[Qwen3.8 Flash Next](https://artificialanalysis.ai/models/qwen3-8-flash-next).

**The rest are unchanged.** **SenseNova-Loop-9B-Preview** still needs the judgement in the entry of 2026-10-31.
**Nanbeige4.3 33B** has a v5.0.1 score and nothing else. **Inkling 2 Small** still has no weights. **Dory 1.0 4B** is
gated. **S5-nano**, **TwIL-8B**, **Air-26B-A4B**, **Hydrogen-1.0**, **Axion-1.0-35B**, **Kimi K3.1 Pro**,
**ERNIE-5.5-Flash-Base**, **LongCat-2.5**, **KLM-1.6** and **PLaMo 3 Translate** carry their rulings.

### 2026-11-11 · GLM-5.3-SLIM is a row here, and the cache figure it waited on is on its own card

**GLM-5.3-SLIM is priced.** The one open field was the cache: GLM-5.3 attends through a DSA indexer, which no row here
described, so it could not be assumed from the geometry of anything else. It did not need assuming. GLM-5.3's own
`config.json` gives **78 layers, `kv_lora_rank` 512 and `qk_rope_head_dim` 64**, so every layer caches a 576-wide latent,
1,152 bytes a token, and `indexer_types` lists **21 "full" against 57 "shared"**, so only the 21 hold index keys of their own.
Scantist's card then states what llama.cpp reports for this exact build: **93 KiB a token, MLA 87.75 KiB plus DSA indexer
5.25 KiB**, which is 78 x 1,152 and 21 x 256 to the byte. So the row carries `kv_bytes_per_token_total` **95,232** and
`kv_cache_gb_per_8k` **0.780**, and nothing in it is assumed. The six shards come to **179,861,261,600 bytes = 179.86 GB**
off the repository's own blob sizes, the card gives **563B** parameters after pruning, the licence is the **GLM-5.3 License**
passed through from the base, and `max_position_embeddings` is **1,048,576**. Active parameters are the figure neither card
states: [Artificial Analysis](https://artificialanalysis.ai/models/glm-5-3) gives GLM-5.3 **40B of 753B**, and the pruning
cuts the experts a layer holds, not the eight it routes a token to, so the active count is unchanged. The score is the one
thing still missing: Artificial Analysis has placed GLM-5.3 at 32 on **v5.0.1 only**, which this site does not yet rank on,
and has not placed the pruned build at all, so the row reads "not listed" the way Arete and Nanbeige4.3 do. Price: nobody
rents a pruned build, and the stand-in is **GLM-5.3 itself at $0.0699 in and $1.40 out at Wafer**, the cheapest of 45 active
endpoints, which needed a stand-in that borrows from a model this site prices no row for.
[the repository](https://huggingface.co/Scantist/GLM-5.3-SLIM-GGUF),
[the config](https://huggingface.co/zai-org/GLM-5.3/raw/main/config.json),
[the licence](https://huggingface.co/zai-org/GLM-5.3/raw/main/LICENSE).

**Four new names, all closed.** **LongCat-2.5** (meituan-longcat, created 2026-11-04, 490 downloads, MIT) is
1.78T parameters by `safetensors.total`, so past the 384 GB usable of the roomiest machine here at any quantisation
this site would enter. **KLM-1.6** (MinimaLabs, 2026-11-09) is a 0.099B base model, out on kind twice over.
**mirage** (Cactus-Compute, 2026-11-05, 14,615 downloads) ships one `.cact` file for Cactus's own runtime and is an
object-detection and OCR model rather than a language model. **S5-nano** (maritaca-ai, 2026-11-02, 1,249 downloads)
is a 4.66B Portuguese fine-tune on Qwen3.5's architecture, Apache 2.0, with no GGUF; worth a second look if one
appears, though Qwen3.5 4B is already priced at the same size. Searched: the queries this file lists, Hugging Face's
newest text-generation feed and both trending feeds off the API, and a November release roundup.
[LongCat-2.5](https://huggingface.co/meituan-longcat/LongCat-2.5),
[S5-nano](https://huggingface.co/maritaca-ai/S5-nano).

**The rest are unchanged.** **SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need a judgement first, in the entry
of 2026-10-31. **Nanbeige4.3 33B** has a v5.0.1 score and nothing else. **Inkling 2 Small** still has no weights.
**Dory 1.0 4B** is gated. **TwIL-8B**, **Air-26B-A4B**, **Hydrogen-1.0**, **Axion-1.0-35B**, **Kimi K3.1 Pro**,
**ERNIE-5.5-Flash-Base** and **PLaMo 3 Translate** carry their rulings.

### 2026-11-10 · Arete-27B is a row here, and GLM-5.3-SLIM's own card closes two of the three fields it was waiting on

**Arete-27B became addable today, and it is priced.** The entry of 2026-11-09 said it was the best-sourced candidate
left and waited only on a GGUF to size. bartowski published one on 2026-11-06, 53,927 downloads, so every field could
be read today: **Q4_K_M at 17,203,416,064 bytes = 17.20 GB**, and an `mmproj` at f16 of **927,607,104 bytes = 0.93 GB**,
both off the repository's own blob sizes. Parameters are **27.36B**, the 54,713,457,120 bytes of bf16 weights in the
repository's `model.safetensors.index.json` halved, which is not a figure the card states: the card says "27B". The base
model's own index comes to 27.78B, and the 0.42B between them is the multi-token-prediction head Nous disabled in
training and did not ship, the 15 `mtp.*` tensors in Qwen's index being absent from Arete's. The cache geometry is read
off Arete's own `config.json` and is Qwen3.8 27B's to the layer: 64 layers, every fourth one full attention, 4 KV heads
at 256 wide, 262,144 positions. The card says the fine-tuning ran at 64k and changed no layer, with the vision encoder
frozen, so the row carries the base's geometry the way KAT-Coder and Clover carry theirs. Licence is **Apache 2.0** in
the repository's own `LICENSE`. Nobody rents it, on a read of OpenRouter's whole model list today, so Qwen3.8 27B stands
in at $0.039 and $1.25. Artificial Analysis has not placed it: its Nous Research creator page lists seven Hermes and
DeepHermes models and no Arete, and `/models/arete-27b` is a 404.
[the repository](https://huggingface.co/NousResearch/Arete-27B),
[the GGUF](https://huggingface.co/bartowski/NousResearch_Arete-27B-GGUF),
[the licence](https://huggingface.co/NousResearch/Arete-27B/raw/main/LICENSE),
[Artificial Analysis on Nous Research](https://artificialanalysis.ai/models/creators/nous-research).

**GLM-5.3-SLIM needs less than the 2026-11-09 entry thought.** Its card states the pruned parameter count outright,
**563B against the 753B of the 256-expert build**, and the layer geometry with it: `glm-dsa.block_count` 79 to 78,
the MTP layer `blk.78` removed, dense layers 0-2 and MoE layers 3-77, every other tensor byte-identical to Unsloth's
`UD-IQ2_M`. So two of its three open fields are closed. What is left is the cache: GLM-5.3 attends through a DSA
indexer, which is not the geometry `architecture` describes on any row here, and until that is read rather than
assumed the row cannot carry a `kv_cache_gb_per_8k` the validator would recompute. The stand-in price is the other,
and GLM-5.3-Flash is the obvious one. [the repository](https://huggingface.co/Scantist/GLM-5.3-SLIM-GGUF).

**Nothing else is addable, and four names are closed.** **Kimi K3.1 Pro** (created 2026-11-02, 30,721 downloads) is
2.8T parameters with 104B active, past the 384 GB usable of the roomiest machine here at any quantisation this site
would enter. **ERNIE-5.5-Flash-Base** is a base model rather than an instruct one, and its licence is limited to a
defined territory. **PLaMo 3 Translate** is four translation models under a revenue-conditioned community licence, so
out on kind. **Inkling 2 Small** has no weights: Thinking Machines announced it on 2026-11-05 at 594B total and 17B
active, on its own Tinker platform, with Apache 2.0 promised after external safety testing, and nothing has appeared
on Hugging Face since. Searched: the queries this file lists, Hugging Face's newest text-generation feed off the API,
and the weekly local-AI roundup for 31 October to 6 November.
[Kimi K3.1 Pro](https://huggingface.co/moonshotai/Kimi-K3.1-Pro),
[ERNIE-5.5-Flash-Base](https://huggingface.co/baidu/ERNIE-5.5-Flash-Base),
[the roundup](https://toolhalla.ai/blog/this-week-in-local-ai-2026-11-06).

### 2026-11-09 · Reka Edge 2603 is ruled out on licence, and the vision judgement it waited on turned out to be made already

**No candidate is addable today, and the run went on the vision judgement instead.** The searches were the ones this
file lists, plus Hugging Face's newest text-generation feed and its trending list off the API, and a November release
roundup. Everything new is already here, already ruled out, or a requantisation, an abliteration or a finetune.

**Reka Edge 2603 is out on licence, and vision is not what rules it out.** The judgement this file has carried since
2026-10-11 was whether this site prices a vision-language model at all, and the survey behind today's change answers
it: **24 of the 69 rows already read images**, Gemma 3 and Gemma 4 among them, and the site has been pricing them at
their language weights all along. So a VLM is a row here, at its language weights, with the projector named beside
them. What stops Reka Edge is its `LICENSE`, **Business Source License 1.1**, whose Usage Limitation forbids
"Operating, hosting or offering the Licensed Work as a hosted model, vision language model API or inference service".
No endpoint for it can legally exist, so there is no rental price for a machine to pay back against, and
`cloud_equivalent` could only ever be a stand-in. Production use needs a commercial licence from Reka above $1M of
annual gross revenue, and for any government, public-sector or academic body at any size. The two conditional
licences here — LFM 1.0 and the MiniMax Community License — are conditions on commercial use, and all five of their
rows have a real paid endpoint; this one closes off the comparison the site is built on. The repo is also unchanged
since 2026-04-24 at 1,177 downloads.
[the licence](https://huggingface.co/RekaAI/reka-edge-2603/raw/main/LICENSE),
[the repo](https://huggingface.co/RekaAI/reka-edge-2603).

**GLM-5.3-SLIM is a new candidate, and it puts GLM-5.3 inside this site's memory for the first time.** Scantist
published a neural-architecture-search pruning of `zai-org/GLM-5.3` down to 192 experts, quantised UD-IQ2_M with an
imatrix, created 2026-11-02, 1,295 likes and 7,884 downloads. Its six shards total **179,861,261,600 bytes = 179.86
GB** off the repo's own blob sizes, which is inside the 384 GB usable of the roomiest machine here and just under
GLM-5.3-Flash's 188.99 GB, where GLM-5.3 itself was ruled out on size. What it still needs: the parameter count after
pruning, the layer geometry (the pruning cuts experts, so the cache should be GLM-5.3's, and that wants reading rather
than assuming), and a `cloud_equivalent` — nobody serves a pruned build, so the stand-in would be GLM-5.3-Flash. The
licence is GLM-5.3's own, passed through. Two judgements come with it: a pruned derivative is not the model it is
named after, and IQ2_M is a two-bit build, which the site carries once already on Nemotron 3.5 Bolt.
[the repository](https://huggingface.co/Scantist/GLM-5.3-SLIM-GGUF).

**Three names closed.** **Pika H3 Flex** ([Pika-Labs](https://huggingface.co/Pika-Labs/Pika-H3-Flex)) is a
text-to-video model published as adapters on MiniMax H3, so it is out on kind. **Qwen4 does not exist**: the
`Qwen4-27B` and `Qwen4-Flash-Next` repositories are third-party renames, and Qwen itself has published no new text
model since Qwen3.8-Flash-Next on 2026-08-24. **Drex Max v1** and **Qwen3.8-27B-DSpine-b16** keep their rulings.

**The rest are unchanged.** **Arete-27B** is the best-sourced candidate left and still has no GGUF to size.
**SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need a judgement first, in the entry of 2026-10-31.
**Nanbeige4.3 33B** has a v5.0.1 score and nothing else. **Inkling 2 Small** still has no weights. **Dory 1.0 4B**
is gated. **TwIL-8B** and **Hydrogen-1.0** carry their 2026-11-08 rulings.

### 2026-11-08 · Nothing to price, and the index this site ranks on has been replaced rather than revised

**No candidate is addable today, and the run went on the v5.0 backlog item instead.** The searches were the ones this
file lists, plus Hugging Face's newest text-generation feed, its trending text-generation list, and Artificial
Analysis's open-weights launch page.

**Artificial Analysis is on Intelligence Index v5.0.1, and it has been run on 10 of the 54 models scored here.** The
leaderboard names the version itself, and its own model list carries a v5.0.1 score for Gemma 4 31B (4.38 against 15
on v4.3), Qwen3.8 27B (20.11 / 34), Mistral Small 4 (4.30 / 11), Muse Glimmer 30B (6.34 / 18), Inkling Small (12.91 /
26), Granite 4.2 8B (5.10 / 12), Nemotron 3.5 Lightning (5.53 / 14), GLM-5.3-Flash (27.80 / 42), MiniMax M3.1 Flash
(29.06 / 43) and Beam 1.0 (17.73 / 30), and `null` for the other 44 — checked on the board and again on the model
pages of Llama 3.1 8B, Qwen3.8 Flash Next, Qwen3.6 27B, GLM-4.5-Air and MiniMax M2.7. The nine evaluations it counts
are not the old ones either: Terminal-Bench 4.0, FrontierCode 2.0, CritPt v2 Hard, HLE Diamond, GDPval, MLCR, SciCode,
Terminal-Bench Science and AutomationBench. So the re-read that item wanted cannot be done on one scale yet; today's
LOG entry has what was done instead.
[the leaderboard](https://artificialanalysis.ai/leaderboards/models).

**TwIL-8B is out on licence, and the question is answered rather than left open.** Its `LICENSE.md` is the **webAI
Non-Commercial License ver. 1.0**, whose 3.3 reads "The Work and any derivative works thereof only may be used or
intended for use non-commercially", and the card states `license_name: webai-non-commercial-license-ver.-1.0`. The
`apache-2.0-LICENSE.txt` sitting beside it is the Granite 4.2 8B base's, passed through: webAI's **Air-26B-A4B**
(created 2026-11-04, 9,776 downloads), one GGUF of `google/gemma-4-26B-A4B-it` with an `mmproj` projector, carries the
identical pair of files under the same non-commercial name. Two licences here are conditional on commercial use
rather than closed to it — LFM 1.0 on the three Liquid rows and the MiniMax Community License, which M3.1 Flash's row
names as wanting notice — and webAI's permits none at all, with no threshold or notice that unlocks it. The people
this site is for are costing out machines for work. And the row would be a near-duplicate besides: Granite 4.2 8B is
priced here at 5.35 GB on the same 40 layers at 8 KV heads by 128, against TwIL's 5.35 GB from 5,347,917,568 bytes, so
the page would answer every question the Granite page already answers.
[the licence](https://huggingface.co/webAI-Official/TwIL-8B/blob/main/LICENSE.md),
[the card](https://huggingface.co/webAI-Official/TwIL-8B),
[Air-26B-A4B](https://huggingface.co/webAI-Official/Air-26B-A4B-gguf).

**Two more names, both ruled out.** **Hydrogen-1.0** ([deep-principle](https://huggingface.co/deep-principle/Hydrogen-1.0),
created 2026-10-31, 26,011 downloads) is a 753.33B GLM-5.3 finetune by `safetensors.total` 753,329,940,480, published
BF16 across 303 shards, MIT on the card. Nobody has quantised it, and at GLM-5.3-Flash's four-bit rate of 188.99 GB
for 321.3B parameters the same weights would want about 443 GB against the 384 GB usable of the roomiest machine here,
so it runs on nothing this site prices. **Qwen3.8-27B-DSpine-b16**
([tencent](https://huggingface.co/tencent/Qwen3.8-27B-DSpine-b16), created 2026-11-07) is 2,025,912,064 parameters,
Apache 2.0, tagged `draft-model` and `speculative-decoding`: a draft model to run in front of Qwen3.8-27B rather than
one anybody runs on its own. Out on kind, the same ruling as Drex Max v1.

**The rest are unchanged.** **Reka Edge 2603** is the best-sourced candidate left and still needs the vision
judgement. **Arete-27B** is a Qwen3.8-27B finetune with no GGUF to size. **SenseNova-Loop-9B-Preview** and
**RWKV7-G1l** each need a judgement first, in the entry of 2026-10-31. **Nanbeige4.3 33B** has a v5.0.1 score and
nothing else, so it waits on the item above. **Inkling 2 Small** still has no weights. **Dory 1.0 4B** is gated.

### 2026-11-07 · Nothing new to price, three names recorded for the first time, and Nanbeige4.3 33B has a score now

**No candidate is addable today, and the run went on the backlog instead.** The searches were the ones this file
lists, plus Artificial Analysis's open-weights launch page and the trending text-generation list. Everything new
either is already here, is already ruled out, or has no file to size.

**Nanbeige4.3 33B has an index score, and it is on the v5.0 scale.** Artificial Analysis lists it at **20 on
Intelligence Index v5.0**, dated 2026-11-05, which is the first score this file has seen published on v5.0 for a model
already in `data/models.json`. Its row here is unscored, so this is the one figure that would move it onto the
leaderboard — but every other row says v4.3, and mixing the two scales on one table is the thing the backlog's v5.0
item exists to stop. It goes in with that item, not before it.
[the launch page](https://artificialanalysis.ai/articles/recent-open-weights-model-launches).

**Three names this file has not recorded, none of them addable yet.**
**TwIL-8B** ([webAI](https://huggingface.co/webAI-Official/TwIL-8B), created 2026-10-14, 15,324 downloads) is the best
of them and worth chasing: a GRPO finetune of `ibm-granite/granite-4.2-8b`, which is a row here already, with the
publisher's own `TwIL-8B-Q4_K_M-balanced.gguf` at **5,347,917,568 bytes** beside a verbose build 320 bytes off it, and
`config.json` giving 40 layers at `num_key_value_heads` 8, `hidden_size` 4096 over 32 heads and `max_position_embeddings`
131,072. `safetensors.total` is 8,791,592,960. What stops it is the licence: the repo says `other` and carries both a
`LICENSE.md` and an `apache-2.0-LICENSE.txt`, and which one governs the weights has to be read before a row claims
either. [the config](https://huggingface.co/webAI-Official/TwIL-8B/raw/main/config.json).
**ERNIE-5.5-Flash-Base** ([baidu](https://huggingface.co/baidu/ERNIE-5.5-Flash-Base), created 2026-10-21) is a 286.2B
mixture of experts by `safetensors.total` 286,245,697,882, published fp8 across 128 shards, licence `other`. It is a
**base** model rather than an instruct one, nobody has quantised it, and this site prices neither, so there is nothing
to enter.
**Axion-1.0-35B** ([Axion1-0](https://huggingface.co/Axion1-0/Axion-1.0-35B), created 2026-10-16, 919 downloads) is
35,107,181,936 parameters on a `qwen3_5_moe` architecture, Apache 2.0, tagged `image-text-to-text` and `reproduction`.
No GGUF, and it needs the vision judgement Reka Edge needs.

**Drex Max v1 is ruled out on kind.** Nace AI published weights for a dense 27B around 2026-11-01, and it is not a
model that generates text: it answers a typed question about a context by returning a probability for each of up to 255
options. This site prices tokens in and out against an API's token prices, and a model with no output tokens has no
figure on either side. Its licence is Open RAIL-M, free below $1M of revenue or funding, which no row here carries
either. Same ruling as Shieldstral 1.0 on 2026-10-11.
[the write-up, sponsored by Nace AI](https://www.marktechpost.com/2026/11/01/nace-ai-open-sources-drex-max-v1-local-inference/).

**The rest are unchanged.** **Inkling 2 Small** scores 31 on the index and its weights are still not published, which
is the only thing between it and a row. **NVIDIA Cosmos 3** (2026-11-05) is interactive world models, not this site's
subject, as Cosmos was on 2026-10-19. **DeepSeek V4.1-Flash** came back as the month's headline open release and is
already ruled out on size (2026-10-19). **Kimi-K3.1-Pro** is out on size at 2.78T (2026-11-06). **Arete-27B** is
unchanged at 989 downloads with still no GGUF to size. **Reka Edge 2603** is the best-sourced candidate left and needs
the vision judgement. **SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need a judgement first (2026-10-31),
**Hydrogen-1.0** carries its 2026-10-31 judgement, and **Dory 1.0 4B** is still gated.

### 2026-11-06 · Ripple-65B-Preview is a row, somebody rents it now, and the card's own ceiling is half the config's

**Ripple-65B-Preview is priced here, and every field was read today.** Dense, not a mixture of experts, and the card
says so twice: "a 65B parameter dense Transformer model pretrained on 12 trillion tokens", with the comparison table
giving active params as **65B** against total **65B**. `safetensors.total` is 64,782,689,360 off the HF API. `config.json`
gives 80 layers at `num_key_value_heads` 8 by `head_dim` 128, `layer_types` four `sliding_attention` to one
`full_attention` for 64 windowed to 16 growing, `sliding_window` 1024, and no `num_global_key_value_heads`, so both
groups share a geometry. That puts the cache at 0.805 GB per 8k, a third of Llama 3.3 70B's 2.684 at a comparable size,
which is the page's point: the window is the whole of the difference between them. Apache 2.0 off the repository and the
LICENSE file.

**The four-bit is two quantisers' figure, and the gap between them is not model.** `Ripple-65B-Preview-Q4_K_M.gguf` is
38,798,820,576 bytes at [AtomicChat](https://huggingface.co/AtomicChat/Ripple-65B-Preview-GGUF) and 38,798,813,312 at
[mrfakename](https://huggingface.co/mrfakename/Ripple-65B-Preview-GGUF), 7,264 bytes apart; their Q8_0 totals are
68,840,113,568 and 68,840,106,304, the same 7,264 apart. A constant gap across two precisions is metadata, not weights,
so 38.80 GB is the row. It comes to 4.79 bits a parameter, inside the 4.34-to-5.37 band every other four-bit row here
sits in. AtomicChat also ships an `AD-Q4_K_M` at 40,426,079,712 on its own recipe, which is not the file priced.

**Two judgements, and the sources settle both.** The first was the ceiling: `max_position_embeddings` is 2,097,152 and
the card states "support for up to 1Mi (1,048,576 tokens) of context". The card wins, and the note says what the other
figure is — long-context training and LC SFT both ran at 2M sequence length, which the recipe table states. GMI Cloud,
the one endpoint renting it, also serves 1,048,576, so three sources agree on what you actually get. The second was
speed: the only published figure is "250 tok/s on 2xB200 batch=8", neither a machine priced here nor one request at a
time, so no throughput row and the page says in words what the estimate assumes.

**Somebody rents it, which the 2026-11-05 entry could not say.** `ricursiveai/ripple-65b-preview` is live on
[OpenRouter](https://openrouter.ai/ricursiveai/ripple-65b-preview) at **$0.20 / $0.60** per million, one endpoint, GMI
Cloud, bf16 at the full 1M window, read twice today against OpenRouter's 458 models. So the row is an exact match
rather than a stand-in. Artificial Analysis 404s on the model page and lists neither "Ripple" nor "Ricursive" on the
leaderboard, so the score is null with a TODO and no pair rule reaches it, hence no head-to-head.

**Ricursive names a machine this site prices, and the claim checks out.** The card says "At only 65B total parameters,
the model can fit on consumer hardware such as the NVIDIA DGX Spark." On this site's arithmetic the weights and the
whole 1M window come to 107.79 GB against the Spark's 119.5 GB usable, so it holds at every window, not just at a short
one. That is the first time a publisher's hardware claim here could be tested against a machine already in the data.
[the weights](https://huggingface.co/ricursiveAI/Ripple-65B-Preview),
[the config](https://huggingface.co/ricursiveAI/Ripple-65B-Preview/raw/main/config.json).

**Two worth recording, neither chased.** **Arete-27B** ([NousResearch](https://huggingface.co/NousResearch/Arete-27B),
created today, 0 downloads, 7 likes, Apache 2.0, 27,356,728,560 parameters) is a supervised finetune of Qwen3.8-27B with
"no architectural modification" by its own card, so it would carry that row's geometry and cache exactly, the way
KAT-Coder and Clover are priced; nobody has quantised it yet and there is no GGUF to size, so it waits. **Kimi-K3.1-Pro**
([moonshotai](https://huggingface.co/moonshotai/Kimi-K3.1-Pro), created 2026-11-02, 1,450 likes, trending first) is out
on size with a figure this time: `safetensors.total` 2,780,110,363,392, so 2.78T parameters, which at any four-bit is
past 384 GB usable by a factor of three and runs on nothing here at any window. Its licence is its own
`kimi-k3.1-pro`, not an open one, and it is `image-text-to-text`. Same ruling as Kimi K3 on 2026-10-09.

**Nothing else new with its own weights.** The searches were the ones this file lists, plus the 100 newest
text-generation repositories and the trending list. Everything else created today is a requantisation, an abliteration,
a LoRA, an MLX or OpenVINO export, or coursework. **Reka Edge 2603** is next on a vision judgement,
**SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need a judgement first (2026-10-31), **Hydrogen-1.0** still carries
its 2026-10-31 judgement at 19,960 downloads, and **Dory 1.0 4B** is still gated.

### 2026-11-05 · Clover-35B-A3B-Preview is a row, and Ripple-65B-Preview is the new front of the queue

**Clover-35B-A3B-Preview is priced here, and the block-diffusion judgement is made on the page rather than in the
estimate.** Every field was re-read today: 40 layers with `layer_types` alternating three `linear_attention` to one
`full_attention` for 10 full-attention layers, `num_key_value_heads` 2 by `head_dim` 256, `max_position_embeddings`
131,072, all off `config.json`; `safetensors.total` 34,661,350,848 off the HF API against the card's "approximately
3B active parameters per token"; Apache 2.0 and the Qwen3.6-35B-A3B base off the repository; and
`Clover-35B-A3B-Preview-Q4_K_M.gguf` at 22,998,009,248 bytes off DiffuSpace's own GGUF repository, which also
states the three sizes in GiB and in decimal, so the 23.00 GB is the publisher's own arithmetic as well as this
site's. That geometry is the Qwen3.6 35B-A3B row's to the layer, so the cache is 0.168 GB per 8k and the price is
that row's as a finetune, the way KAT-Coder's is: $0.05 / $0.70 at Darkbloom, cheapest of 11 active endpoints on
both prices, re-read today. Nobody rents Clover itself, on two reads of OpenRouter's 454 models, and Artificial
Analysis 404s on it, so the score is null with a TODO and no pair rule reaches it.

**The judgement was speed, and no published figure is on a machine this site prices.** The launch blog gives three:
680 tokens a second on a single GB300 at BF16 and batch size 1, 515 on an H200 against 365 for a DFlash2 Qwen, and
101.8 on MATH-500 from an INT4 build on a 16 GB RTX 5070 Ti against 48.5 for similarly sized MiniCPM and Qwen
models. None of those machines is priced here, the 16 GB card holds neither the 23.00 GB four-bit this row prices
nor the 19.59 GB Q4_0, and the blog does not say what it offloaded, so none of them is a throughput row. The page
keeps this site's bandwidth estimate and says in words what it assumes: one pass over the active weights a token,
where block diffusion can settle more than one token a step. The ceiling note says the other thing a reader needs,
that the 128k covers the prompt and the response together, which the card states twice.
[the weights](https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview),
[the GGUF](https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview-GGUF),
[the blog](https://diffuspace.ai/blog/clover-35b/).

**Ripple-65B-Preview is new and well-sourced, and it is the next candidate.**
[`ricursiveAI/Ripple-65B-Preview`](https://huggingface.co/ricursiveAI/Ripple-65B-Preview) (created 2026-11-04, 939
downloads, 239 likes, Apache 2.0) is a dense model, not a mixture of experts: `safetensors.total` 64,782,689,360,
80 layers at `num_key_value_heads` 8 by `head_dim` 128, `layer_types` 64 `sliding_attention` at a 1,024-token
window to 16 `full_attention`, and `max_position_embeddings` 2,097,152, which would be the longest ceiling here.
The publisher ships NVFP4 and DFlash2 builds but no GGUF; two community `Q4_K_M` files agree, 38,798,820,576 bytes
at [AtomicChat](https://huggingface.co/AtomicChat/Ripple-65B-Preview-GGUF) and 38,798,813,312 at
[mrfakename](https://huggingface.co/mrfakename/Ripple-65B-Preview-GGUF), 7,264 bytes apart, and their Q8_0 totals
agree as closely, so 38.80 GB is two quantisers' figure. What is left is the card: the active-parameter and
licence lines were read off the API's `cardData`, and the next run reads the card itself for the context claim and
for whether the 2M window is conditional.

**Nothing else new with its own weights today.** The searches were the ones this file lists, plus the 200 newest
text-generation repositories and the trending list. Two names are worth recording and neither was chased:
**Moon-Beam-8B-A1B-Preview** ([tablinum](https://huggingface.co/tablinum/Moon-Beam-8B-A1B-Preview), created today,
0 downloads, MIT, 7,893,389,856 parameters on a `bailing_hybrid` backbone), too new to have a download or a GGUF;
and **Hydrogen-1.0** ([deep-principle](https://huggingface.co/deep-principle/Hydrogen-1.0)), now at 19,960
downloads and 247 likes, still carrying the judgement this file left on it on 2026-10-31. Everything else created
today is a requantisation, an abliteration, a LoRA, an ONNX or OpenVINO export, or coursework. **Reka Edge 2603**
is behind Ripple on a vision judgement, **SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need a judgement
first, and **Dory 1.0 4B** is still gated.

### 2026-11-04 · Nothing new with its own weights, and three quantisers settle the Spark-X2.6 4B figure

**The Spark-X2.6 4B backlog item is closed, and the answer was on Hugging Face all along.** This file wrote on
2026-11-01 that no community four-bit of the 4B existed; three do, and they agree. `Q4_K_M` is
**2,600,225,568** bytes at [mradermacher](https://huggingface.co/mradermacher/Spark-X2.6-4B-GGUF),
**2,600,225,152** at [ss-lab](https://huggingface.co/ss-lab/Spark-X2.6-4B-GGUF) and **2,600,225,120** at
[prithivMLmods](https://huggingface.co/prithivMLmods/XHToken-Spark-X2.6-4B-GGUF), within 450 bytes of each other
and within 1,216 bytes of the 2.5's, which four quantisers publish at 2,600,224,xxx: XHToken's own, abenzerps',
sizzlebop's and ngquocvinh's. bartowski's 4B is 2,621,104,768 on his own recipe, Myric's 2,544,472,416, and
`iiinnnn88/Spark-X2.6-4B-GGUF` and `Felladrin/gguf-sharded-Q4_K_M-Spark-X2.6-4B` are XHToken's own file
re-uploaded whole and in seven shards. Every repository's Q8_0 lands on 4,375,021,8xx–4,375,022,3xx and every
bf16 on 8,229,920,xxx–8,229,921,xxx, so the weights themselves are not in question.

**Reading the two headers accounts for every byte of the 0.94 GB gap, and none of it is model.** Both files say
`general.file_type` 15, the Q4_K_M label. mradermacher's has 290 tensors and a tied `token_embd.weight` at
**Q6_K** (0.275 GB). XHToken's has 291: `token_embd.weight` at **BF16** (0.671 GB), a separate `output.weight`
at **Q8_0** (0.357), the 36 `attn_output` projections at Q8_0 where mradermacher has Q4_K (0.401 against 0.212),
and the 36 `attn_gate` tensors at BF16. Those three choices come to 943,216,640 bytes against an observed
943,215,744. The row is re-priced at **2.60 GB** today, the same rule the 1.7B row was priced on: this site's
weights figure is what a four-bit of the whole model costs. The 2.5's 2.60 GB needed no change, so the backlog
item's "re-price both" resolves to one row moving and the other confirmed where it stood.

**Nothing new with its own weights today.** The searches were the ones this file lists, plus the 120 newest
text-generation repositories and the trending list. Three names are worth writing down, none chased:
**RakutenAI-3.0.1** ([Rakuten](https://huggingface.co/Rakuten/RakutenAI-3.0.1), created today, 1 like, Apache
2.0), a DeepSeek-V3-architecture finetune of RakutenAI-3.0 whose `safetensors.total` is **684,489,845,504**, so
a four-bit would sit on the 384 GB line this site's roomiest machine draws and it has no GGUF; and two
derivatives that are not their own models, **Phoenix-69B-A6.6B** (a pruned, distilled GGUF of
Qwen3.8-Flash-Next, 0 downloads) and **Gemory-26B-A4B** (an abliterated LoRA merge of Gemma 4 26B-A4B).
Everything else created today is a requantisation, an export, an abliteration or coursework. **Clover-35B-A3B-Preview**
is still the best-sourced candidate, with the block-diffusion judgement of yesterday's entry left to make.
**Reka Edge 2603** is behind it on a vision judgement, **SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need
a judgement first, and **Dory 1.0 4B** is still gated.

### 2026-11-03 · Nothing new with its own weights, and Clover-35B-A3B has its publisher's own four-bit now

**Hy-Memory 30B-A3B is a row here.** Every field was re-read today off the repository and both open fields are
settled: nobody rents it, on two reads of OpenRouter's 453 models, so it is priced as GLM-4.7-Flash, the nearest
current hosted model by size, and Artificial Analysis does not list it — only Hy3 and Hy3-preview carry Tencent's
name on today's leaderboard. One correction to yesterday's entry: this site states a cache in billions of bytes,
so 48 layers at 4 KV heads by 128 is **0.805 GB per 8k**, not the 0.75 the entry wrote, which is the same number
in GiB. Tencent's `Q4_K_M` at 18,236,702,464 bytes and rapatsky's at 18,236,702,240 agree to 224 bytes, so the
18.24 GB is two quantisers' figure rather than one publisher's.

**Artificial Analysis has moved again, to Intelligence Index v5.0**, read off the leaderboard today: nine
evaluations, among them AA-Briefcase v1.1, Terminal-Bench 4.0 and FrontierCode 2.0. The backlog item for re-reading
the 54 scores now has v5.0 as its target, not the v4.3.2 it was written against.

**Clover-35B-A3B-Preview is the best-sourced candidate on this list, and one judgement decides it.**
`Diffuspace/Clover-35B-A3B-Preview` (created 2026-10-24, 3,017 downloads, 233 likes, Apache 2.0) has the publisher's
own GGUF repository now, created 2026-10-29 and already at 43,329 downloads, where this file last recorded community
builds only: **`Clover-35B-A3B-Preview-Q4_K_M.gguf` at 22,998,009,248 bytes (23.00 GB)**, with Q4_0 at 19.59 and Q8_0
at 37.86. `config.json` is `CloverMoeModelLM`: **40 layers**, `layer_types` alternating three `linear_attention` to one
`full_attention` for **10 full-attention layers**, `num_key_value_heads` **2** by `head_dim` **256**,
`max_position_embeddings` **131,072**, one shared expert. The HF API gives `safetensors.total` **34,661,350,848**, and
the card says "35B-parameter mixture-of-experts backbone with approximately 3B active parameters per token". That is
the same 40/10/2/256 geometry as the Qwen3.6 35B-A3B row here, which the card says it was built from, so the price
would be that row's as a finetune the way KAT-Coder's and Ornith's are. **The judgement is block diffusion.** The card
calls it "block diffusion generation" and the config carries a `denoising_config` and a `mask_token_id`: it does not
generate one token at a time, so this site's speed estimate, which divides memory bandwidth by the bytes a token
reads, is not obviously the right model for it. The run that adds it either finds a published tokens-a-second figure
or says on the page what the estimate assumes.
[the weights](https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview),
[the GGUF](https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview-GGUF).

**Nothing new with its own weights today.** The searches were the ones this file lists, plus the 250 newest
text-generation repositories and the trending list. Every repository created today is a requantisation, an
abliteration, a LoRA, an ONNX or OpenVINO export, a tournament checkpoint or coursework, and none has a download yet.
Of the two names written down yesterday, **Hemmingway-1.5** is at 2,348 downloads from 2,201 with no GGUF of any kind,
and **Hydrogen-1.0** ([deep-principle](https://huggingface.co/deep-principle/Hydrogen-1.0), 56 downloads, 212 likes)
now reports `safetensors.total` **753,329,940,480**: a four-bit of three quarters of a trillion parameters lands well
past the 384 GB this site's roomiest machine hands a model, so it is out on size whenever a four-bit appears.

### 2026-11-02 · Hy-Memory 30B-A3B goes to the front of the queue, on 48 layers that all cache the whole context

**Tencent's `Hy-Memory-30B-A3B` is citable on every architecture field and its publisher ships the four-bit
itself.** Created 2026-10-15, 6,130 downloads on the weights, Apache 2.0 off the repository tag. `config.json`
is `HYV3ForCausalLM`: **48 layers**, `num_key_value_heads` **4** by `head_dim` **128**, `num_attention_heads`
32, `max_position_embeddings` **262,144**, 128 experts with **8 active** and one shared, `first_k_dense_replace`
1, so layer 0 is dense and the other 47 are sparse. There is **no window and no linear layer** anywhere in the
config — no `sliding_window`, no `layer_types`, no `sliding_window_pattern`, nothing with `conv` or `mamba` in
the key — so all 48 layers cache the whole context at 2,048 bytes a token, which is **0.75 GB per 8k**, a
little under half Nanbeige4.3 33B's at a similar total size because 4 KV heads do the work of its 8. The HF API
gives `safetensors.total` **30,064,725,888** parameters, and the card says "30B params" with "~3B active".
Tencent's own GGUF repository lists **`Hy-Memory-30B-A3B-Q4_K_M.gguf` at 18,236,702,464 bytes (18.24 GB)**,
with Q3_K_M at 14.45, Q6_K at 24.71 and Q8_0 at 31.99, plus two mixed builds that hold the attention at Q8_0
and push the experts to IQ1_M and IQ2_XXS (8.03 and 9.14 GB) — a shape nothing here prices yet and worth a
second row later rather than a judgement now. rapatsky's third-party GGUF is the more downloaded of the two at
95,716 against 32,441, which is the one reading that does not follow the publisher; the figure above is
Tencent's own, as the Hy3 row here already is.
[the weights](https://huggingface.co/tencent/Hy-Memory-30B-A3B),
[Tencent's GGUF](https://huggingface.co/tencent/Hy-Memory-30B-A3B-GGUF),
[rapatsky's](https://huggingface.co/rapatsky/Hy-Memory-30B-A3B-GGUF).

**Two fields are open and both are the usual two.** Nobody has been checked for renting it yet, so the run that
adds it reads OpenRouter and either prices it exactly or stands it in: the nearest hosted match on the site's
own basis is a 30B mixture of experts with about 3B running per token, which is what Qwen3.6 35B-A3B,
KAT-Coder V2.5 and Laguna XS 2.1 all are. Artificial Analysis has not been checked either. **The one thing
worth saying on the page** is what the model is for: the card calls it a "compact long-term-memory writer
model", the write path in Mem0, MemOS and Hy-Memory, which decides what a memory bank keeps. That is a narrow
job, and the capability note should say so rather than let a 30B score be read as a general one. The site
already prices Tencent Hy3 at 295B-A21B, so this would be the family's small row.

**Nothing else new with its own weights today.** The searches were the ones this file lists, plus Hugging Face's
newest text-generation repositories and its trending list. Today's new repositories are requantisations, NPU,
LiteRT and WebGPU exports, abliterations, LoRAs and course homework; the trending list holds two more names
worth writing down and neither chased: **Hemmingway-1.5** ([HemmingwayAI](https://huggingface.co/HemmingwayAI/Hemmingway-1.5),
created 2026-10-24, 2,201 downloads) with a third-party exl3 up today and no GGUF, and **Hydrogen-1.0**
([deep-principle](https://huggingface.co/deep-principle/Hydrogen-1.0), created 2026-10-31, 0 downloads), which
is too new to have a quantisation of any kind. A third-party GGUF named `Mistral-Large-4-1T-A52B` appeared
today; at 1T total a four-bit is past the 384 GB this site's roomiest machine hands a model, so it runs on
nothing here whatever the weights turn out to be, and it was not chased.

**The rest are unchanged.** **Reka Edge 2603** is behind Hy-Memory now, on the vision judgement it has needed
since 26 October. **SenseNova-Loop-9B-Preview** and **RWKV7-G1l** each need the judgement in the 31 October
entry. **Dory 1.0 4B** is still gated.

### 2026-11-01 · Spark-X2.6 1.7B is a row now, and the publisher's own four-bit is a four-bit label on an eight-bit file

**`spark-x2.6-1.7b-q4` is in `data/models.json`**, the candidate this file put at the front of the queue
yesterday, and every figure was read today. `config.json` is `Spark2_5ForCausalLM`: **28 layers**,
`num_key_value_heads` **2** by `head_dim` **256**, `sliding_window` **512**, `max_position_embeddings`
**1,048,576**. The GGUF carries the layer split as data — `spark2_5.attention.sliding_window_pattern` is 28
booleans repeating [true, true, true, false] — so **21 layers windowed and 7 full attention**, which settles
the 3-to-1 reading off `layer_types`. The safetensors index gives `total_parameters` **1,707,657,216**, all
active, and the card gives Apache 2.0, the million-token context and three thinking levels.
[the weights](https://huggingface.co/XHToken/Spark-X2.6-1.7B),
[bartowski's GGUF](https://huggingface.co/bartowski/Spark-X2.6-1.7B-GGUF),
[XHToken's](https://huggingface.co/XHToken/Spark-X2.6-1.7B-GGUF),
[mradermacher's](https://huggingface.co/mradermacher/Spark-X2.6-1.7B-GGUF).

**The open call is made on what is inside the files.** Three publishers' bf16 and Q8_0 of these weights agree
to within a kilobyte (3,420,932,640 and 1,820,113,440 bytes in XHToken's own repo), and so do two four-bit
builds: bartowski's Q4_K_M at 1,088,465,824 bytes (**1.09 GB**) and mradermacher's at 1,107,459,104
(**1.11 GB**). XHToken's own file at the same label is 1,768,720,512 (**1.77 GB**), 97% of the eight-bit all
three publish. Its GGUF header says why: `general.file_type` is **15**, the Q4_K_M label, but
`token_embd.weight` is **BF16** at 0.537 GB and a separate `output.weight` is **Q8_0** at 0.285, so 0.82 GB of
a 1.77 GB download is the 131,072-token vocabulary at 16 and 8 bits. bartowski's holds the same table at Q5_K,
0.185 GB. **The row is priced at 1.09 GB**, because this site's weights figure is what a four-bit of the whole
model costs, which is what every other row here states, and the page prints all three figures. Reading a GGUF
header is worth doing again: `curl -r 0-12000000` the file and parse the KV block and tensor table.

**The same check makes the Spark-X2.6 4B row a backlog item.** XHToken's Spark-X2.5-4B Q4_K_M holds
`token_embd` at Q6_K with no separate output tensor, 2,600,224,352 bytes; its Spark-X2.6-4B Q4_K_M holds
`token_embd` at BF16 (0.671 GB) plus `output.weight` at Q8_0 (0.357), 3,543,441,312 bytes — while the two
repos' Q8_0 (4,375,021,152 and 4,375,021,824) and bf16 (8,229,920,352 and 8,229,921,024) agree to a kilobyte.
So 0.75 GB of the 0.94 GB this site reported as the newer 4B's extra download is the quantiser's recipe. The
two sentences that said it was the model are reworded today; the 4B's price still comes from XHToken's file,
and finding a community four-bit of it is the backlog item.

**Nothing new with its own weights today.** The searches were the ones this file lists, plus Hugging Face's
newest text-generation repositories and its trending list. Today's new repositories are requantisations, NPU
and WebGPU exports, abliterations and finetunes; the trending list holds no name this file has not recorded.
Three names are worth writing down for the first time, none chased: **Groot-280B-A16B-261023**
([GrootTeam](https://huggingface.co/GrootTeam/Groot-280B-A16B-261023), created 2026-10-23, 148 downloads) with
the publisher's own GGUF beside it, which at 280B with 16B active would be the first row of its shape here;
**Apex-35B-V1.0** ([Apexintelligence-AI](https://huggingface.co/Apexintelligence-AI/Apex-35B-V1.0), created
2026-10-28, 1,002 downloads, Apache 2.0), which ships a `processor_config.json`, so it needs the vision
judgement Reka Edge needs and has no GGUF; and **Octen-WebGR-4B**, a 4B at 755 downloads. **The rest are
unchanged.** **Reka Edge 2603** is the best-sourced candidate left. **SenseNova-Loop-9B-Preview** and
**RWKV7-G1l** each need the judgement in yesterday's entry. **Dory 1.0 4B** is still gated.

### 2026-10-31 · Spark-X2.6 1.7B is the best-sourced candidate on this list, and its two four-bit builds differ by 62%

**Nothing new with its own weights today.** The searches were the ones this file lists. Hugging Face's newest
text-generation repositories since yesterday are third-party requantisations, NPU and LiteRT exports,
abliterations and finetunes. Three names are worth writing down, two of them already open for days.

**Spark-X2.6 1.7B (`XHToken/Spark-X2.6-1.7B`) is citable on every field and goes to the front of the queue.**
It is the small sibling of Spark-X2.6 4B, which this site priced on 24 October, created 2026-10-19 at 1,307
downloads, Apache 2.0. `config.json` gives **28 layers** on a `layer_types` list of 3 sliding to 1 full — **7
full attention and 21 at a 512-token window** — with `num_key_value_heads` **2** by `head_dim` **256**, and
`max_position_embeddings` **1,048,576**. The safetensors index gives `total_parameters` **1,707,657,216**, all
of them active. **The call a run has to make is which four-bit build to price**, because the two differ by more
than the usual rounding: XHToken's own `Spark-X2.6-1.7B-Q4_K_M.gguf` is 1,768,720,512 bytes (**1.77 GB**) and
bartowski's, put up today, is 1,088,465,824 (**1.09 GB**), a 62% gap on the same quantisation label, which at
this size is the embedding table being left wide in one of them. The 4B row follows XHToken's own build and the
family precedent says to do the same here; bartowski's would be the smallest download on the site, under LFM3
1.7B's 1.10 GB, and that is a claim worth not making on the looser of two readings.
[the weights](https://huggingface.co/XHToken/Spark-X2.6-1.7B),
[XHToken's GGUF](https://huggingface.co/XHToken/Spark-X2.6-1.7B-GGUF),
[bartowski's](https://huggingface.co/bartowski/Spark-X2.6-1.7B-GGUF).

**SenseNova-Loop-9B-Preview** ([sensenova/SenseNova-Loop-9B-Preview](https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview),
created 2026-10-28) was yesterday's name to look at, and it has gone from 12 downloads to 566 with one MLX
quant of it up today and no GGUF. Two things rule it out for now. It is a vision and video model —
`SenseNovaLoopForConditionalGeneration`, an `image_token_id`, `patch_conv3d` and a `video_preprocessor_config.json`
— so it needs the judgement Reka Edge needs. And its `loop_settings` run layers 4 to 28 twice over, `counts: [2]`
with `eval_count: 2`, which costs no extra cache but doubles the arithmetic per token, so this site's
bandwidth estimate would read about twice the speed the model can reach. Its `text_config` is otherwise plain
enough to price: `layer_types` at 3 linear to 1 full on a `full_attention_interval` of 4, `head_dim` 256.

**RWKV7-G1l is new today at 7.2B and 13.3B** ([RWKV/RWKV7-G1l-13.3B-20261031](https://huggingface.co/RWKV/RWKV7-G1l-13.3B-20261031),
Apache 2.0, with community GGUFs of the 7.2B already up). `config.json` is `Rwkv7ForCausalLM`, **61 layers**,
`num_heads` 64 by `head_dim` 64, and **no attention layer at all**: the whole context lives in a fixed-size wkv
state. Every row in `data/models.json` has at least one layer that grows with the context, and
`kvCacheGbPer8kFromArchitecture()` has no convention for one that has none, so this is a data-model decision
before it is a row. It is the first model on this list where the context is genuinely free, which is worth
having a page about once the convention exists.

**The rest are unchanged.** **Reka Edge 2603** is behind Spark-X2.6 1.7B now, on the same vision judgement.
**Dory 1.0 4B** is still gated. **Clover-35B-A3B-Preview** has community GGUFs only and has not been chased.

### 2026-10-30 · Nanbeige4.3 33B is a row now, and its plain dense cache is what sets two cards furthest apart

**`nanbeige4.3-33b-q4` is in `data/models.json`**, the candidate this file has carried since 24 October, and
every figure was read today off the sources. bartowski's GGUF gives `Nanbeige_Nanbeige4.3-33B-Q4_K_M.gguf` at
20,788,825,216 bytes, so **20.79 GB**, with Q5_K_M at 25.07, Q6_K at 29.02, Q8_0 at 35.20 and BF16 at 66.24
over two shards; it is the most-downloaded GGUF of the model, 90,952 against AtomicChat's 45,848, whose own
four-bit is an imatrix build rather than a plain Q4_K_M. `config.json` is as plain as this site sees:
`LlamaForCausalLM`, **52 layers**, `num_key_value_heads` **8** by `head_dim` **128**, `hidden_size` 7168, no
`layer_types`, no `sliding_window`, no expert or router fields, and `max_position_embeddings` **524,288**, which
the card says again in words — "a context length of up to 524,288 tokens (512K)". The safetensors index gives
`total_size` 66,237,954,048 bytes of BF16, so **33,118,977,024 parameters**, and nothing is sparse, so all of it
runs for every token. The licence is **Apache 2.0**, off the card's front matter and the repository tag.
[the weights](https://huggingface.co/Nanbeige/Nanbeige4.3-33B),
[the GGUF](https://huggingface.co/bartowski/Nanbeige_Nanbeige4.3-33B-GGUF).

**The cache is the figure worth knowing.** Every one of the 52 layers caches the whole context at 4,096 bytes a
token, so `kv_cache_gb_per_8k` is **1.745 GB** — second only to Granite 4.2 30B's 2.147 among the models a 32 GB
card holds, and three times Qwen3.8 27B's at a similar size, because nothing here is windowed or linear. That
is what makes it the widest headroom row on the R9700/RTX PRO 6000 head-to-head: the Radeon AI PRO R9700, 32GB
takes it to 32k and the RTX PRO 6000 Blackwell, 96GB to 256k, a ratio of 8 where no other shared model beat 4.
The whole 512k window costs about 112 GB of cache on top of the weights.

**Two fields have no source.** Artificial Analysis 404s on it, so the score is `null` with a TODO and no pair
rule reaches it, hence no head-to-head. Nobody rents it: OpenRouter lists no `nanbeige` model at all, so the row
stands in at **Gemma 4 31B it**, the closest hosted model dense the same way, 31.27B with every parameter active
against 33.12B, re-read today as CoreWeave's $0.10 / $0.34, cheapest on both prices of the eleven active
standard-tier endpoints and unchanged from yesterday; two reads ten minutes apart agreed, and neither listed
Nanbeige. Laguna XS 2.1 is nearer in total size at 33.44B and was not used: 3B of it runs per token, which is a
cheaper thing to serve.

**Nothing new today.** The searches were the ones this file lists. Hugging Face's newest text-generation
repositories since yesterday are third-party requantisations, NPU exports and abliterations; nothing with its
own weights. **Reka Edge 2603** is the best-sourced candidate left. **Dory 1.0 4B** is still gated.
**Clover-35B-A3B-Preview** has gone from 1,030 downloads to 1,505 with community GGUFs only, and has not been
chased. One name is genuinely new and worth a look tomorrow: **SenseNova-Loop-9B-Preview**
([sensenova/SenseNova-Loop-9B-Preview](https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview), created
2026-10-28, 12 downloads), with two community GGUFs of it put up today and nothing read off it here yet. At 9B
it would run on every machine this site prices.

### 2026-10-29 · Nothing new worth a figure, and two models have stopped being rented

**No new candidate.** The searches were the ones this file lists. Hugging Face's newest text-generation
repositories since yesterday are third-party requantisations, LoRA adapters, abliterations and probe
uploads; nothing with its own weights. **Nanbeige4.3 33B** is still the best-sourced candidate left and
now has a four-bit GGUF out (`AtomicChat/Nanbeige4.3-33B-GGUF`, created 2026-10-25, 41,770 downloads), so
the build it would be priced at is downloadable. **Reka Edge 2603** is unchanged and behind it. **Dory
1.0 4B** is still gated. **Clover-35B-A3B-Preview** (`Diffuspace/Clover-35B-A3B-Preview`) has gone from
105 downloads to 1,030 with community GGUFs only, and has not been chased.

**What the day's work found instead.** Re-reading every rental price (LOG.md) turned up two models
nobody rents any longer: OpenRouter lists **no endpoint at all** for `qwen/qwen3-8b` or for
`deepseek/deepseek-r1-distill-llama-70b`, confirmed on two reads an hour apart, which took the price off
three rows here. The watch's own lesson is that an endpoint's `status` flaps: DeepInfra's Gemma 3 27B
endpoint read deranked at 20:18 and active at 20:35 the same evening, so a price taken off one read of
one minute can be the wrong figure by a third.

### 2026-10-28 · LFM3 1.7B is a row now, and Dory's weights repository has gone behind a gate

**`lfm3-1.7b-q4` is in `data/models.json`**, ahead of Dory 1.0 4B, because Dory's weights repository
answers `Invalid username or password` today on both the API and the raw `config.json`, so its
architecture cannot be re-read; only its GGUF repository is still open. Every LFM3 figure was read today
off the sources. Liquid's own GGUF gives `LFM3-1.7B-Q4_K_M.gguf` at 1,099,627,808 bytes, so **1.10 GB**,
with QAD-Q4_0 at 1.05 GB, Q5_K_M at 1.26 GB, Q6_K at 1.43 GB, Q8_0 at 1.85 GB and BF16 at 3.47 GB. That
four-bit is the smallest download this site prices, under LFM2.5 2.6B's 1.67 GB. `config.json` gives
**24 layers**: `layer_types` lists 13 `conv`, 5 `sliding_attention` and 6 `full_attention`, at
`num_key_value_heads` **4** by `head_dim` **128**, `sliding_window` **256**, `hidden_size` 2048 and
`max_position_embeddings` **262,144**; the card's own table says the same split in words. There is no
`num_global_key_value_heads` or `global_head_dim`, so the two attention kinds share a geometry. The
safetensors index gives **1,728,801,536** parameters, all BF16, against the card's 1.73B. The licence is
**LFM Open License v1.0** (`license_name: lfm1.0`), the same one the two LFM2.5 rows carry.
`kv_cache_gb_per_8k` works out at **0.103 GB**: 6 growing layers at 2,048 B a token is 100.7 MB at 8k,
and the 5 windowed layers stop at 256 tokens, 2.6 MB between them. The whole 256k window is 3.2 GB.
[the weights](https://huggingface.co/LiquidAI/LFM3-1.7B),
[the GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF).

**Two fields had no source and one price had moved.** Artificial Analysis 404s on LFM3 1.7B, so the index
score is `null` with a TODO and no pair rule reaches it, hence no head-to-head. Nobody rents it:
OpenRouter lists three `liquid/` endpoints today and all three are LFM2.5. The row stands in at Granite
4.2 8B, as MiniCPM5 2B, Spark-X2.5 4B, Spark-X2.6 4B, Qwen3.5 4B and Ling 3.0 tiny already do — and
reading that price today moved it: CoreWeave serves Granite 4.2 8B at **$0.06 / $0.15** against
DeepInfra's $0.06 / $0.25, cheaper or equal on both sides, so the Granite row and its five stand-ins
went to $0.15 with it.

**Nothing else new worth a figure.** The searches were the ones this file lists. Hugging Face's newest
text-generation repositories since yesterday are third-party requantisations, LoRA adapters and probe
uploads. **Nanbeige4.3 33B** is still waiting, now the best-sourced candidate left; **Reka Edge 2603** is
unchanged and behind it; **Dory 1.0 4B** is blocked on the gate above, on top of the Q5_K_M-only build and
the twice-run recurrent layers this data has no convention for. **Clover-35B-A3B-Preview**
(`Diffuspace/Clover-35B-A3B-Preview`, created 2026-10-24) is new on the trending list at 105 downloads
with community GGUFs only, and has not been chased.

### 2026-10-27 · Ling 3.1 flash is a row now, and its four-bit GGUF has been out for twelve days

**`ling-3.1-flash-q4` is in `data/models.json`**, ahead of Reka Edge 2603, because the only thing holding it
back was a GGUF and the GGUF has been out since 15 October. Every figure was read today off the sources.
bartowski's repository gives `Ling-3.1-flash-Q4_K_M` at 357,969,521,664 bytes over 10 shards, so **357.97 GB**,
with IQ4_XS at 317.08 GB, Q3_K_M at 275.06 GB and Q2_K at 219.17 GB. The card gives **560B total, 25B active**,
MIT, and the layer split outright: **63 KDA + 9 Gated MLA (7:1)**. `config.json` gives 72 layers at
`layer_group_size` 8, `kv_lora_rank` **512**, `qk_rope_head_dim` **64**, 512 experts with 8 routed and 1 shared,
`hidden_size` 4096 and `max_position_embeddings` **262,144**. The modelling code settles which layers are which:
a layer is full attention when `(layer_idx + 1) % layer_group_size == 0`, so layers 7, 15 ... 71, nine of the 72.
Artificial Analysis gives **41** on index v4.3.2, at 220M output tokens over the index against a median of 140M,
and OpenRouter serves it at **$0.075 / $0.225**, DeepInfra and Novita tied on it, an exact rental match.
[the weights](https://huggingface.co/inclusionAI/Ling-3.1-flash),
[bartowski's GGUF](https://huggingface.co/bartowski/Ling-3.1-flash-GGUF),
[the score](https://artificialanalysis.ai/models/ling-3-1-flash).

**Two calls on the page.** The card says a 1M window and the config says 262,144, which is also what OpenRouter
serves, so the row takes 256k and its note says the card says 1M. And the quantisation costs nothing: the memory
step below 384 GB usable is 192 GB, so every build from Q4_K_M down to IQ2_M at 213.03 GB is held by the same two
512 GB Macs, which makes the family's own four-bit the obvious one. A post-training update,
**Ling-3.1-flash-1019**, landed today at the same size and architecture, with 44 claimed on v4.3.2 against the
41 Artificial Analysis publishes for the model it updates; its only GGUF so far is a community two-bit at
226.77 GB, so the row prices the original and its note names the update.
[the 1019 checkpoint](https://huggingface.co/inclusionAI/Ling-3.1-flash-1019).

**Three new names, none of them chased yet.** **Dory 1.0 4B** is NVIDIA Nemotron Labs' own, published
2026-10-16 with a GGUF repository of its own at 13,321 downloads, and it is the strongest of the three: a 4B
runs on every machine here. **LFM3 1.7B** is Liquid's new generation above the LFM2.5 rows priced here,
1,728,801,536 parameters in BF16, created 2026-10-23, licence `other`, 6,311 downloads, with VL, Audio and Omni
siblings at 2B. **Nanbeige4.3 33B** is a new family, 33,118,977,024 parameters, Apache 2.0, created 2026-10-24,
4,785 downloads, already requantised by half a dozen third parties. Each still needs its GGUF file sizes, its
`config.json`, an index score and a price.
[Dory's GGUF](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-GGUF),
[LFM3 1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B),
[Nanbeige4.3 33B](https://huggingface.co/Nanbeige/Nanbeige4.3-33B).

**Nothing else.** The searches were the ones this file lists. Hugging Face's newest text-generation repositories
since yesterday are third-party requantisations of models already priced here, LoRA adapters and probe uploads;
Qwen, zai-org, moonshotai, google and mistralai have published no new text model since the last check. **Reka
Edge 2603 is unchanged** and is still waiting, now behind the three above.

### 2026-10-26 · Ornith 1.5 122B is a row now, and nothing else new is worth a figure

**`ornith-1.5-122b-q4` is in `data/models.json`**, and every figure in it was read again today off the
sources themselves. Ornith's own GGUF repository gives `Ornith-1.5-122B-Q4_K_M.gguf` at 75,843,911,648
bytes, so **75.84 GB**, with Q5_K_M at 88.71 GB, Q6_K at 102.38 GB and the BF16 file at 249.36 GB.
`text_config` gives **48 layers, 12 of them full attention** at a `full_attention_interval` of 4, with the
other 36 `linear_attention`, `num_key_value_heads` 2 by `head_dim` 256, 256 experts with 8 routed and 1
shared, `hidden_size` 3072 and `max_position_embeddings` **262,144**. The safetensors index gives
**125,086,497,008** parameters, all BF16. The card gives MIT, 256k of context and YaRN at a factor of 4.0
for roughly 1M, and says the model is a reasoning model built by self-improvement on top of Ornith 1.0,
which was itself built on Qwen3.5 and Gemma 4.
[the weights](https://huggingface.co/ornith-ai/Ornith-1.5-122B),
[Ornith's GGUF](https://huggingface.co/ornith-ai/Ornith-1.5-122B-GGUF).

**The base model is identifiable to the digit, which settled two open fields.** Qwen3.5 122B-A10B's
`config.json` is this one's on every field read above, and its safetensors index gives the same
125,086,497,008 parameters; its card states "122B in total and 10B activated" with "8 Routed + 1 Shared"
experts. So `active_params_b` is **10.0**, from the base rather than from the name, and the row says as
much. And the price is a stand-in on that basis: nobody on OpenRouter serves Ornith at all, at any size —
no match in today's 468 models — so the row carries **Qwen3.5 122B-A10B at $0.26 / $2.08**, re-read today
as the cheapest of four active endpoints, SiliconFlow and Alibaba tied on it.

**The build call went to Ornith's own.** The family's other two rows price the publisher's own Q4_K_M, and
[unsloth's dynamic UD-Q4_K_XL](https://huggingface.co/unsloth/Ornith-1.5-122B-GGUF) of the same weights is
79.71 GB over 3 shards. Nothing hangs on the choice: the memory step below 95 GB is 72 GB, so both builds
are held by the same 17 of the 56 machines at 32k, and the row's note names the other figure. Artificial
Analysis 404s on it as on the other two Ornith models, so the score is `null` with a TODO and no pair rule
reaches it, which is why the page has no head-to-head. The vision side is priced text-only, the way
Nemotron 3.5 Bolt's and MiniMax M3.1 Flash's are, with the 0.91 GB `mmproj` named on the page as a download
it does not price.

**Nothing else.** The searches were the ones this file lists, and Hugging Face's newest text-generation
repositories since yesterday are finetunes, LoRA adapters and third-party requantisations; Qwen, zai-org,
moonshotai, google and mistralai have published no new text model since the last check, and NVIDIA's new
repositories are Cosmos and video work. A third-party EXL3 of DeepSeek V4.1-Flash-1017 came up in the sweep;
that model was ruled out on size on 2026-10-19 and its figures are unchanged. **Reka Edge 2603 is unchanged**
and is next, with **Ling 3.1 flash** behind it, still without a GGUF.

### 2026-10-25 · MiniMax M3.1 Flash is a row now, and Ling 3.1 flash is the new name

**`minimax-m3.1-flash-ud-q4` is in `data/models.json`**, and every figure in it was read again today off the
sources themselves. unsloth's GGUF file list gives UD-Q4_K_XL over seven shards at 249,402,105,310 bytes, so
**249.40 GB**, with UD-Q3_K_XL at 193.95 GB, UD-IQ3_S at 175.45 GB and UD-IQ1_M at 129.36 GB. `text_config`
gives **60 layers, every one of them full attention**, `num_key_value_heads` 4 by `head_dim` 128, 128 experts
with 4 routed and 1 shared, 3 dense layers, `hidden_size` 6144 and `max_position_embeddings` **1,048,576**.
The card gives "approximately 428B total; 23B activated per token", 1M of context and the
`minimax-community` licence; [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash)
gives **43**, read on the v4.3.2 page. OpenRouter lists thirteen active endpoints and the cheapest is
**Relace at $0.09 in / $0.50 out** at 1,048,576 tokens, an exact rental match.
[the weights](https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash),
[the GGUF repo](https://huggingface.co/unsloth/MiniMax-M3.1-Flash-GGUF).

**The sparse-attention side cache is the figure that needed finding.** MSA keeps the whole context cached and
picks 16 blocks of 128 tokens to read, so it buys arithmetic and not memory, and on top of the main cache each
token leaves an index key. vLLM's `MiniMaxM3IndexerCache` sizes that through `MLAAttentionSpec(num_kv_heads=1,
head_size=index_head_dim)` with the comment "budgets one vector/token (not 2x for K+V)" and `bf16` as the
default `indexer_kv_dtype`, so at the config's `sparse_index_dim` of 128 it is **256 B per token per layer** on
top of the main cache's 2,048 B. `bytes_per_token_full` is 2,304 and `kv_cache_gb_per_8k` 1.132; 32k costs 4.5
GB and the whole 1M window 145 GB, which puts the full window **past** the 384 GB both 512 GB Macs hand a
model, where the main cache alone would have fitted it.
[the indexer in vLLM](https://docs.vllm.ai/en/stable/api/vllm/models/minimax_m3/common/indexer/).

**All three open calls were settled rather than waited on.** The four-bit build is the one priced, following
Beam: the two 512 GB Macs hold it at 32k with 130 GB spare and nothing else here holds it at any window, so a
three-bit build would buy a reader nothing. The licence was read: the **MiniMax Community License** grants
non-commercial use, asks a one-time notice for commercial use, prior written authorisation above $20M of
revenue a year, and a "Built with MiniMax M3.1-Flash" credit; its name goes in the row the way the other
non-OSI licences here do. The vision side is priced as Nemotron 3.5 Bolt's and Flint's are, text only, with the
1.74 GB `mmproj-BF16.gguf` named on the page as a download it does not price.

**Two things worth recording.** The safetensors index reads 220,490,854,016 parameters against the card's
428B, which is the NVFP4 expert weights packed two to a byte: 206.56B of U8 doubled, plus 10.56B at F8 and
3.32B at BF16, comes back to about 428B. And MiniMax publishes no 16-bit weights at all — the release is MXFP8
with its experts in NVFP4 — so the GGUF is a quant of a quant, which the row's note says. The index score was
read on v4.3.2 and recorded as `v4.3`, the way Nemotron 3.5 Bolt's was, so one row does not claim a scale the
other 56 are not on; the backlog's re-read moves all 57 together.

**Ling 3.1 flash is new here and three runs missed it.**
[inclusionAI/Ling-3.1-flash](https://huggingface.co/inclusionAI/Ling-3.1-flash), 2026-10-13, a generation above
the Ling 3.0 flash this site prices at 77.80 GB. Nothing else was read off it today and no GGUF of it was
found. **Nanbeige4.3-33B** and its base model
([Nanbeige/Nanbeige4.3-33B](https://huggingface.co/Nanbeige/Nanbeige4.3-33B)) landed 2026-10-24 with no
downloads and no GGUF yet. NVIDIA has two more small ones unread here, `Nemotron-Labs-Dory1.0-4B` and a 4 GB
`Nemotron-3.5-Bolt-E4B`. Tencent's Hy-Memory-30B-A3B, Mistral's Timestral-209M and OpenMOSS's MOSS-Image are
not this site's subject. **Ornith 1.5 122B and Reka Edge 2603 are unchanged**, and Ornith is next.

### 2026-10-24 · Spark-X2.6 4B is a row now, and MiniMax M3.1 Flash is the best-sourced candidate this watch has had

**`spark-x2.6-4b-q4` is in `data/models.json`**, and every figure in it was read again today off the sources
themselves. XHToken's own GGUF repository gives `Spark-X2.6-4B-Q4_K_M.gguf` at 3,543,441,312 bytes, so **3.54
GB**, with Q8_0 at 4.38 GB and the BF16 file at 8.23 GB. `config.json` gives **36 layers, 9 of them full
attention** and 27 at a 512-token window, `num_key_value_heads` 4 by `head_dim` 256, `hidden_size` 2560, no
expert or router fields, and `max_position_embeddings` **1,048,576**, with no `num_global_key_value_heads`, so
`kv_cache_gb_per_8k` is 0.359 and the whole 1M window costs about 39 GB. The safetensors index gives
**4,112,079,360 parameters**, which is Spark-X2.5 4B's figure to the digit, and the card says the model "retains
exactly the same architecture as Spark-X2.5-4B, achieving its capability gains through improved post-training".
Apache 2.0 and 1,048,576 tokens off the card.
[the weights](https://huggingface.co/XHToken/Spark-X2.6-4B),
[the GGUF repo](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF).

**Both open fields were settled rather than waited on.** Artificial Analysis still 404s on
`/models/spark-x2-6-4b`, and on `/models/spark-x2-5-4b` as well, so the score is `null` with a TODO and no pair
rule can reach either Spark. OpenRouter lists no XHToken endpoint at all, so the row stands in at **Granite 4.2
8B, $0.06 in / $0.25 out**, re-read today as the cheapest of its two endpoints (DeepInfra, against CoreWeave at
$0.10 / $0.15); that is the stand-in Spark-X2.5 4B already carries, so the two generations are priced alike.

**Two judgements worth recording.** Spark-X2.5 4B stays `current` rather than going `legacy`: the site's own
precedent is Qwen3.6 27B, which is current and whose note names the newer model at its size, and neither Spark
has an index score, so nothing here can show the 2.6 is the better model by this site's own measure. Its note
names the 2.6 now. The second is the download: at the same quantisation label and the same parameter count the
2.6's four-bit file is **0.94 GB larger** than the 2.5's, 3.54 GB against 2.60 GB, both read today, and the
row's note says so rather than leaving a reader to wonder why the newer model costs more memory.

**MiniMax M3.1 Flash is new here and four runs missed it.**
[MiniMaxAI/MiniMax-M3.1-Flash](https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash), 2026-10-17, with
[unsloth's GGUF](https://huggingface.co/unsloth/MiniMax-M3.1-Flash-GGUF) published 2026-10-23: UD-Q4_K_XL at
249,402,105,310 bytes, so **249.40 GB**, with UD-IQ3_S at 175.45 GB and UD-Q3_K_XL at 193.95 GB. The card gives
**approximately 428B total and 23B activated per token** and 1M of context; `text_config` gives 60 layers,
`num_key_value_heads` 4 by `head_dim` 128, 128 experts with 4 routed and 1 shared, `hidden_size` 6144 and
`max_position_embeddings` 1,048,576. [Artificial Analysis](https://artificialanalysis.ai/models/minimax-m3-1-flash)
gives **43 on index v4.3.2**, which is above GLM-5.3-Flash's 42, the highest score this site carries — though
that 42 was read on v4.3, so the two are not strictly one scale until the backlog's re-read is done. OpenRouter
has an **exact price, $0.15 in / $0.60 out** at 1,048,576 tokens. Three things are still open: it is
`image-text-to-text`, so the text side would be priced as Nemotron 3.5 Bolt's and Flint's are; the licence is
`minimax-community`, not an OSI one, and has not been read here yet; and at 249.40 GB only the Mac Studio M3
Ultra, 512GB holds it, so the four-bit build may not be the one to price. **This is the next model to add.**

**Nothing else.** The searches were the ones this file lists. Hugging Face's newest text-generation
repositories since yesterday are finetunes, abliterations and third-party requantisations, most of them of
DeepSeek V4.1-Flash and Flint, and the trending list holds no name this file has not recorded. Raon-1-mini-preview,
Sage-A1.5, MemT-1.0 Nano and Flash, granite-switch-4.1-8b and HuggingFaceBio's Carbon-X are unread here still.
**Ornith 1.5 122B and Reka Edge 2603 are unchanged.**

### 2026-10-23 · Flint is a row now, and nothing new arrived with it

**`flint-40b-a2.5b-ud-q4` is in `data/models.json`**, and every figure in it was read again today off the
sources themselves. unsloth's GGUF file list gives `flint-UD-Q4_K_XL.gguf` at 25,054,688,704 bytes, so
**25.05 GB**, in one file. The BF16 `config.json` gives **49 layers, 14 of them full attention** and 35 at a
513-token window, `num_key_value_heads` 4 by `head_dim` 128, 256 experts with 6 routed per token, 2 dense
layers and `max_position_embeddings` **262,144**, with no `num_global_key_value_heads`, so
`kv_cache_gb_per_8k` is 0.272 and the whole 256k window costs 7.6 GB. The safetensors index gives
79,570,574,912 bytes at BF16, so **39,785,287,456 parameters**, against the card's 39.8B total and
"approximately 2.5B, including the output head" active per token; the card states 262,144 tokens, Apache 2.0,
a June 2026 knowledge cutoff, and that Recursive built it for coding agents.

**Both open fields were settled rather than waited on.** Artificial Analysis still 404s on `/models/flint`, so
the score is `null` with a TODO, which keeps Flint out of every head-to-head the way LFM2.5 24B-A2B is. The
price is the harder one: OpenRouter lists `recursive/flint-v1.0` with **no endpoints at all** and
`recursive/flint-v1.0:free` with one, Recursive's own at **$0 in / $0 out** at BF16 and 262,144 tokens, so
nobody sells it by the token and a pay-back against $0 says nothing. The row is a **`nearest_size` stand-in**
on Qwen3.6 35B-A3B at $0.05 / $0.70, 35.95B with 3B active against 39.79B with 2.5B, and that price was
re-read today as the cheapest of its ten endpoints (Darkbloom, at FP4). The free listing is not left for a
reader to discover: the page's first paragraph says Recursive serves it free through OpenRouter today.
[the GGUF repo](https://huggingface.co/unsloth/flint-GGUF),
[the weights](https://huggingface.co/RecursiveSI/flint),
[the free endpoint](https://openrouter.ai/recursive/flint-v1.0:free).

**One judgement worth recording.** Recursive publishes its own GGUFs:
[`flint-int4-gguf`](https://huggingface.co/RecursiveSI/flint-int4-gguf) is a single Q4_1 file at
25,992,966,976 bytes (**25.99 GB**) and
[`flint-nvfp4-gguf`](https://huggingface.co/RecursiveSI/flint-nvfp4-gguf) is 22,863,084,160 bytes (**22.86
GB**). unsloth's dynamic four-bit is priced instead, as Beam's is: it is the smaller of the two four-bit
GGUFs, it is the one being downloaded (33,277 against 7,245), and K-quants are what llama.cpp readers run.
The specifics line on the page names Recursive's own build and its size, so the choice is visible.

**Nothing else.** The searches were the ones this file lists. Hugging Face's newest text-generation
repositories since yesterday are finetunes, requantisations and sub-1B experiments, not one of them over two
likes, and the trending list holds no name this file has not already recorded: Hy-Memory 30B-A3B and Dory 1.0
4B are the 2026-10-19 entry's, still waiting on a price and on a four-bit build. Artificial Analysis 404s on
`/models/spark-x2-6-4b` and `/models/ornith-1-5-122b` as well, so both remain short of a score, and
Raon-1-mini-preview, Sage-A1.5, MemT-1.0 Nano and Flash and granite-switch-4.1-8b are unread here since
yesterday. **Spark-X2.6 4B, Ornith 1.5 122B and Reka Edge 2603 are unchanged** and are the backlog's first
line.

### 2026-10-22 · Beam 1.0 is a row now, and three new names arrived at once

**`beam-1.0-501b-a23b-ud-q4` is in `data/models.json`**, and every figure in it was read again today
off the sources themselves. The GGUF repository's file list gives UD-Q4_K_XL over 8 shards at
306,533,349,412 bytes, so **306.53 GB**. The BF16 repository's `config.json` gives **52 layers, 9 of
them full attention** and 43 at a 512-token window, `num_key_value_heads` 8 by `head_dim` 128, 256
experts with 8 routed per token, 3 dense layers and `max_position_embeddings` **1,048,576**, with no
`num_global_key_value_heads`, so `kv_cache_gb_per_8k` is 0.392 and the whole 1M window costs about 39
GB. The safetensors index gives 501,267,612,352 parameters against the card's "501B total, 23B
active" and its own table's 23.4B, and the card states 1M of context and Apache 2.0. Artificial
Analysis gives **30**, token-efficient at 79M output tokens over the index against a median of 130M.

**Both judgements the watch held are made on the page.** The build priced is unsloth's UD-Q4_K_XL
rather than Reflection's own NVFP4 at 293.63 GB, because GGUF is what llama.cpp reads on the only
machines with room for it, and `UD-Q4_K_XL` is a quantisation label this data had not carried. The
rental price is still a spread, so the row names the provider: OpenRouter's endpoints API lists five
today, **Nebius cheapest at $0.25 in / $1.00 out** at FP8, then CoreWeave at $0.30 / $1.00 and
DigitalOcean, BaseTen and Together at $0.40 / $1.20, all at 1,048,576 tokens.
[the endpoints API](https://openrouter.ai/models/reflection/beam-1.0-501b-a23b),
[the model page](https://artificialanalysis.ai/models/reflection-beam).

**Three new names, each worth a figure and none ready.**

- **[RecursiveSI/flint](https://huggingface.co/RecursiveSI/flint)**, created 2026-10-21 and second on
  Hugging Face's trending list today, **Apache 2.0**, with
  [unsloth's GGUF](https://huggingface.co/unsloth/flint-GGUF) at 7,401 downloads. The safetensors
  index gives **39,785,287,456 parameters**; `config.json` gives 49 layers, `hidden_size` 2048, 4 KV
  heads by `head_dim` 128, layers alternating full attention with a **513-token** window, 256 experts
  with 6 routed per token, 2 dense layers and `max_position_embeddings` **262,144**. UD-Q4_K_XL is
  25,054,688,704 bytes, so **25.05 GB**, which most of this list holds. Two fields are open and one of
  them is the blocker: Artificial Analysis 404s on `/models/flint`, and the only OpenRouter listing is
  `recursive/flint-v1.0:free` at **$0 in / $0 out**, which makes a pay-back meaningless the way
  LFM2.5 2.6B's free endpoint does. A stand-in price would be the way in. The card's active-parameter
  count has not been read here yet.
- **[XHToken/Spark-X2.6-4B](https://huggingface.co/XHToken/Spark-X2.6-4B)**, 2026-10-19, **Apache
  2.0**, with [its own GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF): Q4_K_M at
  3,543,441,312 bytes, so **3.54 GB**, against the 2.60 GB this site prices Spark-X2.5 4B at. Dense,
  with no expert or router fields: `config.json` gives 36 layers, 9 full attention and 27 at a
  512-token window, 4 KV heads by `head_dim` 256, `hidden_size` 2560 and `max_position_embeddings`
  **1,048,576**. It is a new generation of a family already here, so it would bring a generation
  head-to-head with it. Short of: the parameter count, an index score and a token price.
- **[ornith-ai/Ornith-1.5-122B](https://huggingface.co/ornith-ai/Ornith-1.5-122B)**, 2026-10-16,
  **MIT**, with [unsloth's GGUF](https://huggingface.co/unsloth/Ornith-1.5-122B-GGUF): UD-Q4_K_XL over
  3 shards at 79,713,771,665 bytes, so **79.71 GB**, beside a 0.91 GB `mmproj`. A third size of a
  family already here at 9B and 35B-A3B, and `image-text-to-text` on a `qwen3_5_moe` architecture, so
  the text side would be priced the way Nemotron 3.5 Bolt's is. Short of: the architecture fields, an
  index score and a token price.

**Nothing else.** The searches were the ones this file lists, and Hugging Face's newest
text-generation repositories since yesterday are finetunes, adapters and third-party
requantisations. KRAFTON's Raon-1-mini-preview (2026-10-21), InternScience's Sage-A1.5, MemTensor's
MemT-1.0 Nano and Flash and IBM's granite-switch-4.1-8b are new since the last check and none has
been read here yet. **Reka Edge 2603 is unchanged** and is the last item on the backlog's first line.

### 2026-10-21 · Nemotron 3.5 Bolt 74B-A9B is a row now, and nothing else new is worth a figure

**`nemotron-3.5-bolt-74b-a9b-iq2` is in `data/models.json`**, and every figure in it was read again
today off the sources themselves. The GGUF repository's own file list gives one 22,018,326,528-byte
file, so **22.02 GB**, beside a separate 1.73 GB `mmproj` for the vision encoder, which the row does
not price and the page says so. The BF16 repository's `config.json` gives **88 blocks, 8 of them
attention** at `num_key_value_heads` 2 by `head_dim` 128, with 40 Mamba-2 and 40 MoE blocks and no
`sliding_window`, so `kv_cache_gb_per_8k` is 0.067 and the model's whole 262,144-token window costs
2.1 GB. The safetensors index gives 74,885,081,096 parameters against the card's "74B total, 9B
active"; the card gives **IQ2**, 256K of context and OpenMDW-1.1, and names the two-bit build as
quantisation-aware trained to fit 24 GB. Artificial Analysis gives **21**, verbose at 230M output
tokens over the index against a median of 100M.

**Two judgements this file used to leave to Ryan, both made on the page.** The build priced is the
publisher's own two-bit one rather than
[unsloth's UD-Q4_K_XL](https://huggingface.co/unsloth/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-GGUF) at 50.22
GB, read today, because NVIDIA trained the quantisation and built it for a 24 GB card, which is the
machine the search asks about; `IQ2` is a quantisation label this data had not carried. And it is a
vision model, so the text side is priced and the lede says the vision encoder is a separate download.

**Nobody rents it.** It is on no OpenRouter listing today: the four Nemotron 3.5 endpoints there are
Super VL, Lightning, Content Safety and the Nemotron 3 models. So the price is a stand-in, Qwen3.6 27B
at $0.30 / $2.00, the hosted model nearest it on the index at 22 against 21, by the same rule the
other 11 stand-ins here follow.

**One thing to log rather than to fix.** The model page at
`artificialanalysis.ai/models/nemotron-3-5-bolt-74b-a9b` names the index **v4.3.2** where this site's
basis is v4.3, read across every model on 2026-09-11. A point release is not a figure to copy into one
row while 55 others say v4.3, so the row records v4.3 and seo/LOG.md now carries the backlog item.

**Nothing else is new.** The searches, Hugging Face's trending list and its newest text-generation
repositories return the names the entries below already cover. Every repository created since
yesterday's check is a finetune, an adapter or a third-party requantisation of something here.
Artificial Analysis still 404s on `/models/lfm2-5-24b-a2b`, so LFM2.5 24B-A2B still wants only its
index score, and Tencent's Hy-Memory 30B-A3B is on no OpenRouter listing today, so it still has no
token price for a pay-back to beat.

### 2026-10-20 · Nothing new to price, and the one new name is out on three counts

The searches and Hugging Face's trending and most-downloaded lists return the names yesterday's entry already
covers. The one repository created since that check is
[orcarouter/OrcaCyber-Nano-1.0](https://huggingface.co/orcarouter/OrcaCyber-Nano-1.0), 2026-10-16, with 18,606
downloads: a cybersecurity and reverse-engineering tune of a Qwen base, published as GGUF by its own author. It
is out on three counts rather than one. The licence is Qwen's own custom one, named in the repository as
`license: other` with `license_name: qwen`. Its two usable builds are called `Mix-13G` at 12.99 GB and
`Mix-15.7G` at 15.70 GB, mixed precisions this data carries no label for, with nothing else but a 2.06 GB Q8_0
of a distilled variant and a 0.93 GB vision projector. And it is image-text-to-text and single-domain, so it
answers neither the general question every row here is priced for nor the vision question the backlog now
hands this agent.
Artificial Analysis has no page for it and it is on no OpenRouter listing today.

**Both open fields on yesterday's candidates are still open.** Artificial Analysis still 404s on
`/models/lfm2-5-24b-a2b`, so LFM2.5 24B-A2B still wants only its index score, and OpenRouter still lists
`liquid/lfm-2.5-24b-a2b` at $0.05 in / $0.70 out. Hy-Memory 30B-A3B is on no OpenRouter listing today, so it
still has no token price for a pay-back to beat.

**LFM2.5 24B-A2B is a row now rather than a candidate.** `lfm2.5-24b-a2b-q4` is in `data/models.json`, and every
figure in it was read again today off the sources themselves: the GGUF repository's own file list for Q4_K_M at
14.53 GB, the base repository's `config.json` for 40 layers with `full_attention` at every fourth from index 2, so
10 of them, at 8 KV heads by a `head_dim` of 64 the config omits and 2048 / 32 gives, the card for 24.0B total,
2.45B active and 131,072 tokens, the repository metadata for `license_name: lfm1.0`, and the OpenRouter model list
for $0.05 in / $0.70 out at 128,000 tokens. Two fields are still open and are `null` with a TODO in the row:
`artificialanalysis.ai/models/lfm2-5-24b-a2b` is a 404 again today where the 2.6B's page answers, so there is no
index score, and the five capability ratings wait on one.

**One figure the card states that no row here can hold.** It claims 184 tok/s "on an Apple M5 Max". This site
prices seven M5 Max machines across two memory bandwidths, 460 GB/s at 36 GB and 614 GB/s above it, and the claim
names no memory size, no quantisation and no context, so there is no model-and-machine pair to put it on.
`data/throughput.json` is unchanged and the page quotes the speed worked out from bandwidth, as it does for every
model nobody has published a placeable measurement for.

**One field this file never asked for, and it cost a figure.** Settling the Gemma 3 question in seo/LOG.md today
turned up that a model's full-attention layers can carry a different geometry from its windowed ones, declared as
`num_global_key_value_heads` and `global_head_dim`. Every Gemma 4 config states them; `gemma-4-31b` was entered
without them and overstated its cache twofold at a long window. The field table above now names them, and no
other model here whose layers are windowed declares them: the eight configs were read today.

### 2026-10-19 · DeepSeek V4.1-Flash is ruled out on size at a figure of its own now, and Tencent published a GGUF for Hy-Memory 30B-A3B

**The 2026-09-25 ruling-out of DeepSeek V4.1-Flash was secondhand, and the firsthand figure is worse, not
better.** The 1017 checkpoint went up on 2026-10-17 under **MIT**
([the repo](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017)) and is the top of Hugging Face's
trending list today, and unsloth published
[the GGUF](https://huggingface.co/unsloth/DeepSeek-V4.1-Flash-1017-GGUF) the same day. The sizes are that
repository's own file list, read off the Hugging Face API today, summing each build's shards:

| Build | Files | Weights |
|---|---|---|
| UD-IQ1_S | 5 | 232.98 GB |
| UD-IQ1_M | 5 | 250.40 GB |
| UD-IQ2_XXS | 6 | 300.48 GB |
| UD-Q2_K_XL | 7 | 334.79 GB |
| UD-IQ3_XXS | 7 | 394.74 GB |
| UD-IQ3_S | 8 | 423.63 GB |
| UD-Q3_K_XL | 8 | 485.07 GB |
| UD-Q4_K_XL | 9 | 500.71 GB |
| UD-Q8_K_XL | 9 | 508.38 GB |

Four bits is **500.71 GB** against the 384 GB the roomiest machine here hands a model, so it misses by a
third rather than by the ninth the "426.1 GB at 3.0 bits per weight" figure suggested. Even UD-IQ3_XXS at
394.74 GB misses. UD-Q2_K_XL at 334.79 GB would fit, and this data carries no two-bit build. The ruling-out
stands and is no longer the closest one on size.

**Hy-Memory-30B-A3B now has its publisher's own GGUF, and it is not a general model.** Tencent put
[the GGUF](https://huggingface.co/tencent/Hy-Memory-30B-A3B-GGUF) up today beside
[the weights](https://huggingface.co/tencent/Hy-Memory-30B-A3B) of 2026-10-15, under **Apache 2.0**.

- **Size.** `hy3a3b-memrl1009-step250-Q4_K_M-imat.gguf` is 18,236,702,464 bytes, so **18.24 GB**, with Q6_K
  at 24.71 GB and Q8_0 at 31.99 GB. A community conversion published three days earlier
  ([rapatsky](https://huggingface.co/rapatsky/Hy-Memory-30B-A3B-GGUF)) gives the same Q4_K_M to within 224
  bytes. The BF16 safetensors index totals 60,129,463,808 bytes, so **30.06B** parameters; the card states
  **about 3B active** and no total.
- **Architecture**, off the repository's own `config.json`: **48 layers**, `num_key_value_heads` **4** at
  `head_dim` **128**, `hidden_size` 2048, 128 experts with 8 routed per token, the first layer dense and the
  other 47 sparse, `max_position_embeddings` **262,144**. `kv_cache_gb_per_8k` works out at **0.805 GB**: 4
  KV heads at 128 wide, 2 bytes, keys and values, is 2,048 B a token a layer, 98,304 B over the 48.
- **Two things stop it being a row, and neither is a search away.** It is a **memory writer**, trained to
  replace the general-purpose model inside Mem0, MemOS and EverMemOS on the write path, which is not the
  job every other model here is priced for; and nobody rents it, so there is no token price for a pay-back
  to beat. It is on no OpenRouter listing today, and Artificial Analysis has no page for it. The GGUF
  filename also names a training checkpoint, `memrl1009-step250`, rather than a release.

**Dory 1.0 4B ships no four-bit build from NVIDIA.**
[nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-GGUF](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-GGUF)
holds one file, Q5_K_M at 3,673,288,864 bytes, so **3.67 GB**, and the BF16 repository is 7.95 GB under
**OpenMDW-1.1**. Its `config.json` is the interesting part and the obstacle: **72 layer entries, 36 of them
MLP, 27 sliding attention at a 1024-token window and 9 full attention**, `num_key_value_heads` **4** at
`head_dim` **256**, `max_position_embeddings` **262,144** — and 40 of those layers are recurrent, run
**twice** (`n_recurrent_loops`), which is a cache this data has no convention for. Q5_K_M is also a
precision no row here carries.

**LFM2.5 24B-A2B is unchanged from yesterday**: OpenRouter still lists `liquid/lfm-2.5-24b-a2b` at $0.05 in
/ $0.70 out per million at 128,000 tokens, and Artificial Analysis still 404s on `/models/lfm2-5-24b-a2b`,
so the index score is still the one open field on the best-sourced candidate here.

### 2026-10-18 · LFM2.5 24B-A2B is the best-sourced candidate on this list: every field but the index score, and somebody rents it

**[LiquidAI/LFM2.5-24B-A2B](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) is a new size of a family
this site already prices**, and Liquid published
[the GGUF](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B-GGUF) itself, last changed 2026-10-13.
Sizes are the repository's own file list, read off the Hugging Face API today:

| Build | Bytes | Weights |
|---|---|---|
| Q4_K_M | 14,526,258,464 | 14.53 GB |
| QAD-Q4_0 | 13,578,190,880 | 13.58 GB |
| Q5_K_M | 17,029,602,592 | 17.03 GB |
| Q6_K | 19,689,405,728 | 19.69 GB |
| Q8_0 | 25,493,732,640 | 25.49 GB |
| BF16 | 47,962,094,880 | 47.96 GB |

- **Size.** The card states **24.0B total** and **2.45B active**, and Q4_K_M at 14.53 GB puts it
  between Mistral Small 3.2 24B (14.33 GB) and Qwen3.8 27B (16.46 GB), so most of this list holds it.
- **Architecture**, off the base repository's own `config.json`: **40 layers**, `hidden_size` 2048, 32
  attention heads, `num_key_value_heads` **8**, and the layers alternate convolution with full
  attention, which appears every fourth layer from index 2, so **10 attention layers**. 64 experts
  with 4 routed per token, the first 2 layers dense. `max_position_embeddings` **131,072**. The config
  omits `head_dim`, so it is 2048 ÷ 32 = **64**, the same derivation the LFM2.5 2.6B row records.
  `kv_cache_gb_per_8k` works out at **0.168 GB**: 10 attention layers at 8 x 64 x 2 bytes x 2 is
  2,048 B a token each, 20,480 B in all. A convolution layer keeps a fixed state, so it is ignored,
  which is the convention this data already uses for the 2.6B.
- **Licence lfm1.0**, named in the repository metadata with a `LICENSE` file beside the weights, the
  same licence string the 2.6B row carries as "LFM 1.0 (see repo)".
- **The rental price is an exact match, not a stand-in.** OpenRouter lists `liquid/lfm-2.5-24b-a2b`
  today at **$0.05 in / $0.70 out** per million tokens, at 128,000 tokens of context. That is the
  field a model this size usually lacks here, and the 2.6B row above it has to say its endpoint is
  free, which makes its break-even meaningless.
- **Missing: the index score.** Artificial Analysis has no page for it — `/models/lfm2-5-24b-a2b` is a
  404 today, and the `lfm2-24b-a2b` page that search returns is the older LFM2, whose figures differ
  between index versions. So `frontier_equivalent` and the capability ratings are the open fields.

**Two other new names, neither ready.** [inclusionAI/Ling-3.1-flash](https://huggingface.co/inclusionAI/Ling-3.1-flash)
has weights now, which closes the 2026-10-02 note that it was announced and not open: **MIT, 560B
total and 25B active, 1M context**, and OpenRouter rents it at $0.075 / $0.225. The repository links a
quantisation listing rather than a file, so there is no four-bit size to cite, and at that parameter
count whether anything here holds it is exactly what the missing figure decides. Tencent published
**Hy-Memory-30B-A3B**, and NVIDIA **Nemotron-Labs-Dory1.0-4B** with its own GGUF; neither has been
read here yet.


### 2026-10-17 · Beam's four-bit GGUF is out at 306.53 GB, and Nemotron 3.5 Bolt is a two-bit vision model NVIDIA quantised itself

**The one thing standing in the way of yesterday's Beam entry is gone.**
[unsloth/Beam-1.0-501B-A23B-GGUF](https://huggingface.co/unsloth/Beam-1.0-501B-A23B-GGUF) went up
2026-10-16 under **Apache 2.0**, and NVFP4 is no longer the only four-bit build. The sizes are the
repository's own file list, read off the Hugging Face API today, summing each build's shards:

| Build | Files | Weights |
|---|---|---|
| UD-Q4_K_XL | 8 | 306.53 GB |
| UD-Q3_K_XL | 6 | 242.31 GB |
| UD-Q2_K_XL | 5 | 186.88 GB |
| UD-IQ2_M | 5 | 164.81 GB |
| UD-IQ1_M | 4 | 123.61 GB |
| Q8_0 | 13 | 532.79 GB |
| BF16 | 23 | 1,002.67 GB |

GGUF is what llama.cpp reads on Apple Silicon, so the four-bit build at **306.53 GB** runs on both
machines here with room for it, where NVFP4 at 293.63 GB runs on neither: the Mac Studio M5 Ultra,
512GB, which has no published price, and the discontinued Mac Studio M3 Ultra, 512GB at its $9,499
launch price, both 384 GB usable. It would be the largest thing priced here by a long way, against
188.99 GB for GLM-5.3-Flash. Arithmetic on the architecture fields recorded yesterday, not a new
figure: 384 GB less 306.53 leaves 77 GB, and the cache works out at 0.392 GB per 8k, so Beam's own
1,048,576-token ceiling wants about 39 GB of it. **UD-Q4_K_XL is a quantisation label this data does
not carry** — the nearest is UD-Q4_K_M — and the choice between it and NVFP4 is part of the same
judgement.

**The rental price is a spread, and yesterday's figure is the cheapest end of it.** OpenRouter's
endpoints API lists four providers for `reflection/beam-1.0-501b-a23b` today, all at 1,048,576
tokens of context: **$0.25 in / $1.00 out** per million at Nebius, $0.40 / $1.20 at Together,
$1.00 / $3.00 at CoreWeave and $1.30 / $4.30 at BaseTen. The models list prints CoreWeave's. So a
row needs the provider named as well as the quantisation, and `index_version` is still the one field
Artificial Analysis does not print.
[the endpoints API](https://openrouter.ai/models/reflection/beam-1.0-501b-a23b).

**Nemotron 3.5 Bolt 74B-A9B is genuinely new, small enough for most of this list, and both of its
awkward fields are ones already on Ryan's side.** NVIDIA published
[the GGUF](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB-GGUF) itself, created
2026-10-07 and last changed 2026-10-15, beside
[the BF16 weights](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-BF16), and
Artificial Analysis wrote it up on 2026-10-15.

- **Size.** The BF16 repository's safetensors index gives 74,885,081,096 parameters, so **74.89B**,
  and the card states 74B total with **9B active**. NVIDIA's GGUF is one file,
  `NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB.gguf`, at 22,018,326,528 bytes, so **22.02 GB**, with a
  separate 1.73 GB `mmproj` for the vision encoder. The card calls the precision **IQ2, two-bit with
  quantisation-aware training**, built to fit 24 GB and run beside other applications. The one
  four-bit build is a third party's:
  [unsloth](https://huggingface.co/unsloth/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-GGUF) publishes
  UD-Q4_K_XL over three shards at **50.22 GB**.
- **Architecture**, off the BF16 repository's own `config.json`: **88 blocks, 40 Mamba-2, 40 LatentMoE
  and 8 attention**, `num_key_value_heads` **2** at `head_dim` **128**, `hidden_size` 4096, 512
  experts with 9 routed per token and one shared, `max_position_embeddings` **262,144**. A Mamba
  block's state does not grow with the window, so in the convention this site already uses for linear
  attention it is ignored, and `kv_cache_gb_per_8k` works out at **0.067 GB**: 8 attention blocks at
  2 x 128 x 2 bytes x 2 is 1,024 B a token each, 8,192 B in all. That is the smallest cache of
  anything this size here.
- **Licence OpenMDW-1.1**, named in the card's front matter with
  [its text](https://openmdw.ai/license/1-1/), for commercial or non-commercial use.
- **Score.** Artificial Analysis gives **21** on its Intelligence Index, 21.4 in the article, fourth
  among models under 100B, and notes it is verbose: 230M tokens over the index against a median of
  100M. No index version on either page.
  [the model page](https://artificialanalysis.ai/models/nemotron-3-5-bolt-74b-a9b),
  [the article](https://artificialanalysis.ai/articles/nemotron-3-5-super-and-bolt).
- **Nobody rents it.** It is on no OpenRouter listing today, so `cloud_equivalent` has no exact
  match, and a pay-back needs a token price to beat. That is the field it is short of.
- **The two judgements are both on the list above already.** It is image-text-to-text, like Reka Edge
  2603, so it is the vision question again; and the build its publisher ships is two-bit, like
  Underdog Saluki 27B on 2026-10-15. What is different is that both come from NVIDIA rather than from
  a third party, with quantisation-aware training behind the two bits rather than a conversion after
  the fact.

**Muse Spark Open 816B-A42B is ruled out on size.** The GGUF repository
[unsloth/Muse-Spark-Open-816B-A42B-GGUF](https://huggingface.co/unsloth/Muse-Spark-Open-816B-A42B-GGUF),
last changed 2026-10-15, names `meta-models/Muse-Spark-Open-816B-A42B` as its base model, and its
four-bit build is **UD-Q4_K_XL at 505.50 GB**, with UD-Q3_K_XL at 401.48 GB. Both are past the
384 GB the roomiest machine here hands a model, so nothing on this site runs it at any window.
UD-Q2_K_XL at 311.23 GB would fit, and this data carries no two-bit build. It is also
image-text-to-text, with a licence the repository records only as "other". OpenRouter lists
`meta/muse-spark-open` at $1.25 in / $4.25 out per million at 1,048,576 tokens of context, so the
price half is there if a smaller build appears. Revisit if a four-bit build lands under 384 GB or a
roomier machine is priced, which puts it behind Tencent Hy4 and Atria Dawn.

**Nothing else new to price.** The searches were the ones this file lists — a release this month, a
release this week, each family the script prints, and a new quantisation — and everything else they
returned is already here or already ruled out below. **Reka Edge 2603, Underdog Saluki 27B, LFM2.5-24B-A2B,
Mellum2.1 Thinking, Kolibri 1, Apodex 1.1 Mini, MiMo-V2.6-Flash and Index-Translate-35B-A3B are
unchanged**, each still short of the fields its own entry lists.

### 2026-10-16 · Beam's weights are out, every field but one is citable, and the four-bit build is NVFP4

**Eleven days on this list as an announcement, and today the files landed.** Reflection published
Beam 1.0 on 2026-10-16 under **Apache 2.0**, in three precisions, with no GGUF or MLX build from
anybody yet. The sizes are the repositories' own file lists, read off the Hugging Face API today,
summing the safetensors:

| Repository | Numerics | Files | Weights |
|---|---|---|---|
| [reflection/Beam-1.0-501B-A23B](https://huggingface.co/reflection/Beam-1.0-501B-A23B) | BF16 | 198 | 1,002.67 GB |
| [reflection/Beam-1.0-501B-A23B-FP8](https://huggingface.co/reflection/Beam-1.0-501B-A23B-FP8) | FP8 | 197 | 503.29 GB |
| [reflection/Beam-1.0-501B-A23B-NVFP4](https://huggingface.co/reflection/Beam-1.0-501B-A23B-NVFP4) | NVFP4 | 63 | 293.63 GB |

**Every architecture field comes off the NVFP4 repo's own `config.json`.** 52 layers, the first 3
dense and the other 49 mixture-of-experts with 256 experts and 8 routed per token;
`hidden_size` 5,120; 48 query heads to **8 KV heads at `head_dim` 128**; `sliding_window` 512 on 43
of the 52 layers, the other 9 full attention; `max_position_embeddings` **1,048,576**;
`quant_algo: NVFP4` from modelopt, 4-bit weights and activations at group size 16. The parameter
count is 501.27B total and 23.4B active per token, and the Hub reads the NVFP4 checkpoint as 254.6B
parameters because most of it is packed into U8 (246.63B U8, 7.95B BF16, 64.2M F32). So
`kv_cache_gb_per_8k` works out at **0.392 GB** in the convention this site already uses for
gpt-oss: 9 full layers at 8 x 128 x 2 bytes x 2 is 4,096 B a token, which is 0.302 GB over 8k, plus
43 windowed layers that stop growing at 512 tokens, 0.090 GB.

**The price and the score are sourced too.** OpenRouter lists `reflection/beam-1.0-501b-a23b` at
**$0.25 per million input and $1.00 per million output** with a 1,048,576-token context, read from
its models API today. Artificial Analysis says Beam **scores 30** on its Intelligence Index, second
among US open-weights models, in an article dated today; that page gives no index version, so
`index_version` is the one field in a `models.json` entry with nothing behind it.
[OpenRouter](https://openrouter.ai/models/reflection/beam-1.0-501b-a23b),
[Artificial Analysis](https://artificialanalysis.ai/articles/recent-open-weights-model-launches),
[Reflection's own post](https://reflection.ai/blog/beam-is-available),
[the Hugging Face write-up](https://huggingface.co/blog/reflection-beam).

**The judgement is the quantisation, and it is Ryan's.** At 293.63 GB the NVFP4 build would be the
largest thing priced here by a long way, against 188.99 GB for GLM-5.3-Flash today, and two
machines on this site hand a model that much: the Mac Studio M5 Ultra, 512GB, which has no
published price, and the discontinued Mac Studio M3 Ultra, 512GB at its $9,499 launch price, both
384 GB usable. Both are Apple Silicon, and NVFP4 is a Blackwell format that neither llama.cpp nor
MLX reads, so the only four-bit build published cannot run on either machine with room for it. FP8
at 503.29 GB and BF16 at 1,002.67 GB fit nothing here at all. So the three ways to take it are:
price it at NVFP4 on two machines that cannot run it, wait for a four-bit GGUF or MLX build and
price it then, or leave it out. Nothing else on the watch is this close.

**Nothing else new to price.** One tracker's open-weight section still reads "no open source
releases this week", and searches for a release this month, for the families the script prints and
for a new quantisation turned up nothing that is not already here or already ruled out.
[llm-stats updates](https://llm-stats.com/llm-updates).

**Mistral Large 4 is ruled out on size, and the figures are worth recording.** Mistral opened a
hosted preview on 2026-10-06 and says the open weights come at the end of this month; a Hugging
Face listing for `Mistral-Large-4-1T-A52B` is dated 2026-10-31. The documentation puts it at
**1.05T total with 52B active**, a separate vision encoder and a context up to 1M, and no licence
text is published yet. The roomiest machine here hands a model 384 GB, so a four-bit build of a
trillion-parameter model runs on nothing on this site at any window, the same reason Kimi K3 was
closed on 2026-10-09. [the launch write-up](https://www.vktr.com/ai-platforms/mistral-large-4-debuts-as-1t-parameter-open-weight-model/),
[a second report of the date](https://aiweekly.co/alerts/mistrals-1t-parameter-large-4-slated-for-october-31-drop).

**Shieldstral 1.0 is ruled out on kind.** Mistral is one of the families the script lists, so it is
closed rather than passed over: a 3B policy-adaptive safety classifier published 2026-08-04 under
Apache 2.0, which checks text and images against a policy written in plain language. It answers a
moderation question rather than generating anything, so there is no hosted chat price to set it
against and no index score, which are two of the fields an entry here cannot do without.
[the release write-up](https://rits.shanghai.nyu.edu/ai/mistral-releases-shieldstral-a-3b-policy-adaptive-safety-classifier).

**Underdog Saluki 27B, Mellum2.1 Thinking, Kolibri 1, Apodex 1.1 Mini, MiMo-V2.6-Flash and
Index-Translate-35B-A3B are unchanged**, each still short of the fields its own entry lists.

### 2026-10-15 · Underdog Saluki 27B is Qwen3.8 27B at two bits, 7.90 GB against 16.46, and nobody scores it

**A model already priced here, at a precision this site does not carry, from a publisher that is
not Qwen.** [ConwayResearch/Underdog-Saluki-27B-1.0](https://huggingface.co/ConwayResearch/Underdog-Saluki-27B-1.0)
went up 2026-10-08 under **Apache 2.0** and has **344,177 downloads** and 496 likes in a week. Its
card names `Qwen/Qwen3.8-27B` and a GSQ-RCO GGUF of it as its base models, with
`base_model_relation: quantized`, so this is the entry already in `data/models.json` as
`qwen3.8-27b-q4` at a different precision, not a new model. Hugging Face's API gives the one file,
`Underdog-Saluki-27B-1.0-IQ2-mix.gguf`, at **7,898,369,152 bytes, so 7.90 GB**, against the
**16.46 GB** recorded here for that model at Q4_K_M. The architecture fields and
`kv_cache_gb_per_8k` would carry over from the existing entry unchanged, a quantisation changing
neither, and `max_context_tokens` stays 262,144; the card runs its own quickstart at a 32k window.

**It is the quality half that has no source, and a two-bit build is where that matters most.** The
only figures on offer are the publisher's own: 88 against 84 on a tool-calling bench of its own
making, 42 parallel calls against 35, and "96% average retention across 9 benchmarks". None of
those is an Artificial Analysis index score, and **Artificial Analysis has no page for it** — what
it scores is Qwen3.8 27B, at 34, which is this build's base model and not this build. Nobody rents
a two-bit quant either, so `cloud_equivalent` has no exact match. So the gap is not one field: it is
whether a third-party IQ2 quant, whose only evidence of what it keeps is the publisher's own
benchmark, belongs beside 55 entries whose scores all come from one index. That is Ryan's call, and
the pattern is the same one the 2026-10-11 Reka Edge entry raised from the other side.

**LFM2.5-24B-A2B is unchanged: `artificialanalysis.ai/models/lfm2-5-24b-a2b` is still a 404 today.**
Every other field for it is read off Liquid's own repositories; see the 2026-10-14 entry below.

### 2026-10-14 · LFM2.5-24B-A2B wants only the score, and Ling 3.1 flash has its weights at last

**Every field but the index score is read off Liquid's own repositories, and the family is
already here.** [LiquidAI/LFM2.5-24B-A2B](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) went up
2026-10-12 under the **LFM 1.0** licence, the same licence `data/models.json` already records for
LFM2.5 2.6B, and the
[GGUF build](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B-GGUF) is Liquid's own repository
rather than a third-party conversion. Hugging Face's API gives
`LFM2.5-24B-A2B-Q4_K_M.gguf` at **14,526,258,464 bytes, so 14.53 GB**, one unsharded file, beside
QAD-Q4_0 at 13.58 GB, Q5_K_M at 17.03 GB, Q6_K at 19.69 GB, Q8_0 at 25.49 GB and BF16 at 47.96 GB.
The safetensors index gives the total as **23,971,585,280, so 23.97B**, and the model card states
**24.0B total and 2.45B active** per token.

Its `config.json` has what `kv_cache_gb_per_8k` is computed from, and it is the same shape as the
2.6B entry already here: **40 layers**, of which the card counts **30 double-gated short
convolution blocks and 10 GQA**, `num_key_value_heads` **8**, and `hidden_size` 2048 over 32
attention heads, so **head_dim 64** derived the way the existing entry derives it, the config
naming no `head_dim`. `max_position_embeddings` is **131,072**. 64 experts, top-4 routing.

The rental price is sourced too: OpenRouter's API lists **liquid/lfm-2.5-24b-a2b** at **$0.05 per
million input tokens and $0.70 per million output**, 128k context, an exact match for the model,
read 2026-10-14. That leaves the two that are judgements or somebody else's measurement:
**Artificial Analysis has no page for it** — `/models/lfm2-5-24b-a2b` is a 404 today, and the
`lfm2-24b-a2b` page is the older model, not this one — and the five capability ratings.

**Ling 3.1 flash is open now, and it would be the largest model this site prices.** The 2026-10-02
and 2026-10-10 entries had it announced with no weights.
[inclusionAI/Ling-3.1-flash](https://huggingface.co/inclusionAI/Ling-3.1-flash) went up 2026-10-13
under **MIT**, shipping FP8 safetensors; the API's index puts the total at **572,120,680,768, so
572.12B**. Its `config.json` gives **72 layers**, `head_dim` 128, `num_key_value_heads` 64, latent
attention with `kv_lora_rank` **512** and `qk_rope_head_dim` **64** — the fields `src/fit.ts`
already reads for a latent-attention model — and `max_position_embeddings` **262,144**.
Artificial Analysis scores it **41**, on index **v4.3.2** rather than the v4.3 every score here was
read at, which is the one figure that is not a clean fit. OpenRouter lists **inclusionai/ling-3.1-flash**
at **$0.075 and $0.225** per million.

It is not out on size, which is the surprise: the only four-bit build on offer,
[AtomicChat/Ling-3.1-flash-GGUF](https://huggingface.co/AtomicChat/Ling-3.1-flash-GGUF), sums to
**354.39 GB at Q4_K_M** across its shards, against the **384 GB** the roomiest machine here hands a
model. So it fits, on one machine, and that machine is the discontinued Mac Studio M3 Ultra, 512GB
at its $9,499 launch price, plus the unpriced M5 Ultra, 512GB. Two things are Ryan's call before it
could be a row. The build is third party, it is sharded rather than one
file, and every file carries an `AD-` prefix this watch cannot account for; and a model whose only
holder is off the market would be the first here that no machine still sold can run at any window.

### 2026-10-13 · Mellum2.1 Thinking is the first candidate whose only gaps are the two judgements

**Everything a row needs but the score and the price is read off JetBrains's own repositories.**
[JetBrains/Mellum2.1-12B-A2.5B-Thinking](https://huggingface.co/JetBrains/Mellum2.1-12B-A2.5B-Thinking)
is **Apache 2.0** on the licence tag of both the weights and the GGUF repo, and the official
[GGUF build](https://huggingface.co/JetBrains/Mellum2.1-12B-A2.5B-Thinking-GGUF) is a JetBrains
repository rather than a third-party conversion. Hugging Face's own API gives
`Mellum2.1-12B-A2.5B-Thinking-Q4_K_M.gguf` at **8,071,295,264 bytes, so 8.07 GB**, one unsharded
file, beside MXFP4_MOE at 7.03 GB, Q6_K at 10.88 GB, Q8_0 at 12.93 GB and BF16 at 24.31 GB. The
API's safetensors index gives the total outright, **12,149,923,072, so 12.15B**. The **2.5B active
per token** is the repo's own name and the write-ups rather than a field, so that one wants the
card; Hugging Face answered 429 to every attempt at it today.

**The architecture is the shape this site already carries.** `config.json` reads 28 layers, 32
attention heads, **4 key-value heads, head dim 128**, hidden size 2304, 64 experts with 8 active,
and `use_sliding_window` with a **1024-token window**; `layer_types` runs three
`sliding_attention` to one `full_attention` through all 28, so **7 layers hold full attention**
(4, 8, 12 … 28). That is `full_attention_layers` 7, `sliding_window_layers` 21,
`sliding_window` 1024 beside `n_layers` 28, and the site's own formula then gives
`kv_cache_gb_per_8k` **0.161**: 0.51 GB of cache at 32k, 1.92 GB at 128k, so **8.58 GB to hold at
32k** and 9.99 GB at its ceiling. `max_position_embeddings` is **131072**, with separate rope
settings per attention type (yarn, factor 16, on the full-attention layers).

**The two missing fields are the two that are judgements, not measurements.** Artificial Analysis
lists no Mellum model, checked by name today, so `frontier_equivalent` has nothing to take, and
that page now heads its index **v4.3.2** where `data/models.json` records v4.3. Nobody rents it
either: OpenRouter's model list answered 461 models today and holds no Mellum and nothing from
JetBrains, so `cloud_equivalent` needs a stand-in and a basis. It is a coding model, which makes
the nearest hosted match a choice rather than an arithmetic, so both are Ryan's call. The repo's
own `model-index` carries 17 benchmark figures, SWE-bench Verified at 47.0 and LiveCodeBench v6 at
82.0 among them, every one marked unverified; none of them is an index score.

**Meta's two releases this week are hosted only.** Muse Wonder and Muse Wonder Full (12 October)
have no downloadable weights: Artificial Analysis lists Wonder as proprietary with no disclosed
parameter count, and Meta's Hugging Face organisation still publishes only Muse Glimmer 30B, which
this site already prices. Mistral Large 4's API preview opened 6 October with weights said to be
due by the end of the month, so it is a watch rather than a candidate. Kolibri 1, from 2026-10-12,
is unchanged: still no Artificial Analysis page.

### 2026-10-12 · Kolibri 1 now has every field but one, read off the repository itself

**The `architecture` gap from 2026-10-06 is closed, first-hand.** `Aleph-Alpha/Kolibri-1`'s own
`config.json` answered this run: **50 layers, 4 key-value heads, head dim 128**, hidden size 2560,
and `use_sliding_window` with a **513-token window on 40 of the 50 layers**, full attention on the
other 10 (layers 5, 10, 15 … 50). That is the same shape `data/models.json` already carries for
Gemma 3 12B it and gpt-oss-120b — `full_attention_layers`, `sliding_window_layers`, `sliding_window`
beside `n_layers` — so `kv_cache_gb_per_8k` is computable here rather than blocked, and the cache
will barely grow with context for the same reason theirs does not.

**The four-bit size is now exact rather than about.** Hugging Face's own API gives
`Kolibri-1-Q4_K_M.gguf` at **47,454,113,472 bytes, so 47.45 GB**, a single unsharded file in
[Hob-forge/Kolibri-1-GGUF](https://huggingface.co/Hob-forge/Kolibri-1-GGUF), tagged `apache-2.0` and
`base_model:quantized:Aleph-Alpha/Kolibri-1`, last modified 2026-10-08. That repo's GGUF metadata
also states the parameter count outright, **78,103,074,560**, and the model card gives **3.46B active
per token** (3,457,573,120). The repo ships a `kolibri1-llama.cpp.patch` beside the files, which is
worth knowing before anybody quotes a speed: the build needs patching to load it.

**The context is 262,144, not the 1M the write-ups lead with.** The card reads "1,048,576 tokens; we
recommend ≤262,144 tokens for serving efficiency and complex tasks", `max_position_embeddings` is
262144, and so is the GGUF's `context_length`; the million needs `--max-model-len 1048576` and an
`--hf-overrides` of `max_position_embeddings`. So `max_context_tokens` is **262144** with a
`max_context_note` saying the million is an override, which is the kind of conditional that field
exists for. Licence is **Apache 2.0**, and the card limits it to the weights and configuration files
rather than the architecture or the training method.
[the repo](https://huggingface.co/Aleph-Alpha/Kolibri-1).

**One field is still missing, and it is the one nobody here can supply.** Artificial Analysis still
has no Kolibri page, confirmed by name again today, so `frontier_equivalent` has nothing to take.
The only number on offer is a reviewer's **15 to 20** inferred from the models Aleph Alpha chose to
compare against, which is a guess about a score and not a score
([trendingtopics](https://www.trendingtopics.eu/aleph-alpha-kolibri-open-weight/)). A hosted price
did turn up where 2026-10-06 found none — **$0.10 in and $0.40 out per million tokens** from
Inference.net, listed through a gateway rather than by Aleph Alpha, which still publishes no token
price ([the listing](https://www.respan.ai/models/inference_net/aleph-alpha/kolibri-1)). That is a
`cloud_equivalent` marked as a stand-in at best, and secondhand.

**Nothing new open-weight this week, and the two announced ones are still announcements.** Beam
(501B-A23B, Apache 2.0) has no weights and Reflection's Hugging Face org no models; Ling 3.1 Flash
(about 560B / 25B) has no `inclusionAI` repo — its model list, read directly this run, goes from
Ling-3.0-flash to this week's probe uploads with no 3.1. Mistral Large 4 is unchanged and out on
size. Hugging Face's newest text-generation uploads are fine-tunes, quantisations and probes of
models already priced here.

### 2026-10-11 · Reka Edge 2603 is open weights with every size and architecture field citable, and it is a vision model

**One candidate found, and this is the first entry whose figures were read off the repository
rather than off coverage of it.** Hugging Face answered directly this run, so the numbers below are
first-hand: file sizes from the repo's own file list, architecture from its `config.json`.

**Reka Edge 2603 (`RekaAI/reka-edge-2603`).** 7,128,509,568 parameters in BF16 across three
safetensors shards. The one GGUF repo linked from it carries a full ladder, **Q4_K_M at 4.75 GB**
(4,748,651,936 bytes), with a separate multimodal projector at 0.45 GB on top if images are used.
`config.json` gives the architecture fields outright: 32 layers, 8 key-value heads, head dim 128,
hidden size 4096, and `max_position_embeddings` of 16384 over a YaRN scaling of 2.0 on an 8192
base. It would be the smallest-context model on this site by a wide margin.

**Three things stop it being a row, and none of them is a missing file size.** It is an
**image-text-to-text vision-language model** — a 660M ConvNeXT V2 encoder on a 6B language
backbone — and every one of the 55 models here is a text model, so whether this site prices a VLM
at all is a scope question for Ryan rather than a figure to look up. Its licence is **Business
Source License 1.1** under the repo's own `reka-edge-2603-license`, free for commercial use only
below $1M of annual revenue, which is not the kind of open licence any current row carries.
And there is **no Artificial Analysis index score**: the index lists Reka Flash 3 and not Edge, so
`frontier_equivalent` has nothing to take. No `cloud_equivalent` price was found either; the model
page links an API and a playground and publishes no rates.

**It is not this week's release.** A release timeline dated it 9 October, which is what put it on
this run's list, but the repo was **created 2026-03-11 and last modified 2026-04-24**, and the
linked GGUF repo was last touched 2026-04-22 — the "2603" is a March 2026 date code. A
seven-month-old model this site never picked up, not a new one.
[the repo](https://huggingface.co/RekaAI/reka-edge-2603),
[the GGUF ladder](https://huggingface.co/Vastined/reka-edge-2603-GGUF),
[Reka's own page on the licence](https://reka.ai/reka-edge),
[the timeline that listed it](https://llmgateway.io/blog/new-ai-models-this-week-2026-10-11).

**Shieldstral 1.0 is ruled out on kind.** It turned up as a Mistral listing and is worth closing
because Mistral is a family the script prints: a 3B multimodal **safety classifier**, Apache 2.0,
released 2026-08-04, which judges text and images against a policy rather than answering a user.
Sources disagree on its size — coverage says about 3B on a Ministral-3B base, one aggregator citing
Mistral's own page says 3.8B — which would have mattered had the kind not already settled it.
[one write-up](https://dev.to/alifar/mistral-releases-shieldstral-a-3b-open-weight-model-for-on-device-content-safety-280p),
[the aggregator with the larger figure](https://www.datalearner.com/ai-models/pretrained-models/shieldstral-1-0).

**Nothing else open-weight this week.** The tracker's open-source section still reads "no open
source releases this week". Mistral Large 4 is unchanged and still out on size at about 1.05T, now
with independent coverage calling it the best model from outside the US and China and still putting
its weights at the end of October. Of the other names in this week's roundup, Reka Edge is above,
GLM 5.3 Fast was closed on 2026-10-08 as a mangled spelling of GLM-5.3-Flash, and the rest are
image, video or proprietary.
[llm-stats updates](https://llm-stats.com/llm-updates),
[Tom's Hardware on Mistral Large 4](https://tomshardware.com/tech-industry/artificial-intelligence/independent-tests-rank-mistrals-new-trillion-parameter-large-4-the-best-ai-model-outside-the-u-s-and-china-but-chinese-open-weights-still-overcome-europes-best-efforts).

**Beam's weights are still not out**, seventh day of searching. Coverage through 8 October still
puts them "later in October" under Apache 2.0, one comparison noting Reflection's Hugging Face
organisation holds no models, and access is still the waitlist. 501B total, 23B active. It comes off
this list the day the files land.
[eesel](https://www.eesel.ai/blog/reflection-ai-beam),
[devx](https://www.devx.com/artificial-intelligence-ai/reflection-ai-beam-model-explained/).

**Kolibri 1, Apodex 1.1 Mini, MiMo-V2.6-Flash, Index-Translate-35B-A3B and Ling 3.1 Flash are
unchanged**, each still short of the fields its own entry lists.

### 2026-10-10 · Nothing new to price, and Ling 3.1 Flash is closed with the figures to say so

**No open-weight release this week.** The tracker's open-source section still reads "no open source
releases this week", and the two releases it does date to this week are both proprietary: Mistral
Large 4 on 6 October and Claude Haiku 5.5 on 7 October. Mistral is one of the families the script
lists, so that one is checked and ruled out on kind rather than passed over. Searches for a release
this month, for the families the script prints and for a new quantisation turned up nothing that is
not already here or already ruled out. [llm-stats updates](https://llm-stats.com/llm-updates).

**Ling 3.1 Flash is ruled out on kind, and now the figures are written down.** The 2026-10-02 entry
had it announced and not open; it is still not open, and the numbers are worth recording because this
site already prices a Ling. It is a hybrid reasoning mixture-of-experts model of about **560B total
with about 25B active**, dated 30 September by one source and 2 October by another, and one
aggregator lists it as proprietary with the weights unreleased and open-sourcing described as a plan
for after a trial period. The trap to note: a second aggregator's page for **Ling 3 Flash** carries
124B and about 5.1B active, which is the model this site already prices at Q4_K_M, not this one.
[OpenRouter's page](https://openrouter.ai/models/inclusionai/ling-3.1-flash),
[llmreference on the licence](https://www.llmreference.com/model/ling-3.1-flash),
[the 124B page not to confuse it with](https://cloudprice.net/models/inclusionai-ling-3-flash).

**Beam's weights are still not out**, sixth day of searching by name and for a repository. Every
write-up of the 5 October announcement still puts them "later in October" under Apache 2.0, one
saying before the end of the month, and access is still the waitlist. 501B total with 23B active. No
Hugging Face listing, and it comes off this list the day the files land.
[SCMP](https://scmp.com/tech/tech-trends/article/3369885/nvidia-backed-reflection-ai-challenges-chinese-dominance-open-weight-models),
[vktr](https://www.vktr.com/ai-platforms/reflection-ai-unveils-beam-a-501b-open-weight-model/),
[Silicon UK](https://www.silicon.co.uk/ai-2/reflection-beam-open-631797).

**The quantisation search turned up no new precision to price.** One quantiser's collection lists
GGUF and MLX ladders for Laguna XS 2.1 and dynamic-imatrix GGUF of Qwen3.6 27B and 35B-A3B — all
three already entered here at Q4_K_M — plus GGUF builds of Gemma 4 draft models, which are not a
model this site would rank. Nothing on the page is dated, so none of it is citable as new even where
it is. [the collection](https://huggingface.co/AtomicChat/collections).

**Kolibri 1, Apodex 1.1 Mini, MiMo-V2.6-Flash and Index-Translate-35B-A3B are unchanged.** Kolibri 1
was searched again for a Q4_K_M file size and there is still no listing for the model itself; the
only 78B four-bit sizes search returns belong to other models and are not its.

### 2026-10-09 · Nothing new to price, and Kimi K3 is out on size with the figures to say so

**Beam's weights are still not out.** Fifth day of searching by name and for a repository: the
coverage of the 2026-10-05 announcement still puts the weights "later in October", one write-up
saying before the end of the month under Apache 2.0, and access is still the waitlist. No Hugging
Face listing. Unchanged, and it comes off this list the day the files land.
[SCMP](https://scmp.com/tech/tech-trends/article/3369885/nvidia-backed-reflection-ai-challenges-chinese-dominance-open-weight-models),
[Silicon UK](https://www.silicon.co.uk/ai-2/reflection-beam-open-631797),
[The Hill](https://thehill.com/policy/technology/6130496-reflection-ai-releases-beam-model/amp/).

**Kimi K3 is ruled out on size, and now the figures are written down.** A current guide to
open-weight models names it among the leaders, so it was worth closing rather than passing over:
2.8T parameters with 104B active, a checkpoint reported at 1.56 TB over 118 files, about 1.4 TB
resident at its native MXFP4 before any cache. The roomiest machine this site prices holds 384 GB,
so it runs on nothing here at any window. The licence is its own "Kimi K3 License" with revenue
conditions, not MIT, whatever some coverage says — which would have mattered only if the size had
not already settled it.
[OpenRouter on the licence](https://openrouter.ai/blog/insights/kimi-k3-open-source/),
[one report of the checkpoint size](https://rits.shanghai.nyu.edu/ai/kimi-k3-open-weights-ship-2-8t-parameters-1-4-tb-to-run/),
[the guide that listed it](https://codersera.com/blog/open-source-llms-landscape-2026/).

**No release this week to chase.** One tracker's open-weight section reads "no open source releases
this week", and searches for a release this month, for the families the script lists and for a new
quantisation turned up nothing that is not already here or already ruled out.
[llm-stats updates](https://llm-stats.com/llm-updates).

**Apodex 1.1 Mini, Kolibri 1, MiMo-V2.6-Flash and Index-Translate-35B-A3B are unchanged**, each
still short of the fields their own entries list.

### 2026-10-08 · Nothing new to price, and a second source says Apodex 1.1 Mini has no score

**Beam has not shipped its weights.** Searched again by name and for a Hugging Face repo: every
write-up of the 2026-10-05 announcement still puts the weights "later in October", one of them saying
the model is in final red-teaming, and none of them names a repository. Access is still the waitlist.
Unchanged from yesterday, and it goes back on this list the day the files land.
[LetsDataScience](https://letsdatascience.com/news/reflection-introduces-beam-open-weight-reasoning-model-b6a0e32f),
[AI Magazine](https://aimagazine.com/news/what-is-nvidia-backed-reflection-ai-its-open-weight-model),
[ai-tldr](https://ai-tldr.dev/releases/reflection-beam/).

**Apodex 1.1 Mini's missing score is now missing in two places.** BenchLM tracks the Mini and prints
its index score as "not computed", which is the second source to say what Artificial Analysis's own
404 said: there is no number to take. The same site puts the **full** Apodex 1.1 at 30.4 where the
vendor blog quoted on 2026-10-07 puts it at 44 — two secondhand figures for a model that is not the
one this site would add, disagreeing by half, which is its own reason to take neither.
[BenchLM's Mini page](https://benchlm.ai/models/apodex-1-1-mini),
[its Apodex 1.1 page](https://benchlm.ai/md/models/apodex-1-1.md).

**One tracker entry chased down and closed.** A release timeline lists a **"GLM 5.3 Fast"** from Z.ai
on 2026-10-07. Searching that name returns nothing of its own: every result is **GLM-5.3-Flash**, the
320B/18B MIT-licensed model this site already prices at 188.99 GB. It is a mangled name, not a
release. The same timeline dates **Mistral Large 4** to 2026-10-06, which is the preview entry of
2026-10-06 — out on size at about 1.05T, with weights still reported for the end of the month.
[llmgateway's timeline](https://llmgateway.io/timeline),
[one write-up of the GLM pair](https://gigazine.net/gsc_news/en/20260829-glm-5-3-open/).

**Kolibri 1, MiMo-V2.6-Flash and Index-Translate-35B-A3B are unchanged**, each still short of the
fields yesterday's entry lists. Nothing else open-weight that emits tokens turned up this run.

### 2026-10-07 · Beam is 501B announced with Apache 2.0 weights, and the weights are not out

**Beam (Reflection AI), announced 2026-10-05.** A sparse mixture of experts, reported at **501B total
with about 23B active per token**, aimed at coding, reasoning and agentic work, with **Apache 2.0**
weights, a technical report and a model card promised later in October. Early access is a waitlist.
Worth recording because of where it would land: a four-bit build of 501B is the first candidate since
GLM-5.3-Flash that could be the largest row on this site rather than ruled out above it. One write-up
puts a four-bit build at roughly 250 GB, which would sit under the **384 GB** the Mac Studio M3 Ultra,
512GB hands a model and over the 192 GB usable on the roomiest machine Apple still sells.

**It is not a row, and nothing about it can be guessed.** That 250 GB is arithmetic on a parameter
count, which this file does not take as a size; there is no file listing because there are no files.
As of 2026-10-06 no Beam weights were on Hugging Face and the model could not be self-hosted, checked
against Reflection's organisation page, which is verified and empty of them. `architecture`,
`frontier_equivalent` and `cloud_equivalent` are all open. It goes back on this list the day the
weights land, when the size stops being an estimate.

Sources, secondhand, none opened from here:
[TechCrunch](https://techcrunch.com/2026/10/05/reflection-debuts-beam-a-open-weight-ai-model-to-rival-chinese-models-at-lower-compute-cost/),
[MarkTechPost](https://www.marktechpost.com/2026/10/05/reflection-ai-introduces-beam-a-501b-open-weight-moe-model-with-23b-active-parameters-for-coding-and-agentic-workloads/),
[Reflection's own post](https://reflection.ai/blog/introducing-beam) and
[one write-up of what it would take to run](https://aitoolsrecap.com/Blog/reflection-ai-beam-501b-open-weight-coding-model-2026).

**Nothing else released that this site could price.** Mistral Large 4 is where yesterday left it: a
preview, with weights reported for the end of October, and out on size at about 1.05T either way. A
release tracker lists an **EmbeddingGemma 2** on 2026-10-06, and searching Google's own blog and
Hugging Face by that name turns up only the 2025 EmbeddingGemma, so there is nothing here to record;
an embedding model emits no tokens and would be out on kind in any case.

**The four waiting candidates have not moved, and two searches closed the same way as before.**
`artificialanalysis.ai/models/apodex-1-1-mini` answered **404** again this run. One vendor blog quotes
the index at **44** for the full Apodex 1.1, not the Mini, citing Artificial Analysis rather than
showing it; a secondhand citation of a score is not a score, so Apodex 1.1 Mini still waits on the one
field it lacks ([the write-up](https://www.orcarouter.ai/blog/apodex-1-1-explained)). Searching Aleph
Alpha's pricing again turned up Luminous and no **Kolibri 1**, with third-party aggregators
disagreeing by a factor of a thousand on the Luminous prices, which is its own reason not to take one;
Kolibri 1 still needs a price and a score. **MiMo-V2.6-Flash** is unchanged — Q2_K at about 126 GB and
MXFP4 at about 157 to 167 GB, no Q4_K_M — and the **185.40 GB** figure a VRAM calculator shows for it
labels its own row as calculated with no published GGUF file, which is the same trap as the 187.14 GB
one on 2026-10-06. **Index-Translate-35B-A3B** is unchanged.

### 2026-10-06 · Kolibri 1 has a four-bit size now, and lost the one field it had instead

**Kolibri 1's `weights_gb` gap is closed, and it is still not a row.** Three community GGUF repos
quote a Q4_K_M build at about **47.5 GB** — Prompt48 at 47.45 GB decimal, Hob-forge and a third at
47.5 GB — which is the field yesterday's entry said it was waiting on, and it lands where the 64 GB
machines here hold it with room for a window. But searching for the other two fields closed the
question the other way: **Artificial Analysis has no page for it**, confirmed by name again today,
and **Aleph Alpha has published no token price**, with no Kolibri model id in its API docs as of
2026-10-05. So the row now waits on two fields rather than one, and both are the kind this site
cannot supply itself: no index score means no Score column, and no endpoint means `cloud_equivalent`
would be a stand-in for a model nobody sells. `architecture` is still short of the `n_kv_heads` and
`head_dim` that `validate-data.ts` recomputes `kv_cache_gb_per_8k` from.

Sources for the four-bit size, none opened from here — huggingface.co is refused by this
environment's egress proxy: [Prompt48](https://huggingface.co/Prompt48/Kolibri-1-GGUF),
[Hob-forge](https://huggingface.co/Hob-forge/Kolibri-1-GGUF) and
[aparusel](https://huggingface.co/aparusel/kolibri-1-gguf), with one write-up of what a Mac needs to
load them ([modelfit.io](https://modelfit.io/blog/kolibri-1-aleph-alpha-mac-memory-requirements/)).
For the two missing fields, [Kompozy's review](https://kompozy.io/reviews/kolibri) and
[innfactory's listing](https://innfactory.ai/en/ai-models/aleph-alpha-kolibri/).

**Ruled out this run.** Mistral Large 4, announced today as "Le Chonk" at about **1.05T total /
49B active** and multimodal, is out twice over: at that size a four-bit build is far past the 384 GB
the roomiest machine here hands a model, as Kimi K2.6, GLM-5.3 and Qwen3.8 Max already are, and the
weights are not out — reports put them at the end of October, with only a preview served today. It
goes on this list again if the released weights come with a smaller sibling.
[One write-up](https://tech-insider.org/mistral-large-4-le-chonk-1-05t-parameters-2026). And
**Clef-Flash**, a 9B Cloudflare fine-tune of Qwen3.5 9B, is out on kind for the same reason Clef was
on 2026-10-01: a fine-tune aimed at structured output is not a model this site prices.

**Unchanged.** MiMo-V2.6-Flash is still one four-bit file listing short, and today's search turned up
the trap worth writing down: a **187.14 GB Q4_K_M** figure that search results attach to it belongs
to **MiMo-V2-Flash**, a different model. The official repo's own quants remain Q2_K at about 126 GB
and MXFP4 at about 167 GB, which is the same pair as 2026-10-03. Index-Translate-35B-A3B and
Apodex 1.1 Mini are unchanged.

### 2026-10-05 · Kolibri 1 is a 78B MoE that would fit here, and it ships only at FP8

**Kolibri 1 (Aleph Alpha), released 2026-10-03 under Apache 2.0.** An English-German
mixture-of-experts reasoning model, **78.1B total with about 3.46B active per token**, 50 layers
with 384 experts each, routing every token to 6 experts plus 1 shared. A 1,048,576-token window,
with 262,144 named as the practical serving figure. Weights are on Hugging Face as
`Aleph-Alpha/Kolibri-1` in `float8_e4m3fn`, with the sensitive parts left in bfloat16. The write-up
puts it at about 78 GB of memory, which is the shape of an FP8 build of 78.1B parameters and would
fit the roomiest machines here. It is the first candidate this watch has found whose attention is
mostly local: four of every five layers use a 512-token sliding window and the fifth attends to the
whole context, so its KV cache at 262k would be small for its size, and `fit.ts` already caps
sliding-window layers at their window.

Reported benchmarks, from the same write-up and against Qwen3.6: AIME 2026 at 96% English and 90%
German, against 91% and 84.4%; Tau3-Bench banking at 38.1% against 10.6%; MMLU-Pro CoT at 80%
against 84.3%.

**What it still needs, and why it is not a row yet.**

- **`weights_gb`**: nothing cites a file listing. Every size this site prices is a four-bit build,
  and no four-bit Kolibri 1 is quoted anywhere found. The 78 GB figure is a memory requirement in
  prose, not a repo's file sizes, and this file does not take arithmetic on a parameter count as a
  size.
- **`architecture`**: the layer count and the expert layout are stated, the `n_kv_heads` and
  `head_dim` that `kv_cache_gb_per_8k` is computed from are not, and neither is which of the 50
  layers are the full-attention ones. `validate-data.ts` recomputes that field and would fail.
- **`frontier_equivalent`**: Artificial Analysis has no page for it. Searched by name and by shape;
  the index's 35B-A3B pages are Qwen's.
- **`cloud_equivalent`**: no published token price, stated plainly by the write-up. Nobody found
  renting it, so this would need the stand-in treatment.

Sources, secondhand, neither opened from here beyond a fetch of the first:
[DataCamp's write-up](https://www.datacamp.com/blog/aleph-alpha-kolibri-1) and
[Mervin Praison's](https://mer.vin/news/aleph-alpha-kolibri-1-sovereign-open-weight-model-for-engineers/).

Nothing moved on the three candidates that were waiting: Index-Translate-35B-A3B still has no index
score, searched by name again today; MiMo-V2.6-Flash and Apodex 1.1 Mini are unchanged.

### 2026-10-04 · Index-Translate-35B-A3B is a well-sourced four-bit build with nowhere to get a score, and Strands Decider 2B is out on kind

**Index-Translate-35B-A3B-preview (Bilibili Index team), the day's one open-weights release that emits
tokens.** 36B total with about 3B active, MoE, **Apache 2.0**, built on the Qwen3.5 MoE architecture, dated
2026-10-02, with `max_position_embeddings=262144` on the shipped config and the serving examples capped at
32,768 for want of GPU memory. Two independent GGUF uploads agree on the four-bit size, which is better
sourcing than any candidate here has had:
[IndexTeam's own GGUF repo](https://huggingface.co/IndexTeam/Index-Translate-35B-A3B-preview-GGUF/tree/main)
lists **Q4_K_M at 21.7 GB** (Q8_0 37.8 GB, IQ4_XS 19.4 GB, Q2_K 13.2 GB, plus an `mmproj` at 611 MB Q8_0),
and [mradermacher's](https://huggingface.co/mradermacher/Index-Translate-35B-A3B-preview-GGUF) gives
**21.8 GB** for the same quantisation. At 21.7 GB it lands with the other three 35B-A3B models here — Ornith
1.5 at 21.71 GB, Qwen3.6 at 22.13 GB, KAT-Coder V2.5 Dev at 21.39 GB — so it runs on everything from 32 GB
of usable memory up, and the base card is
[IndexTeam/Index-Translate-35B-A3B-preview](https://huggingface.co/IndexTeam/Index-Translate-35B-A3B-preview).

**It waits on the same wall as the last two candidates, and on one more of its own.**
`frontier_equivalent` needs an Artificial Analysis index score and a translation-only model is not something
that index scores, so this is not a page that might appear next week the way a general model's might.
`cloud_equivalent` needs an endpoint that rents it by the token, and the release is weights on Hugging Face
and ModelScope rather than a hosted product. Both are missing and neither can be guessed. Worth recording
because the memory fields are the best-sourced of any candidate here; worth saying plainly that the two
fields it lacks are the two that make a row on this site mean anything.

**Strands Decider 2B (Amazon Strands Labs), out on kind.** 2B, Apache 2.0, weights and training scripts
released, dated 2026-10-01. It returns typed answers with probabilities and emits no text, so it is the same
kind of thing as Cloudflare's Clef on 2026-10-01 and is ruled out for the same reason: this site prices
tokens a second against a per-million-token bill and a model with neither has no row. Named in passing by
yesterday's entry as "an Amazon decision model"; this closes it.

**Nothing else, and the standing blockers have not moved.**
[pricepertoken](https://pricepertoken.com/news/model-releases), updated 2026-10-04, shows nothing after Ling
3.1 Flash on 2 October, and [llm-stats](https://llm-stats.com/llm-updates) nothing after GPT-6.1 Sol on 29
September. `artificialanalysis.ai/models/apodex-1-1-mini` answered **404** again this run, so Apodex 1.1
Mini still has every field but its score; MiMo-V2.6-Distill-Qwen-9B is behind the same wall; and the three
choices MiMo-V2.6-Flash needs made — which repository's figure, which name, whether the vision encoder
counts toward `weights_gb` — are still not this watch's to make.

### 2026-10-03 · MiMo-V2.6-Flash has a real four-bit file size at last, and it is not the one that was quoted

**The field this candidate has waited on since 2026-09-28 exists.** Two Hugging Face repositories answered
this run, and both give a listed four-bit file rather than a calculator's multiple of the parameter count:

- [ggml-org/MiMo-V2.6-Flash-RL-GGUF](https://huggingface.co/ggml-org/MiMo-V2.6-Flash-RL-GGUF/tree/main),
  the llama.cpp organisation's own upload, lists **MXFP4 split in two parts, 5.95 MB and 167 GB**, and Q2_K
  the same way at 5.95 MB and 126 GB. Beside them: a vision encoder (`mmproj`) at 2.75 GB BF16 and 1.56 GB
  Q8_0, a drafter (`dflash`) at 2.94 GB and 1.57 GB, and a multi-token-prediction head (`mtp`) at 4.48 GB
  BF16, 2.38 GB Q8_0 and 1.26 GB Q4_0.
- [kernelpool/MiMo-V2.6-Flash-MXFP4-GGUF](https://huggingface.co/kernelpool/MiMo-V2.6-Flash-MXFP4-GGUF)
  lists one file, **MXFP4 at 157.4 GiB**, with a vision encoder at 2.7 GiB F32 and 0.7 GiB Q8_0 and a
  drafter at 1.5 GiB. It states what it was converted from: `XiaomiMiMo/MiMo-V2.6-Flash-RL` at revision
  `3b38d063180c3e4aed9691fdc735f3d10b266ee4`.

**MXFP4 is not a problem.** It is the quantisation this site already prices gpt-oss-20b and gpt-oss-120b at,
so it needs no new field and no new caveat. At 157 to 167 GB the model lands where the 2026-09-28 entry put
it, between Inkling Small at 162.54 GB and Tencent Hy3 at 182.16 GB: inside what the two Mac Studio Ultras
hand a model and outside every Strix Halo box.

**The 185.40 GB figure is now refuted, not just doubted.** Neither repository has a Q4_K_M build at all, and
the 2026-09-30 entry's arithmetic stands: 185.40 GB is 0.6 × 309B, which is what llmrun.dev prints for every
model. Nobody should enter it.

**Which repository, and three choices that are not this watch's to make.** The two listings disagree — 167 GB
against 157.4 GiB, which is about 169 GB — because they are different quantisation recipes, so an entry has
to name the repository it took its figure from rather than average them. Then the name: the first-party
checkpoint is `XiaomiMiMo/MiMo-V2.6-Flash-RL`, the `-RL` is the post-training rather than an adapter over a
base, there are no non-RL weights, and the API id is `mimo-v2.6-flash`, so the repository and the product are
one model under two names. And `weights_gb`: this is the first candidate here that ships its vision encoder
and its drafter as separate files, and no model in this data has ever had a part to leave out, so whether the
2.7 GB encoder counts toward what has to fit in memory is a decision about what the figure means.
Secondhand source for the naming, not opened here:
[orcarouter on MiMo-V2.6-Flash against MiMo-V2.6](https://www.orcarouter.ai/blog/mimo-v2-6-flash-vs-mimo-v2-6).

**Nothing else moved.** No open-weights release is dated 2026-10-02 or 2026-10-03 on either tracker;
[pricepertoken](https://pricepertoken.com/news/model-releases) shows Apodex 1.1 Mini, Pareto 26.10 Preview and
Gemini 4 Argon on 1 October, all three already settled by yesterday's entry, and
[llm-stats](https://llm-stats.com/llm-updates) shows nothing after GPT-6.1 Sol on 29 September.
Apodex 1.1 Mini still has no index score: `artificialanalysis.ai/models/apodex-1-1-mini` answered **404** this
run, so the wall is the same one MiMo-V2.6-Distill-Qwen-9B is behind, and that distill has no page either.

### 2026-10-02 · Apodex 1.1 Mini is the best-sourced candidate this watch has had, and Ling 3.1 Flash has no weights

**Ling 3.1 Flash (inclusionAI), out of scope.** It appeared on the release trackers dated 2026-10-02 and is
the one new name of the day that matters, because this site already prices Ling 3.0 flash. It is 560B total
with about 25B active, MoE, on a free 256k trial now and a paid 1M window to follow, and **nothing is
downloadable**: no Hugging Face repository and no licence, with inclusionAI saying the weights open only
after the trial ends. An announced open model is not an open model, so there is no row here until the files
exist. Sources, none opened from this container:
[orcarouter on the trial](https://www.orcarouter.ai/blog/ling-3-1-flash-free-trial-api) and
[on its not being an open release](https://www.orcarouter.ai/blog/ling-3-1-flash-announced-not-open-weights).
The other two names dated 1 October are Pareto 26.10 Preview, which is a harness over several models rather
than one set of weights, and an Amazon decision model, which is the same kind of thing as Clef below.

**Apodex 1.1 Mini (Apodex), worth adding, needs an index score.** This watch had never recorded Apodex at
all, and the Mini is the first candidate whose every memory field comes from a file this container actually
opened. 35.95B total with about 3B active, MoE, **Apache 2.0**, a fine-tune of Qwen3.5-35B-A3B, released
2026-08-24 and listed free on OpenRouter on 2026-10-01. huggingface.co answered this run, against the
refusals noted above, so there is a real listing rather than a quoted figure:
[abenzerps/Apodex-1.1-mini-GGUF](https://huggingface.co/abenzerps/Apodex-1.1-mini-GGUF) gives **Q4_K_M at
21.7 GB** and Q8_0 at 37.8 GB, a community upload rather than Apodex's own, and
[the base repo's config.json](https://huggingface.co/apodex/Apodex-1.1-mini/blob/main/config.json) gives 40
layers, 2 KV heads, a head dim of 256, 256 experts with 8 per token, and 262,144 positions. At 21.7 GB it
sits between the two 35.95B models already here, Ornith 1.5 35B-A3B at 21.71 GB and Qwen3.6 35B-A3B at
22.13 GB, so it fits everything from 32 GB of usable memory up.

Two fields are missing and neither can be guessed. **`frontier_equivalent`**: Artificial Analysis scores the
proprietary [Apodex 1.1](https://artificialanalysis.ai/models/apodex-1-1) at 44 and carries no page for the
Mini, which is the same wall MiMo-V2.6-Distill-Qwen-9B is behind. **`cloud_equivalent`**: the $0.30 and
$3.00 per million tokens on that page are Apodex's own API for the flagship, not for the Mini, and a free
trial listing is not a price to time a machine against.

One warning carried forward. [llmrun.dev quotes the Mini at 21.57 GB](https://llmrun.dev/model/apodex-apodex-1-1-mini),
which is 35.95B × 0.6 exactly: the same fixed multiple of the parameter count flagged on 2026-09-30, not a
listing. The 21.7 GB above is the listing. Nothing new on MiMo-V2.6-Distill-Qwen-9B or MiMo-V2.6-Flash.

### 2026-10-01 · Cloudflare Clef and Clef-flash are open weights, and not this site's subject

Cloudflare released Clef (27B) and Clef-flash (9B) on 2026-10-01, Apache 2.0, weights on Hugging Face,
and they are the first open-weights release since MiMo-V2.6 on 2026-09-21. They are ruled out on kind
rather than on size. Both are decision models: Cloudflare's own announcement says they "derive schema
choices directly from internal backbone representations" rather than generating intermediate text, so
they return a probability per allowed answer and never emit a token stream. This site prices tokens a
second against a per-million-token API bill, and a model with neither has no row here. Source, opened
from this container: [Cloudflare's announcement](https://blog.cloudflare.com/clef-decision-models/).
The backbones they freeze are Qwen 3.8-27B and Qwen 3.5-9B, both of which this site already prices.

Nothing else is new. MiMo-V2.6-Distill-Qwen-9B still waits on the one field it has always waited on:
Artificial Analysis scores MiMo-V2.6-Pro at 46 and carries no page for the distill. MiMo-V2.6-Flash now
has several community GGUF repos (AesSedai, kernelpool at MXFP4, Baekpica mixed-quant), which is a
change from the calculator-derived figure noted on 2026-09-30, but huggingface.co is refused by this
environment's egress proxy, so no file listing has been read and the candidate still has no citable
four-bit size.

### 2026-09-30 · nothing new, and the one MiMo-V2.6-Flash file size on offer is a calculator's

No open-weights model has come out since MiMo-V2.6-Pro and MiMo-V2.6-Flash on 2026-09-21. The releases
dated 24 to 30 September are hosted: GPT-6.1 Sol, Claude Sonnet 5.5, GLM-5.3 Prime, Qwen3.8 Max Prime,
Ember 1, Aion 3.5 and its Mini, Solar Mini4, and Perceptron MK1.5, which is served on OpenRouter and by
approved partners only and is not a download. Qwen3.8 Flash Next appears again on the release trackers
dated 2026-09-30 and is already priced here at 119.60 GB. Sources, none opened from here:
[llm-stats' update list](https://llm-stats.com/llm-updates),
[pricepertoken's release list](https://pricepertoken.com/news/model-releases) and
[OpenRouter's page for Perceptron MK1.5](https://openrouter.ai/models/perceptron/perceptron-mk1.5).

**The one thing that changed, and it is a warning rather than a figure.** A four-bit file size for
MiMo-V2.6-Flash is now quoted: 185.40 GB at Q4_K_M, on
[llmrun.dev](https://llmrun.dev/model/xiaomimimo-mimo-v2-6-flash-rl), which says the row is "verified
against real community uploads" rather than estimated. It is not a listing. The whole column is a fixed
multiple of the parameter count: 618.00 GB at BF16 is two bytes per parameter of 309B, 309.00 GB at Q8_0
is one, and 185.40 GB is 0.6. Every other size it prints divides out the same way. So the candidate below
still waits on the file listing itself, and this figure is not a substitute for it.

Nothing new on MiMo-V2.6-Distill-Qwen-9B either: Artificial Analysis still carries no page for the
distill, which is the one field that entry waits on.

### 2026-09-29 · MiMo-V2.6-Distill-Qwen-9B (Xiaomi) — worth adding, needs a score

The first candidate whose `weights_gb` is already a citable four-bit figure: bartowski's GGUF
listing gives Q4_K_M at 5.84 GB, the quantisation and the shape this site enters most models at.
9B dense, MIT, 262,144 context, a supervised fine-tune of Qwen3.5-9B on data from the larger
MiMo-V2.6 models, aimed at software engineering, agent work, visual coding and security. At 5.84 GB
it lands beside Qwen3.5 9B (5.68 GB) and Ornith 1.5 9B (5.78 GB), so it runs on everything here down
to the 12 GB card. That is a row rather than a rethink, and no MiMo model is priced here yet.

- **Price**: $0.1078 per million in and $0.28 out on Featherless AI, which serves it. A real
  endpoint, though a flat-rate host rather than a per-token one, so `cloud_equivalent` would want
  a note saying which it is.
- **Architecture, from the model card**: 32 layers, hidden size 4,096, FFN 12,288, 16 query heads
  and 4 key-value heads, head dimension 256, vocabulary 248,320. It inherits Qwen3.5's hybrid
  stack: three gated-delta linear-attention layers to one full-attention layer, so 8 of the 32
  layers cache anything at all. `fit.ts` already ignores linear-attention layers and
  `full_attention_layers` already exists, so this is expressible without a new field.

**Still missing, and it is one field: `frontier_equivalent`.** Artificial Analysis scores
MiMo-V2.6-Pro, at 46 on the index, and carries no page for the 9B distill. This site does not
borrow a parent's score for a distill, so the row waits on the index scoring it. Sources, none
opened from here — huggingface.co is refused by this environment's egress proxy, which is a reason
to record the URL rather than to skip it: the [GGUF
listing](https://huggingface.co/bartowski/MiMo-V2.6-Distill-Qwen-9B-GGUF), the [model
card](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B), [Featherless's
listing](https://featherless.ai/models/XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B) and two secondhand
spec write-ups, [ApX](https://apxml.com/models/mimo-v2-6-distill-qwen-9b) and
[vast.ai](https://vast.ai/model/mimo-v26-distill-qwen-9b).

**Ruled out this run.** Kimi K2.6 (Moonshot) is about 1T total / 32B active under a modified MIT
licence and ships natively at INT4; at that size a four-bit build is far past the 384 GB the
roomiest machine here hands a model, so it is out on size, as GLM-5.3 and Qwen3.8 Max already are.
Nothing new turned up on the MiMo-V2.6-Flash four-bit file size, which is still what that candidate
waits on.

### 2026-09-28 · MiMo-V2.6-Flash (Xiaomi) — worth adding, needs one file size

The first candidate since dots3-note that this site could price, and the furthest along any has
been: the two fields candidates usually die on, the index score and a rental price, both exist.
309B total / 15B active, MIT, released 2026-09-21, natively omnimodal — text, image, video and
audio in one model — and stated at 1M context. Size is why it matters: the models this data
already carries either side of it are Inkling Small at 162.54 GB and Tencent Hy3 at 182.16 GB, so
a four-bit build lands in the band the two Mac Studio Ultras hold and the Strix Halo boxes do not.
That is a row, not a rethink. No MiMo model is priced here, so the family would be new.

- **Score**: Artificial Analysis carries a page for it and gives 38 on the index, which is the
  index this site's Score column uses.
- **Price**: $0.14 per million in and $0.28 out on Xiaomi's own API, also served on OpenRouter, so
  `cloud_equivalent` would be a real endpoint rather than a stand-in.
- **Architecture, from the technical report**: 39 sliding-window layers and 9 global-attention
  layers; 64 query heads throughout, 8 key-value heads on the sliding-window layers and 4 on the
  global ones; per-head 192 for queries and keys and 128 for values; hidden size 4,096; 256 routed
  experts with 8 active per token; a separate lightweight multi-token-prediction layer for
  speculative decoding.

Sources, none of them opened from here — huggingface.co is refused by this environment's egress
proxy, which is a reason to record the URL rather than to skip it: the [model
card](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL), the [GGUF repo under the llama.cpp
org](https://huggingface.co/ggml-org/MiMo-V2.6-Flash-RL-GGUF), which ships the multi-token
prediction and DFlash drafter sidecars and a Q8_0 projector for the vision and audio encoders,
[Artificial Analysis](https://artificialanalysis.ai/models/mimo-v2-6-flash), [OpenRouter's
listing](https://openrouter.ai/xiaomi/mimo-v2.6-flash), the [MiMo-V2-Flash technical
report](https://arxiv.org/html/2601.02780v2) and [one write-up of the
release](https://datanorth.ai/news/xiaomi-releases-mimo-v2-6-pro-and-flash).

**Still missing, and it is one field: `weights_gb` at the quantisation actually entered.** The
sizes search returned do not agree and none is a four-bit figure from a listing worth citing:
114 GB at IQ2_S, 108 GB at IQ2_M, 141 GB at IQ3_XXS, 175 GB described as MXFP4, a mixed-quant
package given as 93.09 GB counting the projector and the separate DFlash weights, and two
different BF16 numbers, 88.8 GB and 175 GB, which cannot both be the BF16 of one 309B model. This
site names the quantisation it prices and prints the number, so the row waits on the file listing
itself. Sources for the community four-bit build, neither opened from here: [the MXFP4
one](https://huggingface.co/kernelpool/MiMo-V2.6-Flash-MXFP4-GGUF) and [a mixed-quant
one](https://huggingface.co/Baekpica/MiMo-V2.6-Flash-RL-Mixed-Quant-GGUF).

**Two things worth settling before the row is written.** The cache does not fit `n_kv_heads ×
head_dim` twice over: the key-value head count differs between the two kinds of layer, 8 against
4, and the key and value heads are not the same width, 192 against 128. `types.ts` already carries
a bytes-per-token override for the models whose cache is not that product, and the fit logic caps
sliding-window layers at their window, so this is expressible with a note on `architecture` saying
why the numbers are not the model card's — but it is a judgement, not a transcription. And the
sidecars are memory a machine has to find: the DFlash drafter and the projector are separate files
this site's sum does not count today.

**One hardware signal, and it is not a size.** The recipes published for running it locally are
written for two DGX Sparks rather than one, at FP8 with a quantised cache. That is consistent with
a four-bit build sitting above the 119.5 GB a single Spark hands a model, which is where the
figures above would put it, but a recipe is not a file listing. Source, not opened from here:
[the two-Spark recipe](https://github.com/tonyd2wild/MiMo-V2.6-Flash-2x-DGX-Spark).

### 2026-09-25 · dots3-note Preview (dots studio) — worth adding, needs figures

The first candidate in a week that this site could actually price. A 280B total / 16B active
sparse mixture of experts, Apache 2.0, 512k context, taking text, images and audio. Size is why
it matters: the two models this site already carries either side of 280B are DeepSeek V4-Flash at
284B and 155.10 GB, and Tencent Hy3 at 295B and 182.16 GB, so a four-bit build of this lands in
the band the two Mac Studio Ultras hold and the Strix Halo boxes do not. That is a row, not a
rethink. The architecture is given as one dense layer and 45 mixture-of-experts layers, 256 routed
experts plus one shared, eight active per token, 5,120 hidden size, and a separate 1.13B
multi-token-prediction layer for speculative decoding. The repo ships BF16 and FP8.

Sources, none of them opened from here: the [Hugging Face
repo](https://huggingface.co/dots-studio/dots3-note-prev), the [FP8
build](https://huggingface.co/dots-studio/dots3-note-prev-fp8), [the announcement write-up on
36Kr](https://eu.36kr.com/en/p/3938759517896072) and [AI Weekly's
note](https://aiweekly.co/alerts/xiaohongshu-opens-dots3-note-a-280b-moe-multimodal-model).

**Still missing, and none of it is another search away:** `weights_gb` at the quantisation
actually entered, from a named GGUF or MLX repo — searches turned up no four-bit build at all,
official or community, so there is no file size to cite yet; `n_kv_heads` and `head_dim` from
`config.json`, which the expert counts above do not give; and an Artificial Analysis score, which
the index does not appear to carry for it. BenchLM ranks it 62.81 of 100, and that is a different
index from the one this site's Score column uses, so it is not a substitute. OpenRouter lists a
free endpoint, which is not a price: `cloud_equivalent` needs a paid one, or the closest hosted
match marked as a stand-in.

**Two flagships ruled out on size, so a later run need not look twice.**

- **Qwen3.8 Max**, open-weighted as `Qwen/Qwen3.8-2.4T-A95B` on 2026-08-12 under a custom licence,
  2.4T total and 95B active, 262k native context. Same arithmetic as Kimi K3: at the four-bit
  sizes this data already carries, 2.4T lands well past 1 TB against the 384 GB the roomiest
  machine here addresses, so a row would be a page saying no. Sources, neither opened from here:
  [the repo](https://huggingface.co/Qwen/Qwen3.8-2.4T-A95B) and [Qwen's own
  post](https://qwen.ai/blog?id=qwen3.8).
- **DeepSeek V4.1-Flash** (2026-09-10, MIT), a 552B backbone with a 196B Engram memory beside it,
  748B of weight data in all. **This is now the closest of the rulings-out on size and the one to
  check first**, ahead of Tencent Hy4: the best-compressed package search returned is **426.1 GB
  at 3.0 bits per weight**, against 384 GB, so it misses by a ninth at a precision below anything
  this site prices, and at four bits it is not close. The repo ships FP8 with the expert layers
  already compressed, so the usual four-bit saving is not there to be had, and every GGUF search
  returned is a community conversion. Revisit if a roomier machine is priced. Sources, none of
  them opened from here: [one community
  conversion](https://huggingface.co/ngquocvinh/DeepSeek-V4.1-Flash-GGUF), [a mixed-Q2
  one](https://huggingface.co/apetersson/DeepSeek-V4.1-Flash-MixedQ2-GGUF) and [a hardware
  write-up](https://www.modemguides.com/blogs/ai-infrastructure/run-deepseek-v4-1-flash-locally-hardware-reality-check).

### 2026-09-24

Nothing new that this site can price, and nothing that changes what fits. The week's
searches returned the same names the script already prints — GLM-5.3-Flash, Qwen3.8 27B,
Granite 4.2 8B, Mistral Small 4, Kimi K3, DeepSeek V4 — plus retrospectives rather than
releases. The three candidates below are unchanged and all three still wait on a file size
from a repo worth citing, not on another search.

One name worth ruling out so a later run does not look twice. **Gemma 4 12B Coder** turns up
as a coding build of a model already here, and the builds search returns are community
fine-tunes on Hugging Face, not a Google release: there is no official coder repo behind them
and no `config.json` this site would take an architecture from. Gemma 4 12B is already priced
at Q4_K_M, and a third-party fine-tune of it at the same precision is the same memory sum
under a different name, which is a row that would teach a reader nothing.

Sources, none of them opened from here: [Hugging Face's state-of-open-models
report](https://huggingface.co/blog/state-of-open-models-summer-2026), [Google's own Gemma 4
12B QAT GGUF repo](https://huggingface.co/google/gemma-4-12B-it-qat-q4_0-gguf), and one of the
[community coder builds](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF).

### 2026-09-22

Nothing new that this site can price, and the three candidates below are unchanged: all three
still wait on figures rather than on another search. Two things are worth recording anyway — one
correction to this file, and one new name ruled out on what it is.

**The correction, and it matters more than any candidate here.** The triage rule above has said
since this file was written that *the largest machine here holds 119.5 GB usable*. That is the
DGX Spark. The roomiest machine on this site is the Mac Studio M3 Ultra, 512GB, at **384 GB
usable** and a published $9,499. The figure was wrong by a factor of three, and this file
contradicted it in its own words further down: the Inkling entry notes that **Inkling Small is
already on the leaderboard at 162.54 GB**, larger than the ceiling the rule two sections above it
claimed, and the script prints GLM-5.3-Flash at 188.99 GB every time it runs. **Every ruling-out
on this page was re-checked against 384 GB and all four survive it**, so nothing has to be added
back. But two of them are much closer than they read: Tencent Hy4 near 450 GB and Atria Dawn just
behind it are a fifth too big, not four times too big, and both are now the first things to
revisit if a roomier machine is ever priced. Checked against `data/hardware.json` rather than
remembered.

**A new precision, shipping for three models already here.** ISTA-DASLab is publishing GSQ-RCO
GGUF builds — GSQ quantises each tensor, RCO picks the per-tensor types under a size budget — and
the files are standard GGUF that llama.cpp, Ollama and LM Studio run unmodified. Builds exist for
Qwen3.8 27B, Qwen3.8 Flash Next and GLM-5.3-Flash, which are three of this site's own rows. The
watch counts a new precision as much as a new model because it changes what fits, and here it
plainly would: **Qwen3.8 Flash Next is entered at 119.60 GB at Q4_K_M, and the DGX Spark hands a
model 119.5 GB.** A tenth of a gigabyte is why the $4,699 machine does not run it, and the
cheapest machine its own page names is the Mac Studio M5 Ultra, 256GB at $10,799. A smaller build
of the same model would put it on the Spark, which is $6,100 less.

Sources, none of them opened from here: the [Qwen3.8-27B
build](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF), the [Flash-Next
build](https://huggingface.co/ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF), and MindStudio's
[explainer on the GLM-5.3-Flash one](https://www.mindstudio.ai/blog/glm-5-3-flash-gguf-gsq-rco-local).

**Still missing, and it is the whole of what stops this being a row today:** one file size that
two sources agree on. Search returned 47.9 GB for the Flash-Next 3.5-bit file and 77.42 GB for the
weights plus the quantised embedding shards, and those are two different claims about the same
download; the 27B repo is described as four sizes with an IQ3_S at *just over one fifth of the
BF16 size*, which is a ratio rather than a figure. This site names the quantisation it prices and
prints the number, so it needs the file listing itself. Also missing: whether the quality claim
holds, and what `kv_cache_gb_per_8k` does under a non-uniform scheme — the cache is computed from
`architecture` and is unchanged by how the weights are quantised, so the existing rows' figures
carry over, but that should be said out loud before a row is written.

- **Edge0-35B-A3B preview** (Edge0), Apache 2.0, 35B total / 3B active, built on Qwen3.5-MoE and
  reported at 15 to 18 tok/s on a Mac mini M4 Pro. **Not this site's subject, and not on size.**
  It works by keeping most of its weights on disk and streaming the experts it needs, so the
  memory it occupies is not weights plus a cache that grows with the window, which is the whole of
  this site's sum. Its 4-bit format is a custom affine quantisation for the MLX-only edge0
  framework and does not convert to GGUF at all. A row for it would print a memory figure that
  means something different from every other row's. Ruled out on what it is, so a later run need
  not reach the same answer twice.
- **MiniCPM5-2B** (2026-09-07), **Mistral Small 4**, **Qwen3.8 27B**, **GLM-5.3-Flash** and
  **Granite 4.2** all turned up in this week's searches and all five are already priced here,
  checked against the script's own list rather than guessed. **MiniMax H3** and **Kimi K3** turned
  up again and are already ruled out below.

### 2026-09-19 · Agnes 3.0-Flash (Agnes AI) — worth adding, needs figures

A 33B open-weight multimodal model, Apache 2.0, released 2026-09-11, with weights on Hugging Face
at `Agnes-AI/Agnes-3.0-Flash`. It matters here for its attention rather than its size: the
coverage describes 72 decoder layers where three in every four run a gated delta rule with a
fixed-size state and only the fourth carries a key-value cache, so **18 layers of 72 pay for the
context window**. This site's whole memory sum is weights plus a cache that grows with the window,
and a model that stops the cache growing on three layers in four is the kind that changes which
machines hold what at 128k and beyond. Context is stated as 262,144 tokens. Artificial Analysis
carries a page for it, which is the field the Bonsai candidate below is stuck on.

Sources, none of them opened from here: the [Hugging Face
repo](https://huggingface.co/Agnes-AI/Agnes-3.0-Flash), [Artificial
Analysis](https://artificialanalysis.ai/models/agnes-3-0-flash), and MindStudio's
[explainer](https://www.mindstudio.ai/blog/agnes-3-0-flash-preview-open-weights) and [hardware
notes](https://www.mindstudio.ai/blog/agnes-3-0-flash-hardware-requirements), which is where the
66 GB disk figure and the layer counts come from.

**Still missing:** `weights_gb` at the quantisation actually entered, from a named GGUF or MLX
repo — 66 GB is the released precision, not a four-bit build; the `architecture` figures from
`config.json`; the index score itself; and whether anybody rents it, which decides whether
`cloud_equivalent` is real or a stand-in.

**One thing worth knowing before the row is written.** `architecture` here is `n_layers`,
`n_kv_heads` and `head_dim`, and `validate-data.ts` recomputes `kv_cache_gb_per_8k` from the three
and fails if they disagree. A model where only 18 of 72 layers hold a cache is expressible — enter
the layers that do, and `architecture.note` says why the number is not the model card's — and
`types.ts` already carries a bytes-per-token override for the models whose cache is not
`n_kv_heads × head_dim`. What the schema has no room for is the recurrent state the other 54
layers keep, which is memory a machine has to find and this site would not be counting.

### 2026-09-19 · Nex-N2.5-mini — worth adding, needs figures

A 35.1B total / 3B active sparse mixture of experts on the Qwen3.5-MoE architecture, Apache 2.0,
released 2026-09-08, 262,144 context, multimodal. It sits almost exactly where Qwen3.6 35B-A3B
sits on this site — 22.13 GB at Q4_K_M — so it is a row rather than a rethink, and community GGUF
builds exist: an IQ4_XS at about 21.3 GB, 3-bit builds near 15.6 GB, and a 13.56 GiB custom quant.
The architecture is given as 256 experts with 8 active per token and 40 text layers.

Sources, none of them opened from here: [one community GGUF
repo](https://huggingface.co/ngquocvinh/Nex-N2.5-mini-GGUF), [another with the quantisation
sizes](https://huggingface.co/IsValorum/Nex-N2.5-mini-APEX-I-MiniPlus-GGUF) and
[LocalClaw's notes on running it](https://localclaw.io/models/nex-n2-5-mini).

**Still missing:** a Q4_K_M figure from a repo worth citing — every size above is a community
build at a different precision, and this site names the quantisation it prices; `n_kv_heads` and
`head_dim` from `config.json`; an index score; and a rental price.

### 2026-09-17 · Ternary Bonsai 2 27B (PrismML) — worth adding, needs figures

**Why it matters here, which is not the reason the coverage gives.** It is Qwen3.8 27B — the model
this site already ranks at the top of what a graphics card can run — at **5.9 GB** instead of the
16.46 GB the Q4_K_M row carries. That is not a new model at the top of the leaderboard; it is the
same model dropping into machines that could not hold it. The site already runs two quantisations
of one model side by side, so this is a row rather than a rethink.

What the sources state:

- 27B parameters, ternary weights (−1, 0, +1) with FP16 group-wise scaling, 1.76 effective bits
  per weight, **5.9 GB** total footprint
- derived from Qwen3.8 27B, **262k** context, text and image input
- **98.2%** of the FP16 baseline on a 20-benchmark thinking-mode suite (83.9 against 85.4)
- Apache 2.0, downloadable from 2026-09-17
- 143 tok/s on an RTX 5090, per the coverage

Sources, none of them opened from here: [PrismML's own
announcement](https://prismml.com/news/bonsai-2-27b), the [press
release](https://www.prnewswire.com/news-releases/prismml-launches-bonsai-2-27b-its-most-capable-model-yet-302882228.html),
[TechCrunch](https://techcrunch.com/2026/09/17/prismml-hopes-its-tiny-llm-could-change-how-we-all-use-ai/),
[AlphaSignal](https://alphasignal.ai/news/prismml-squeezes-qwen3-8-27b-into-5-9-gb-with-98-performance-retained)
and a [Hugging Face repo](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-mlx-2bit).

**Still missing, and every one of them needs the repo rather than an article:** the weights figure
per file at the precision actually entered (5.9 GB is the announcement's round number, and the MLX
repo above is a 2-bit build, which may not be the same artefact); `kv_cache_gb_per_8k` and the
`architecture` it is checked against; whether anybody rents it, which decides whether
`cloud_equivalent` is real or a stand-in on Qwen3.8 27B's price; and an Artificial Analysis score,
which at the time of writing the index does not appear to carry for this build — the 83.9 above is
PrismML's own suite and is not the index the site's Score column uses.

**The judgement that is not the agent's to make:** a ternary build retaining 98.2% of a base model
is either its own row with its own score, or the same row at a second quantisation inheriting the
base model's score with a note. The first needs a number nobody has published yet. The second
prints a score the build did not earn. Worth deciding before the row is written.

## Checked and left alone

### 2026-09-28

The searches were the ones this file lists — releases this month, releases this week, each family
the script prints, and new quantisations. One new candidate, above, and one new ruling-out.

- **MiMo-V2.6-Pro** (Xiaomi, 2026-09-21, MIT) is the Flash model's larger sibling at 1.02T total
  and 42B active, and is **ruled out on size**: the same arithmetic as Kimi K3 and Qwen3.8 Max puts
  it past 1 TB at the four-bit sizes this data carries, against the 384 GB the roomiest machine
  here addresses, so a row would be a page saying no. Revisit only if a machine with that much
  usable memory is priced, which is behind Tencent Hy4 and Atria Dawn in the queue. Source, not
  opened from here: [the release
  write-up](https://datanorth.ai/news/xiaomi-releases-mimo-v2-6-pro-and-flash).
- **DeepSeek V4.1-Flash** and **Qwen3.8 Max** came back as the month's headline open releases and
  are each already ruled out above on size. **GLM-5.3-Flash**, **Qwen3.8 27B**, **Granite 4.2**,
  **Mistral Small 4**, **Gemma 4** and **DeepSeek V4-Flash** all turned up and are each already
  priced here, checked against the script's own list rather than guessed.
- **dots3-note Preview** was not searched again: three runs have now returned no four-bit build, so
  it waits on a repo appearing. The GSQ-RCO builds recorded on 2026-09-22 are unchanged, and the
  NVFP4 tooling recorded on 2026-09-27 still has no model published at that precision.

### 2026-09-27

Nothing new that this site can price, and nothing that changes what fits. The searches were the
ones this file lists — releases this month, releases this week, each family the script prints, and
new quantisations — and every open-weight model they returned is already priced here, already on
this page, or already ruled out. The candidates above are unchanged, and dots3-note Preview was
not searched again: two runs have now returned no four-bit build for it, so it waits on a repo
appearing rather than on a third search.

- **Two new Qwen names, neither of them this site's subject.** **Qwen3.8-Omni-Flash** is served
  through the API and the weights are not published, so there is nothing to download and nothing
  to size; Qwen2.5-Omni was Apache 2.0 and this one has no announced release. **Qwen-Image-2.1**
  is an image model under a non-commercial research licence, so there is no token price to hold
  it against and no tok/s to print. Both are ruled out on what they are rather than on what they
  cost, so a later run need not look twice. Sources, none of them opened from here: [one write-up
  on running Omni-Flash locally](https://www.popularai.org/p/qwen3-8-omni-flash-local-gguf),
  [a comparison with Qwen2.5-Omni](https://www.orcarouter.ai/blog/qwen-3-8-omni-flash-vs-qwen2-5-omni)
  and [a release timeline](https://llmgateway.io/timeline).
- **One new precision, and it is tooling rather than a build.** GPTQModel merged a native MLX
  kernel for GGUF **NVFP4** on Apple Silicon, emitting the 64-value, 36-byte GGUF block, with a
  second change for writing MLX GGUF Q6_K directly. The watch counts a new precision as much as a
  new model because it changes what fits, but this is a way of making a file, not a file: no model
  is published at NVFP4 yet, so there is no size to cite and nothing here changes. Worth revisiting
  once a repo ships one, because four bits is what every row in this data is priced at. Sources,
  neither opened from here: [the NVFP4 pull
  request](https://github.com/ModelCloud/GPTQModel/pull/3224) and [the Q6_K
  one](https://github.com/ModelCloud/GPTQModel/pull/3215).
- **DeepSeek V4.1-Flash** came back again as the month's headline open release and is already
  ruled out above on size. **Qwen3.8 Max**, **GLM-5.3**, **Kimi K3**, **MiniMax H3** and **Inkling**
  turned up in the round-ups and are each already ruled out; **Qwen3.8 27B**, **Qwen3.8 Flash Next**,
  **GLM-5.3-Flash**, **Granite 4.2**, **Mistral Small 4**, **Muse Glimmer 30B**, **Gemma 4** and
  **DeepSeek V4-Flash** all turned up and are each already priced here. Checked against the
  script's own list rather than guessed.

### 2026-09-26

Nothing new that this site can price, and nothing that changes what fits. The searches were the
ones this file lists — releases this month, releases this week, each family the script prints, and
new quantisations — and every open-weight model they returned is already priced here, already on
this page, or already ruled out. The candidates above are unchanged.

**The one search worth recording, because it is the thing standing between a candidate and a row.**
dots3-note Preview still has no four-bit build, official or community, that a file size could be
cited from: a search for one returned explainers on what Q4_K_M means and no repo for this model at
any four-bit precision. That is the same answer yesterday's run got, so the candidate waits on a
repo appearing rather than on another search, and a later run can skip straight past it until one
does.

- **DeepSeek V4.1-Flash** came back as the month's headline open release and is already ruled out
  above on size, at 426.1 GB against 384 GB. **Qwen3.6 27B** and **Qwen3.6 35B-A3B** came back as
  this week's GGUF builds and both are already priced here. **gpt-oss**, **Inkling**, **Qwen3.8
  27B**, **Mistral Small 4**, **GLM-5.3** and **Kimi K3** all turned up in the round-ups and are
  each already priced or already ruled out. Checked against the script's own list rather than guessed.
- **GLM-5.3 itself is ruled out on size, and that is this run's one new answer.** This site prices
  GLM-5.3-Flash at 321.3B and 188.99 GB, which is a different model from the GLM-5.3 the round-ups
  name: the base is reported at about 744B total and 40B active, the same count as Atria Dawn above,
  so it lands by the same arithmetic near 450 GB at the four-bit sizes this data carries, against the
  384 GB the roomiest machine here addresses. The official FP8 repo is reported as 755.7 GB over 141
  shards and the BF16 at about 1.5 TB, which is the check on that. It is also not Apache 2.0 but a
  custom "GLM-5.3 License". Nothing here runs it, so a row would be a page saying no, and a later run
  need not look twice. Revisit only if a machine past 384 GB is priced — behind Tencent Hy4 and Atria
  Dawn, which are the same distance away. Sources, none of them opened from here: [a specs
  write-up](https://kingy.ai/blog/glm-5-3-specs-benchmarks-api-how-to-use/), [one on the weights drop
  and the GGUF sizes](https://runaihome.com/blog/glm-5-3-open-weights-live-hardware-guide-2026/) and
  [one on the Flash build this site does carry](https://www.progressiverobot.com/2026/08/28/glm-5-3-flash-open-weight-320b-model/).
- The quantisation search returned format comparisons — GGUF against MLX, AWQ, GPTQ and EXL3 — and
  no new format or build that changes what fits in a machine here. The GSQ-RCO builds recorded on
  2026-09-22 are unchanged and still one citable file size away from being a row.

### 2026-09-23

Nothing new that this site can price. The searches were the ones this file lists — releases this
month, releases this week, each family the script prints, and new quantisations — and every
open-weight model they returned is already here, already on this page, or not a model in this
site's sense. No candidate is added and none of the three above changed: all three still wait on
figures rather than on another search.

- **Grok 4.7** (SpaceXAI, released 2026-09-21) is the week's one genuinely new flagship and is
  **not this site's subject**. The weights are not published and neither is a parameter count, so
  there is nothing to download, nothing to size and nothing to fit. Grok-1 was opened in 2024 and
  nothing since has been. Ruled out on what it is rather than on what it costs, so a later run
  need not reach the same answer twice. Sources, neither opened from here: the [model
  card](https://media.x.ai/v1/website/4p7card-5eccc980.pdf) and [Unite.AI's
  write-up](https://www.unite.ai/spacexai-releases-grok-4-7-for-coding-and-knowledge-work/).
- **Gemma 4**, **DeepSeek V4-Flash**, **GLM-5.3-Flash**, **Granite 4.2** and **Qwen3.8 27B** turned
  up again in this week's round-ups and all five are already priced here, checked against the
  script's own list rather than guessed. **Kimi K3** and **MiniMax H3** turned up again and are
  already ruled out below.
- The GSQ-RCO builds recorded on 2026-09-22 are unchanged: still one file size two sources agree
  on away from being a row, and still the thing that would put Qwen3.8 Flash Next on a DGX Spark.

### 2026-09-21

Nothing new that this site can price. The searches were the ones this file lists — releases this
month, releases this week, each family the script prints, and new quantisations — and every
open-weight model they returned is already here, already on the list above, too big for anything
priced, or not a model in this site's sense. No candidate is added and none of the three above
changed: all three still wait on figures rather than on another search.

- **MiniMax H3** (2026-08-03), open weights, Apache-licensed, and with community GGUF builds
  within a day, down to a pruned 7.8 GB. It is not this site's subject: H3 is the video model
  behind the Hailuo line, generating up to 2K video with audio, so there is no token price to hold
  it against and no tok/s to print. A machine's memory is not what decides whether it is worth
  buying for one. Ruled out on what it is rather than on what it costs, so a later run need not
  reach the same answer twice.
- **Kimi K3** (2026-07-16), open weights, and at 2.8T parameters the largest of them. Same
  arithmetic as Tencent Hy4 and Atria Dawn below: at the four-bit sizes this data already carries
  it lands past 1 TB, against the 384 GB the roomiest machine here addresses, so a row would be a
  page saying no. The site prices no Kimi model, and this is why. Revisit only if a machine with
  that much usable memory is priced, which is not a near thing at this size.
- **Granite 4.2** (2026-08-25), **Muse Glimmer 30B** (2026-08-10) and **Nemotron 3.5 Lightning
  30B-A3B** all turned up as new names and all three are already priced here, at Q4_K_M. Checked
  against the script's own list rather than guessed.
- **Mistral** and **Llama** returned nothing released since the models already here. Mistral's
  larger sparse family is in early access with no public parameter count or ship date, so there is
  nothing to enter.

### 2026-09-20

Nothing new. The searches were the ones this file lists — releases this month, releases this
week, each family the script prints, and new quantisations — and every open-weight model they
returned is either already priced here or already on this list. The three candidates below still
stand where they were, waiting on figures rather than on another search.

- **Inkling** (Thinking Machines Lab), 975B total / 41B active, Apache 2.0, 1M context, released
  2026-07-15. Turned up as a new name and is neither new nor runnable here: at the four-bit sizes
  this site already carries, 975B lands well beyond the 384 GB the roomiest machine on the list can
  address. **Inkling Small is a different model and is already on the leaderboard**, at 162.54 GB,
  which the two Mac Studio Ultras hold comfortably, so the family is not missing from the site.
  Revisit only if a machine with that much usable memory is priced.

### 2026-09-19

- **Tencent Hy4 preview** (2026-08-28), 770B total / 49B active, Apache 2.0, 1M context. Genuinely
  open and the cheapest of the flagship-tier open models to rent, but it does not fit: at the
  four-bit sizes the data already carries, 770B lands near 450 GB against the 384 GB the roomiest
  machine here addresses. Nothing on the list runs it, so a row would be a page saying no. **This
  is the closest of the four rulings-out on size and the one to check first**: 450 against 384 is
  a fifth too big rather than a different order of magnitude, so a 768 GB machine, or a build of
  this model under four bits, puts it back in play.
- **Atria Dawn Preview**, 744B mixture of experts built on GLM-5.2, MIT, 256k context. Same reason
  and the same arithmetic as Hy4, and at 744B it is the same distance from fitting.
- **Sakana AI Fugu Max and Fugu Ultra v2** (2026-09-11). Not a model in this site's sense: Fugu is
  an orchestrator that routes a request to other models behind one API. There are no weights to
  download and nothing to fit in a machine.

This is where a model goes once it has been looked at and ruled out, with the reason, so no later
run spends an hour reaching the same answer.
