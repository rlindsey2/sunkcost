/**
 * Checks the JSON data files for shape and internal consistency. Run before build.
 * Fails on: broken references, negative numbers, weights that are not a positive figure,
 * KV-cache figures that disagree with the architecture, stand-in power figures without a
 * note, rental prices of zero.
 * Warns on nulls (TODOs).
 */
import { readFileSync } from 'node:fs';
import { kvCacheGbPer8kFromArchitecture } from '../src/fit';
import { cachedLayerFault, ceilingNoteFault, kvTotalGeometryFault, licenceDeferralFault, noteFigureFault } from '../src/pagekit';
import { CAPABILITY_KEYS, type Hardware, type Model, type Throughput, type Defaults } from '../src/types';

const read = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const hardware = read('hardware.json') as Hardware[];
const models = read('models.json') as Model[];
const throughput = read('throughput.json') as Throughput[];
const defaults = read('defaults.json') as Defaults;

const errors: string[] = [];
const warnings: string[] = [];
const ids = new Set<string>();

for (const h of hardware) {
  if (ids.has(h.id)) errors.push(`duplicate id ${h.id}`);
  ids.add(h.id);
  for (const k of ['unified_memory_gb'] as const) if (typeof h[k] !== 'number') errors.push(`${h.id}: ${k} must be a number`);
  for (const k of ['memory_bandwidth_gbs', 'usable_memory_gb', 'price_usd', 'load_watts'] as const) {
    const v = h[k];
    if (v == null) warnings.push(`${h.id}: ${k} is null (TODO)`);
    else if (typeof v !== 'number' || v < 0) errors.push(`${h.id}: ${k} must be a non-negative number`);
  }
  if (h.usable_memory_gb != null && h.usable_memory_gb > h.unified_memory_gb) errors.push(`${h.id}: usable > total memory`);
  if (h.load_watts_status === 'stand_in' && !h.load_watts_note) errors.push(`${h.id}: stand-in power figure needs load_watts_note`);
  if (h.price_usd == null && !h.TODO) errors.push(`${h.id}: null price needs a TODO`);
  // every label is built as "<family> <chip>, <memory>GB", so a chip that already ends in
  // its memory size prints it twice: "NVIDIA GeForce RTX 3060 12GB, 12GB"
  if (new RegExp(`\\b${h.unified_memory_gb}\\s?GB$`, 'i').test(h.chip)) {
    errors.push(`${h.id}: chip "${h.chip}" ends in its memory size, which the label adds again`);
  }
}

const basis = defaults.frontier_basis;
const basisVersion = basis?.version?.trim() ?? '';
const scoredRows = models.filter((m) => m.frontier_equivalent?.score != null).length;

const modelIds = new Set<string>();
for (const m of models) {
  if (modelIds.has(m.id)) errors.push(`duplicate model id ${m.id}`);
  modelIds.add(m.id);
  if (m.weights_gb == null) warnings.push(`${m.id}: weights_gb is null (TODO)`);
  // Every speed on the site is a machine's bandwidth divided by this figure, and every fit
  // is the figure plus a cache against the memory a machine hands a model. A zero makes an
  // infinite tok/s; a negative makes a model that leaves a machine roomier for holding it.
  else if (typeof m.weights_gb !== 'number' || m.weights_gb <= 0) errors.push(`${m.id}: weights_gb must be a positive number`);
  for (const k of CAPABILITY_KEYS) {
    const r = m.capabilities?.[k];
    if (!['green', 'amber', 'red', 'unknown'].includes(r)) errors.push(`${m.id}: capability ${k} is ${r}`);
  }
  if (Object.values(m.capabilities).includes('unknown') && !m.TODO) errors.push(`${m.id}: unknown rating needs a TODO`);
  // Where both groups are counted, the cache is worked out from the two counts and
  // never from n_layers, so n_layers can drift without the figure moving: Ripple 65B's
  // 80 could read 60 against 16 growing and 64 windowed and still agree to the
  // gigabyte. The layer count is what the model pages say in prose beside the cache,
  // so the two counts have to fit inside the slots those layers cache in, which on a
  // looped model is more than the layers themselves. See cachedLayerFault().
  const layers = cachedLayerFault(m);
  if (layers) errors.push(`${m.id}: ${layers}`);
  // A row whose layers do not all cache the same states one figure for the whole model,
  // and kvCacheGb reads that figure alone: every other architecture field on such a row
  // moves nothing, so GLM-5.3-SLIM's 78 layers could read 45 and only the note printed
  // beside the cache on its model page would still say 78. Caught by mutation 2026-11-11.
  const geometry = kvTotalGeometryFault(m);
  if (geometry) errors.push(`${m.id}: ${geometry}`);
  const derived = kvCacheGbPer8kFromArchitecture(m);
  if (derived == null) warnings.push(`${m.id}: no architecture; KV cache falls back to kv_cache_gb_per_8k`);
  else if (m.kv_cache_gb_per_8k == null || Math.abs(derived - m.kv_cache_gb_per_8k) / derived > 0.02) {
    errors.push(`${m.id}: kv_cache_gb_per_8k ${m.kv_cache_gb_per_8k} disagrees with architecture (${derived.toFixed(3)})`);
  }
  const ce = m.cloud_equivalent;
  if (!ce) errors.push(`${m.id}: cloud_equivalent missing`);
  else {
    if (ce.input_price_per_mtok == null || ce.output_price_per_mtok == null) errors.push(`${m.id}: no rental price — add the OpenRouter price, or a stand-in from the closest hosted model`);
    else if (ce.input_price_per_mtok < 0 || ce.output_price_per_mtok < 0) errors.push(`${m.id}: rental price of $${ce.input_price_per_mtok} / $${ce.output_price_per_mtok} — a price cannot be negative`);
    // A free endpoint is a real listing and not a price. Every page here divides a machine's
    // price by the rental bill it saves, and a bill of zero is a sum with no answer: the page
    // would read "renting the same model costs $0" and then "buying only beats that if you use
    // it hard enough", which nothing can. Where a provider lists a model free, the price is its
    // own paid endpoint if it has one, else a stand-in from the closest hosted model.
    else if (ce.input_price_per_mtok === 0 || ce.output_price_per_mtok === 0) errors.push(`${m.id}: rental price of $${ce.input_price_per_mtok} / $${ce.output_price_per_mtok} — a free listing is not a price to pay back against; use the paid endpoint for this model, or a stand-in from the closest hosted model`);
    if (ce.stand_in) {
      // A stand-in borrows from one of two kinds of model, and says which. A row here keeps
      // the two prices equal, so repricing the row carries the borrower with it. A hosted
      // model this site prices no row for — the full-size original of a pruned or two-bit
      // build — carries its own listing and the date it was read, because no row can hold it.
      if ((ce.stand_in_for == null) === (ce.stand_in_hosted == null))
        errors.push(`${m.id}: a stand-in names either a row here in stand_in_for or, in stand_in_hosted, a hosted model this site prices no row for, and exactly one of the two`);
      if (ce.stand_in_for != null) {
        const target = models.find((x) => x.id === ce.stand_in_for);
        if (!target) errors.push(`${m.id}: stand-in points at unknown model ${ce.stand_in_for}`);
        else if (target.cloud_equivalent.stand_in) errors.push(`${m.id}: stand-in ${target.id} is itself a stand-in`);
        else if (target.cloud_equivalent.input_price_per_mtok !== ce.input_price_per_mtok || target.cloud_equivalent.output_price_per_mtok !== ce.output_price_per_mtok) errors.push(`${m.id}: stand-in price no longer matches ${target.id}`);
      }
      if (ce.stand_in_hosted != null) {
        if (models.some((x) => x.display_name === ce.stand_in_hosted))
          errors.push(`${m.id}: ${ce.stand_in_hosted} is a row here, so the stand-in belongs in stand_in_for where the two prices are held equal`);
        if (ce.name !== ce.stand_in_hosted) errors.push(`${m.id}: the stand-in is priced as ${ce.stand_in_hosted} and the page names ${ce.name}`);
        if (!ce.source_url || !ce.checked) errors.push(`${m.id}: a stand-in on ${ce.stand_in_hosted}, which no row here prices, needs the listing the price came from and the date it was read`);
      }
      if (!ce.stand_in_basis || !ce.note) errors.push(`${m.id}: stand-in needs a basis and a note saying nobody rents it`);
      // `predecessor` is the strongest of the four bases: it says the price is the release
      // before this one, the same model a version back, so the two rows print one price and
      // a head-to-head between them does not read a bookkeeping difference as a verdict. A
      // family name alone does not hold that claim, because this site groups a model under
      // the family it was built from and the base model sits in the same one. So the two
      // names have to begin with the same word, which the base model's does not.
      if (ce.stand_in_basis === 'predecessor') {
        const target = models.find((x) => x.id === ce.stand_in_for);
        const word = (s: string) => s.split(/\s+/)[0].toLowerCase();
        if (target && (target.family !== m.family || word(target.display_name) !== word(m.display_name))) {
          errors.push(`${m.id}: priced as the release before it, and ${target.display_name} is not that model a version back`);
        }
      }

    }
    if (typeof ce.is_exact_match !== 'boolean') errors.push(`${m.id}: is_exact_match must be boolean`);
  }
  // Every page reads weights_gb as the memory a machine has to find, which on nearly every
  // row is the whole download, and on a model that takes images is the language model alone:
  // the vision projector is a second file, and lazy_weights below is the other exception.
  // The field is set on every row, an object or an explicit null, so a new row cannot leave
  // the question open and read as text only by omission.
  if (!('vision' in m)) errors.push(`${m.id}: vision is required — an object where the model reads images, null where it is text only`);
  const vis = m.vision;
  if (vis) {
    if (vis.reads_images !== true) errors.push(`${m.id}: vision.reads_images must be true; a text-only row has vision null`);
    if (!vis.source_url) errors.push(`${m.id}: vision needs the source_url of the repository whose card states it reads images`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(vis.checked ?? '')) errors.push(`${m.id}: vision.checked must be YYYY-MM-DD`);
    // Both URLs are repositories the row already cites, so a reader following the
    // Sources line lands on the card and the file the two figures were read off.
    const repoOf = (u: string) => u.match(/^https:\/\/huggingface\.co\/([^/]+\/[^/]+)/)?.[1] ?? null;
    const cited = new Set((m.sources ?? []).map(repoOf).filter(Boolean));
    for (const k of ['source_url', 'projector_source_url'] as const) {
      const u = vis[k];
      if (!u) continue;
      const repo = repoOf(u);
      if (!repo) errors.push(`${m.id}: vision.${k} "${u}" is not a Hugging Face repository`);
      else if (!cited.has(repo)) errors.push(`${m.id}: vision.${k} cites ${repo}, which is not in this row's sources`);
    }
    const parts = [vis.projector_gb, vis.projector_bytes, vis.projector_file, vis.projector_source_url];
    if (parts.some((v) => v != null) && parts.some((v) => v == null)) {
      errors.push(`${m.id}: a projector figure needs its bytes, its file name and the repository that publishes it, or all four null`);
    }
    if (vis.projector_gb == null) {
      if (!vis.projector_TODO) errors.push(`${m.id}: no projector figure needs a projector_TODO saying why`);
    } else {
      if (vis.projector_TODO) errors.push(`${m.id}: projector_TODO sits beside a projector figure of ${vis.projector_gb} GB`);
      if (typeof vis.projector_gb !== 'number' || vis.projector_gb <= 0) errors.push(`${m.id}: vision.projector_gb must be a positive number`);
      // The GB on the page is the byte count rounded, so the two cannot drift apart: a
      // corrected file size that leaves the old GB behind is the mistake this catches.
      const rounded = Math.round((vis.projector_bytes ?? 0) / 1e7) / 100;
      if (Math.abs(rounded - vis.projector_gb) > 0.005) {
        errors.push(`${m.id}: vision.projector_gb ${vis.projector_gb} is not ${vis.projector_bytes} bytes rounded (${rounded})`);
      }
      // A projector is a vision tower, not a language model. One larger than the weights it
      // sits beside means the two figures were read off the wrong files.
      if (m.weights_gb != null && vis.projector_gb >= m.weights_gb) {
        errors.push(`${m.id}: vision projector ${vis.projector_gb} GB is not smaller than the ${m.weights_gb} GB of weights it loads beside`);
      }
      if (!/\.gguf$/i.test(vis.projector_file ?? '')) errors.push(`${m.id}: vision.projector_file should be the GGUF the figure was read off, not "${vis.projector_file}"`);
    }
  }
  // What `weights_gb` is a rounding of. A row states one number for the weights and the
  // whole of this site's arithmetic starts from it; until a run pins the file down, the only
  // way to re-check that number is to re-read every repository the row cites. Where the
  // field is set it holds three things at once: the rounded GB against the byte count, the
  // repository against the row's own Sources, and the quantisation label against the bits a
  // parameter the bytes work out to, which is what catches a four-bit figure that was read
  // off an eight-bit file or a label that was changed and left the size behind.
  const ws = m.weights_source;
  if (ws) {
    for (const k of ['file', 'url'] as const) {
      if (!ws[k]?.trim()) errors.push(`${m.id}: weights_source.${k} says nothing, and a figure with no file behind it cannot be re-checked`);
    }
    if (!/\.gguf$/i.test(ws.file ?? '')) errors.push(`${m.id}: weights_source.file should be the file the figure was read off, not "${ws.file}"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ws.checked ?? '')) errors.push(`${m.id}: weights_source.checked must be YYYY-MM-DD`);
    if (!Number.isInteger(ws.bytes) || ws.bytes <= 0) errors.push(`${m.id}: weights_source.bytes must be a whole number of bytes`);
    // A sharded download is pinned by its first file and its own total, and the count says
    // so on the page. llama.cpp writes the count into every shard's name, so the name is
    // what holds it: a row cannot claim four shards and cite the first of six, and a row
    // that names a shard without a count would print one file's name against the whole
    // set's bytes, which is the sentence this field exists to make checkable.
    const named = ws.file?.match(/-(\d{5})-of-(\d{5})\.gguf$/i) ?? null;
    if (ws.shards != null) {
      if (!Number.isInteger(ws.shards) || ws.shards < 2) errors.push(`${m.id}: weights_source.shards must be a whole number of files, two or more, not ${ws.shards}`);
      else if (!named) errors.push(`${m.id}: weights_source.shards says ${ws.shards} files and "${ws.file}" is not the first of a shard set`);
      else if (Number(named[1]) !== 1 || Number(named[2]) !== ws.shards) {
        errors.push(`${m.id}: weights_source.shards says ${ws.shards} and "${ws.file}" is ${Number(named[1])} of ${Number(named[2])}`);
      }
    } else if (named) {
      errors.push(`${m.id}: weights_source.file "${ws.file}" is one shard of ${Number(named[2])} and the row gives no shards count, so its bytes would read as that file's`);
    }
    const repo = ws.url?.match(/^https:\/\/huggingface\.co\/([^/]+\/[^/]+)/)?.[1] ?? null;
    if (!repo) errors.push(`${m.id}: weights_source.url "${ws.url}" is not a Hugging Face repository`);
    else if (!(m.sources ?? []).some((u) => u.startsWith(`https://huggingface.co/${repo}`))) {
      errors.push(`${m.id}: weights_source.url cites ${repo}, which is not in this row's sources`);
    }
    // The GB on every page is the byte count rounded, the same rule the projector and the
    // lazy-weights figures already keep. On a row that leaves part of the download on disk
    // the memory figure is the difference between those two, which lazy_weights holds, so
    // the bytes here are the file's and the subtraction is checked above.
    const rounded = Math.round((ws.bytes ?? 0) / 1e7) / 100;
    const held = m.lazy_weights ? rounded - (m.lazy_weights.gb ?? 0) : rounded;
    if (m.weights_gb != null && Math.abs(held - m.weights_gb) > 0.005) {
      errors.push(`${m.id}: weights_gb ${m.weights_gb} is not ${ws.bytes} bytes rounded (${held.toFixed(2)})`);
    }
    // Bits a parameter, against what the label says the file is. The bands are wide on
    // purpose: a four-bit GGUF runs 4.3 to 5.5 bits a parameter here depending on how much
    // of it is embeddings and attention at a higher precision, and bartowski's real Q4_K_M
    // of Nemotron 3.5 Lightning reaches 6.45. What they catch is a file read off the wrong
    // rung of a ladder, which is a whole bit a parameter away in either direction.
    const bands: { label: RegExp; low: number; high: number }[] = [
      { label: /(^|[^0-9a-z])(q8|iq8)/i, low: 7.4, high: 9.6 },
      { label: /(^|[^0-9a-z])(q6|iq6)/i, low: 5.6, high: 7.4 },
      { label: /(^|[^0-9a-z])(q5|iq5)/i, low: 4.8, high: 6.4 },
      { label: /(^|[^0-9a-z])(q4|iq4|int4|nvfp4|mxfp4)/i, low: 3.4, high: 7.0 },
      { label: /(^|[^0-9a-z])(q3|iq3)/i, low: 2.6, high: 4.4 },
      { label: /(^|[^0-9a-z])(q2|iq2)/i, low: 1.7, high: 3.4 },
    ];
    // On a row whose runtime leaves part of the download on disk, the parameters `params_b`
    // counts are the ones in the rest of it: Qwen3.8 Flash Next's 125.74B is what its shards
    // hold outside the n-gram table, whose own 51B sit in the 28.80 GB llama.cpp reads from
    // disk. So the bits are worked out on the bytes those parameters are stored in.
    const band = bands.find((b) => b.label.test(m.quantisation ?? ''));
    if (band && m.params_b) {
      const stored = ws.bytes - (m.lazy_weights?.bytes ?? 0);
      const bits = (stored * 8) / (m.params_b * 1e9);
      if (bits < band.low || bits > band.high) {
        errors.push(`${m.id}: ${stored} bytes over ${m.params_b}B parameters is ${bits.toFixed(2)} bits each, which is not a ${m.quantisation} file`);
      }
    }
  }
  // A row whose runtime leaves part of the file on disk states both figures, and the three
  // hold each other: the download less what is left on disk is the memory figure the pages
  // add a cache to. Each gigabyte figure is its own byte count rounded, so a corrected file
  // size cannot leave an old GB behind, and the claim carries the URL that states it.
  const lazy = m.lazy_weights;
  if (lazy) {
    for (const k of ['what', 'tensor', 'source_url'] as const) {
      if (!lazy[k]?.trim()) errors.push(`${m.id}: lazy_weights.${k} says nothing, and a figure smaller than the download has to say why`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lazy.checked ?? '')) errors.push(`${m.id}: lazy_weights.checked must be YYYY-MM-DD`);
    for (const k of ['gb', 'download_gb'] as const) {
      if (typeof lazy[k] !== 'number' || lazy[k] <= 0) errors.push(`${m.id}: lazy_weights.${k} must be a positive number`);
    }
    for (const [gb, bytes] of [['gb', 'bytes'], ['download_gb', 'download_bytes']] as const) {
      const rounded = Math.round((lazy[bytes] ?? 0) / 1e7) / 100;
      if (Math.abs(rounded - (lazy[gb] ?? 0)) > 0.005) {
        errors.push(`${m.id}: lazy_weights.${gb} ${lazy[gb]} is not ${lazy[bytes]} bytes rounded (${rounded})`);
      }
    }
    if (lazy.download_bytes != null && lazy.bytes != null && lazy.download_bytes <= lazy.bytes) {
      errors.push(`${m.id}: lazy_weights leaves ${lazy.bytes} bytes on disk out of a download of ${lazy.download_bytes}, which is not a part of it`);
    }
    // The arithmetic a reader does on the page: the download less the part read from disk is
    // what the machine holds. Held to a tenth, since the download includes the file headers.
    if (m.weights_gb != null && lazy.download_gb != null && lazy.gb != null) {
      const held = lazy.download_gb - lazy.gb;
      if (Math.abs(held - m.weights_gb) > 0.1) {
        errors.push(`${m.id}: a ${lazy.download_gb} GB download less the ${lazy.gb} GB read from disk is ${held.toFixed(2)} GB, and the row holds ${m.weights_gb}`);
      }
    }
    // The claim that a runtime leaves a tensor on disk is the one thing a reader cannot
    // check off the file itself, so the URL behind it is a source this row already cites
    // and the Sources line on the page lands on it.
    const repo = lazy.source_url?.match(/^https:\/\/huggingface\.co\/([^/]+\/[^/]+)/)?.[1] ?? null;
    if (!(m.sources ?? []).some((u) => (repo ? u.includes(repo) : u === lazy.source_url))) {
      errors.push(`${m.id}: lazy_weights.source_url is ${lazy.source_url}, which is not in this row's sources`);
    }
  }
  // A row whose file no installable llama.cpp opens says so, and the claim is held to a
  // shape rather than to a figure, because the one thing that could contradict it is
  // llama.cpp's own table on the day it is read. What is holdable: the architecture the
  // file declares, something named that does load it, llama.cpp's table to read the name
  // against, the date it was read, and a source this row already cites.
  const patched = m.needs_patched_runtime;
  if (patched) {
    for (const k of ['architecture', 'refusal', 'refuses_at', 'loads_in', 'loads_in_url', 'master_url', 'source_url'] as const) {
      if (!patched[k]?.trim()) {
        errors.push(`${m.id}: needs_patched_runtime.${k} says nothing, and a file a stock build refuses has to say what opens it`);
      }
    }
    if (/\s/.test(patched.architecture ?? '')) {
      errors.push(`${m.id}: needs_patched_runtime.architecture is "${patched.architecture}", which is not the one word a GGUF header declares`);
    }
    // The page reads "declares itself a qwen35 build, and <refusal>, as llama.cpp's own
    // source has it", so the clause has to fit there: lower case, no closing stop, and no
    // markup, since the lede under the machine table prints the same words as plain text.
    const refusal = patched.refusal ?? '';
    if (refusal && /^[A-Z]/.test(refusal)) {
      errors.push(`${m.id}: needs_patched_runtime.refusal starts upper case, and the page reads it as a clause after "and"`);
    }
    if (/[.!?]$/.test(refusal)) {
      errors.push(`${m.id}: needs_patched_runtime.refusal ends on a stop, and the page carries the sentence on past it`);
    }
    if (/[<>&]/.test(refusal)) {
      errors.push(`${m.id}: needs_patched_runtime.refusal holds markup, and the lede under the machine table prints it as plain text`);
    }
    // The quoted line is the point of the sentence: a reader matches it against what their
    // own build printed, so it is llama.cpp's wording and not a paraphrase of it.
    if ((patched.refuses_at ?? '').length > 120) {
      errors.push(`${m.id}: needs_patched_runtime.refuses_at is ${patched.refuses_at?.length} characters, which is prose and not a line llama.cpp prints`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(patched.checked ?? '')) errors.push(`${m.id}: needs_patched_runtime.checked must be YYYY-MM-DD`);
    for (const k of ['loads_in_url', 'master_url', 'source_url'] as const) {
      if (patched[k] && !/^https:\/\//.test(patched[k])) {
        errors.push(`${m.id}: needs_patched_runtime.${k} is ${patched[k]}, which is not a link`);
      }
    }
    const repo = patched.source_url?.match(/^https:\/\/huggingface\.co\/([^/]+\/[^/]+)/)?.[1] ?? null;
    if (!(m.sources ?? []).some((u) => (repo ? u.includes(repo) : u === patched.source_url))) {
      errors.push(`${m.id}: needs_patched_runtime.source_url is ${patched.source_url}, which is not in this row's sources`);
    }
    for (const k of ['loads_in_url', 'master_url'] as const) {
      if ((m.sources ?? []).every((u) => u !== patched[k])) {
        errors.push(`${m.id}: needs_patched_runtime.${k} is ${patched[k]}, and the page links it without citing it in Sources`);
      }
    }
  }
  // A projector size written into prose is a figure nothing reads back: Muse Glimmer's
  // note said "~1.4 GB" against the 3.85 GB file bartowski publishes, and stood because
  // no check could see it. The vision field states the size now, so the notes do not.
  for (const [where, text] of [['architecture.note', m.architecture?.note], ['capability_note', m.capability_note]] as const) {
    if (!text) continue;
    const said = text.match(/(?:vision |multimodal |mm)?(?:projector|vision encoder)[^.]*?(~?\d+(?:\.\d+)?)\s?GB/i);
    if (said) errors.push(`${m.id}: ${where} states a projector of ${said[1]} GB, which belongs in vision.projector_gb where it is held against the file`);
  }
  if (m.active_params_b != null && m.active_params_b > m.params_b) errors.push(`${m.id}: active params exceed total`);
  if (m.max_context_tokens == null) warnings.push(`${m.id}: max_context_tokens is null (TODO)`);
  // The ceiling and the words beside it are read as one line on the model page, and
  // nothing held the two together: a note could state a figure the ceiling contradicts,
  // or go missing altogether, and the page would print either without complaint.
  const ceiling = ceilingNoteFault(m);
  if (ceiling) errors.push(`${m.id}: ${ceiling}`);
  // Each architecture.note is printed whole in the KV cache row of its model page, so the
  // arithmetic a reader checks these figures against is prose. Sixteen notes state what a
  // token costs, eight what a window costs and three what the weights come to, and not one
  // of them was read back: a note could outlive a correction to the architecture it
  // describes. Caught by mutation 2026-11-13 and again 2026-11-21. See noteFigureFault().
  const figures = noteFigureFault(m);
  if (figures) errors.push(`${m.id}: ${figures}`);
  // The licence is printed in the specifics and in every head-to-head table the row
  // appears in, and six rows pointed at a repository instead of naming the terms.
  // See licenceDeferralFault().
  const licence = licenceDeferralFault(m);
  if (licence) errors.push(`${m.id}: ${licence}`);
  const fe = m.frontier_equivalent;
  if (!fe) warnings.push(`${m.id}: no frontier_equivalent`);
  else if (fe.score != null) {
    const expected = defaults.frontier_tiers.filter((t) => fe.score! >= t.min_score).at(-1)?.tier ?? 0;
    if (fe.tier !== expected) errors.push(`${m.id}: frontier tier ${fe.tier} disagrees with score ${fe.score} (expected ${expected})`);
    if (!fe.url && !fe.basis) errors.push(`${m.id}: frontier score needs a basis or url`);
    // A ranking is only a ranking if every score on it is on one scale. The
    // version each row carries was a label nothing read, so a score off a newer
    // index could sit in the ladder beside the old ones and sort against them.
    if (basisVersion && fe.index_version !== basisVersion) {
      errors.push(`${m.id}: score is on index ${fe.index_version ?? 'nothing stated'} and the ranking is on ${basisVersion}, which cannot be sorted together`);
    }
    if (!fe.checked) errors.push(`${m.id}: frontier score needs the date it was read`);
  } else if (fe.tier != null) errors.push(`${m.id}: frontier tier without a score`);
}

for (const t of throughput) {
  if (!ids.has(t.hardware_id)) errors.push(`throughput: unknown hardware ${t.hardware_id}`);
  if (!modelIds.has(t.model_id)) errors.push(`throughput: unknown model ${t.model_id}`);
  if (!['measured', 'estimated'].includes(t.measurement)) errors.push(`throughput ${t.model_id}/${t.hardware_id}: bad measurement`);
  if (!t.source) errors.push(`throughput ${t.model_id}/${t.hardware_id}: source required`);
  if (t.tokens_per_sec != null && (typeof t.tokens_per_sec !== 'number' || t.tokens_per_sec <= 0)) errors.push(`throughput ${t.model_id}/${t.hardware_id}: bad tokens_per_sec`);
  const hw = hardware.find((h) => h.id === t.hardware_id);
  const m = models.find((x) => x.id === t.model_id);
  if (hw?.memory_bandwidth_gbs && m?.weights_gb && t.tokens_per_sec) {
    const active = (m.active_params_b ?? m.params_b) / m.params_b;
    const ceiling = hw.memory_bandwidth_gbs / (m.weights_gb * active);
    if (t.tokens_per_sec > ceiling * 1.05) errors.push(`throughput ${t.model_id}/${t.hardware_id}: ${t.tokens_per_sec} tok/s exceeds the bandwidth ceiling (${ceiling.toFixed(1)})`);
  }
}
const pairs = new Set<string>();
for (const t of throughput) {
  const k = `${t.model_id}|${t.hardware_id}`;
  if (pairs.has(k)) errors.push(`throughput: duplicate pair ${k}`);
  pairs.add(k);
}

if (!/^\d{4}-\d{2}-\d{2}$/.test(defaults.data_last_checked)) errors.push('defaults.data_last_checked must be YYYY-MM-DD');

// The basis names its version in prose and states it as a field. Both are printed,
// so they have to be the same string, and the field is what every row is held against.
if (basis) {
  if (!basisVersion) errors.push('defaults.frontier_basis.version is required; it is the scale every score is held to');
  else if (basis.name && !basis.name.trim().endsWith(basisVersion)) {
    errors.push(`defaults.frontier_basis: name "${basis.name}" does not end in its own version ${basisVersion}`);
  }
  const sup = basis.superseded_by;
  if (sup) {
    for (const k of ['name', 'url', 'checked'] as const) if (!sup[k]) errors.push(`defaults.frontier_basis.superseded_by.${k} is required`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sup.checked ?? '')) errors.push('defaults.frontier_basis.superseded_by.checked must be YYYY-MM-DD');
    if (sup.name === basis.name) errors.push('defaults.frontier_basis.superseded_by names the same index the scores are on');
    // the count is a figure on the page, so it has to be a count of these rows
    if (!Number.isInteger(sup.scored_here) || sup.scored_here < 0 || sup.scored_here > scoredRows) {
      errors.push(`defaults.frontier_basis.superseded_by.scored_here must be a whole number of the ${scoredRows} scored rows, not ${sup.scored_here}`);
    }
    if (sup.scored_here === scoredRows) errors.push('defaults.frontier_basis.superseded_by scores every row here, so the ranking should move to it rather than note it');
  }
}
for (const k of ['efficiency_dense', 'efficiency_moe'] as const) if (!(defaults.estimate[k] > 0 && defaults.estimate[k] <= 1)) errors.push(`defaults.estimate.${k} must be in (0, 1]`);

for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
const visionRows = models.filter((m) => m.vision).length;
console.log(`${hardware.length} hardware, ${models.length} models (${visionRows} read images), ${throughput.length} throughput rows; ${warnings.length} warnings, ${errors.length} errors`);
if (errors.length) process.exit(1);
