export type Rating = 'green' | 'amber' | 'red' | 'unknown';

export const CAPABILITY_KEYS = [
  'summarisation',
  'translation',
  'everyday_coding',
  'complex_reasoning',
  'agentic',
] as const;
export type CapabilityKey = (typeof CAPABILITY_KEYS)[number];

export const CAPABILITY_LABELS: Record<CapabilityKey, { short: string; long: string }> = {
  summarisation: { short: 'Summarise', long: 'Summarising & extraction: condensing documents, pulling structured data out of text' },
  translation: { short: 'Translate', long: 'Translation between common language pairs' },
  everyday_coding: { short: 'Coding', long: 'Everyday coding: autocomplete, small functions, explaining code' },
  complex_reasoning: { short: 'Reasoning', long: 'Complex reasoning & maths: multi-step problems where being wrong is expensive' },
  agentic: { short: 'Agentic', long: 'Long-context agentic work: tool use, long chains, staying coherent over many steps' },
};

export interface Hardware {
  id: string;
  family: string;
  chip: string;
  chip_variant?: string | null;
  unified_memory_gb: number;
  memory_bandwidth_gbs: number | null;
  usable_memory_gb: number | null;
  price_usd: number | null;
  idle_watts: number | null;
  load_watts: number | null;
  /** published = manufacturer figure; third_party_measured = a review's meter; stand_in = a flagged proxy from a previous chip */
  load_watts_status?: 'published' | 'third_party_measured' | 'stand_in' | 'entered';
  load_watts_note?: string;
  /** overrides defaults.estimate.efficiency_moe for this machine */
  estimate_efficiency_moe?: number | null;
  /** overrides defaults.estimate.efficiency_dense for this machine (calibrated on its measured dense pairs) */
  estimate_efficiency_dense?: number | null;
  /** 'card_only' for a graphics card priced without the PC around it */
  price_scope?: 'system' | 'card_only';
  estimate_note?: string;
  generation?: 'current' | 'previous';
  status?: string;
  notes?: string;
  sources?: string[];
  TODO?: string | null;
}

export interface CloudEquivalent {
  name: string;
  input_price_per_mtok: number | null;
  output_price_per_mtok: number | null;
  source: string;
  source_url?: string | null;
  is_exact_match: boolean;
  checked?: string;
  note?: string;
  /** nobody rents this model; the price is borrowed from the closest hosted match */
  stand_in?: boolean;
  /**
   * Where the hosted match is a row here, its id, and the price has to stay equal to that
   * row's so a reprice carries. Where it is a model this site does not price locally — the
   * full-size original of a pruned or two-bit build, say — `stand_in_hosted` names it
   * instead and the price is read from its own listing. Exactly one of the two is set, so a
   * forgotten `stand_in_for` cannot quietly drop the price out of the check.
   */
  stand_in_for?: string;
  stand_in_hosted?: string;
  /**
   * Which kind of hosted model the price was borrowed from. `predecessor` is the
   * previous release of this same model, which is the nearest match of all where the
   * publisher rents it: the two rows then carry one price, so a head-to-head between
   * them does not turn a bookkeeping difference into a verdict.
   */
  stand_in_basis?: 'finetune' | 'nearest_score' | 'nearest_size' | 'base_model' | 'predecessor';
}

/** A set of layers that cache alike, in a model whose layers do not all cache the same. */
export interface KvLayerGroup {
  /** how many of the model's layers are in this group */
  layers: number;
  /**
   * bytes a token each layer in the group holds; null where no source states it. Zero is a
   * figure, not an absence: a group of layers that fills a fixed window and then overwrites
   * it grows by nothing a token however long the context runs.
   */
  bytes_per_token: number | null;
  bytes_per_token_TODO?: string;
}

export interface ModelArchitecture {
  n_layers: number | null;
  n_kv_heads: number | null;
  head_dim: number | null;
  /**
   * Multi-head latent attention (DeepSeek V4, GLM, some Mistral). The cache holds one
   * compressed latent per token per layer plus the RoPE part, not n_kv_heads × head_dim,
   * which is why these models take so much less memory at long context than their head
   * counts suggest. When set, this supersedes n_kv_heads × head_dim.
   */
  kv_lora_rank?: number | null;
  qk_rope_head_dim?: number | null;
  /**
   * Escape hatches for architectures a single head-count cannot express. Where a
   * research pass has read the real per-layer widths out of config.json and the
   * modelling code, it records the bytes directly and `note` carries the arithmetic.
   * `kv_bytes_per_token_total` wins outright; otherwise the full and sliding groups
   * can each carry their own width.
   */
  kv_bytes_per_token_total?: number | null;
  /**
   * The geometry `kv_bytes_per_token_total` was summed over: one group per set of
   * layers that cache alike. The counts account for every one of `n_layers`, which is
   * what holds the layer count on a row whose cache is a single whole-model figure,
   * and where a source states each group's width they multiply out to the total.
   */
  kv_layer_groups?: KvLayerGroup[] | null;
  bytes_per_token_full?: number | null;
  bytes_per_token_sliding?: number | null;
  /**
   * A looped model runs some of its layers more than once a token with the same
   * weights, and each pass keeps its own cache, so a token is held in more slots
   * than the model has layers: Inkling 2 Mini's middle 12 of 24 run three times,
   * which is 48 slots. The two counts below are held against that rather than
   * against n_layers. Both fields are set together, and null on every model that
   * runs each layer once.
   */
  loop_layers?: number | null;
  loop_passes?: number | null;
  /** layers whose KV cache grows with the full context; defaults to n_layers */
  full_attention_layers?: number | null;
  /** layers with a fixed attention window (Gemma 3, gpt-oss, Llama 4 chunked) */
  sliding_window_layers?: number | null;
  sliding_window?: number | null;
  /** bytes per cached K or V value; 2 = f16, the llama.cpp default */
  kv_bytes_per_value?: number;
  note?: string | null;
}

export interface FrontierEquivalent {
  /** index into defaults.frontier_tiers; null = not placed */
  tier: number | null;
  score?: number | null;
  score_note?: string | null;
  basis?: string | null;
  basis_TODO?: string;
  url?: string | null;
  checked?: string;
  index_version?: string;
  /** the index imputed this score rather than running the full suite */
  estimated?: boolean | null;
}

export interface ModelVision {
  /** the model takes images as well as text; weights_gb is the language model alone */
  reads_images: true;
  /**
   * The smallest vision projector the GGUF repository behind this row publishes, which is
   * what a llama.cpp run loads on top of the weights to feed the model pictures. Null where
   * no repository this row cites publishes one, with projector_TODO saying so.
   */
  projector_gb: number | null;
  projector_bytes: number | null;
  projector_file: string | null;
  projector_source_url: string | null;
  projector_TODO?: string;
  /** the repository whose own card states the model reads images */
  source_url: string;
  checked: string;
}

export interface ModelLazyWeights {
  /**
   * A tensor the runtime reads from disk as it runs instead of keeping it in memory, so
   * the download and the memory a machine needs are two different figures. `weights_gb`
   * is the memory one, because that is what every sum on this site is for; the download
   * is stated here and printed beside it, and the two differ by `gb`.
   *
   * llama.cpp does this under `--lazy-mode auto`, its default, for a per-layer embedding
   * table above 4 GiB: the rows are read on demand and the tensor is never resident.
   */
  what: string;
  tensor: string;
  gb: number;
  bytes: number;
  download_gb: number;
  download_bytes: number;
  /** the publisher's or the runtime's own statement that the tensor is not held in memory */
  source_url: string;
  checked: string;
}

export interface ModelWeightsSource {
  /**
   * The one file `weights_gb` is a rounding of, so the figure can be re-checked in a
   * single request instead of by re-reading every repository a row cites.
   *
   * A row states one rounded number for the weights, and until this field it said
   * nothing about where that number came from: the repository behind it was somewhere
   * in `sources` among the card, the config and the GGUF, and the byte count was
   * nowhere. `bytes` is the published download's own byte count, and on a row with
   * `lazy_weights` the memory figure is that less the part the runtime leaves on disk.
   * `url` is the repository that publishes `file`.
   */
  file: string;
  bytes: number;
  url: string;
  checked: string;
  /**
   * How many files the download is, where it is a shard set rather than one file.
   *
   * Every model here past about 50 GB is published in shards, and a shard set cannot
   * be pinned by naming one file: the first shard's own size is a fraction of the
   * download, and the figure a page prints is the whole set. So `file` is the first
   * shard, `-00001-of-0000N.gguf` by llama.cpp's own convention, `bytes` is the set's
   * total, and this is N. `validate-data.ts` reads N back out of the name, so a count
   * and a file name cannot disagree, and the page says the set is a set. Absent on a
   * row whose download is a single file, where `file` may not be a shard name.
   */
  shards?: number | null;
}

export interface ModelNeedsPatchedRuntime {
  /**
   * The file this row prices loads in no llama.cpp build a reader can install.
   *
   * Every GGUF names its own architecture, and llama.cpp loads a file only where that
   * name is in its own table; a publisher who converts weights with a branch of their
   * own ships a file whose name master has never heard of, and a stock build stops at
   * `unknown model architecture` before it reads a tensor. An unknown name is not the
   * only way a released build refuses a file, though: Loyal 6GB declares an architecture
   * master does carry and a Hadamard sign mode its loader does not, so `refusal` says
   * what master will not take and `refuses_at` quotes the line it stops on, and the
   * page states both rather than one reason for every row. The memory figures are the
   * file's own and do not change with the build that reads it, so the row stays and the
   * page says what loads it. Absent on every row whose file a released build opens.
   */
  architecture: string;
  /**
   * What master will not take, as a clause that follows "and" in the page's own sentence:
   * lower case, no closing stop, plain text, no figures. "that name is not in llama.cpp's
   * own architecture table" for a name master has never carried.
   */
  refusal: string;
  /** the line a released build stops on, quoted from llama.cpp's own source */
  refuses_at: string;
  /** what does load the file, named the way a reader would go and find it */
  loads_in: string;
  loads_in_url: string;
  /** the file in llama.cpp's own source that refuses this one */
  master_url: string;
  /** where the conversion was read: usually the GGUF repository's own card */
  source_url: string;
  checked: string;
}

export interface Model {
  id: string;
  display_name: string;
  /** Qwen, Llama, Gemma… used by the list filter */
  family?: string;
  /** other names the same weights are published under (finetunes with identical memory profiles) */
  aliases?: string[];
  alias_note?: string;
  /** current = what people run today; legacy = superseded, kept because people still ask */
  generation?: 'current' | 'legacy';
  max_context_tokens?: number | null;
  max_context_note?: string | null;
  frontier_equivalent?: FrontierEquivalent;
  params_b: number;
  active_params_b?: number | null;
  quantisation: string;
  weights_gb: number | null;
  kv_cache_gb_per_8k: number | null;
  architecture?: ModelArchitecture;
  /** set on every row: an object where the model reads images, null where it is text only */
  vision?: ModelVision | null;
  /** the file weights_gb was read off, with its byte count, where a run has pinned it down */
  weights_source?: ModelWeightsSource | null;
  /** a part of the download the runtime leaves on disk, so weights_gb is less than the file */
  lazy_weights?: ModelLazyWeights | null;
  /** set where no installable llama.cpp build loads the file this row prices */
  needs_patched_runtime?: ModelNeedsPatchedRuntime | null;
  capabilities: Record<CapabilityKey, Rating>;
  capability_note: string;
  cloud_equivalent: CloudEquivalent;
  license: string;
  sources?: string[];
  TODO?: string | null;
}

export type Measurement = 'measured' | 'estimated';

export interface Throughput {
  model_id: string;
  hardware_id: string;
  tokens_per_sec: number | null;
  measurement: Measurement;
  source: string;
  source_url?: string | null;
  quant?: string;
  runtime?: string;
  notes?: string;
  /** context depth the figure was measured at; speed is scaled from here */
  measured_at_context?: number;
}

export interface UsageLabel {
  up_to: number;
  label: string;
}

export interface Defaults {
  data_last_checked: string;
  site_url: string;
  repo_url: string | null;
  default_hardware_id?: string | null;
  usage: {
    default_tokens_per_day: number;
    min_tokens_per_day: number;
    max_tokens_per_day: number;
    default_input_to_output_ratio: number;
    min_input_to_output_ratio: number;
    max_input_to_output_ratio: number;
    labels: UsageLabel[];
  };
  electricity: {
    default_price_per_kwh_usd: number;
    country: string;
    source: string;
    source_url?: string;
  };
  cloud: { default_tokens_per_sec: number; note: string };
  estimate: { efficiency_dense: number; efficiency_moe: number; note: string };
  context: { default_tokens: number; options: number[]; note?: string };
  /** key-value cache storage types, as runtimes offer them (llama.cpp --cache-type-k/-v) */
  kv_cache?: { default: string; types: { id: string; label: string; bytes_per_value: number }[]; note?: string; source_url?: string };
  context_decay?: { model: string; why: string; accuracy_note: string; calibration?: unknown[] };
  sorts: { id: string; label: string }[];
  default_sort?: string;
  capacity_note?: string;
  api_decline: {
    default_on: boolean;
    default_rate_per_year: number;
    options: number[];
    label: string;
    note: string;
    source: string;
    source_url?: string;
  };
  use_cases: { id: string; label: string; ratio: number; note?: string }[];
  frontier_tiers: { tier: number; min_score: number; label: string; anthropic: string | null; openai: string | null; plain: string }[];
  frontier_reference_note?: string;
  frontier_basis?: {
    name: string | null;
    url: string | null;
    checked: string | null;
    /** The index version the scores below are on. Every scored row records the same one. */
    version?: string;
    note?: string;
    estimated_note?: string;
    /**
     * The index the publisher has moved to, where it is not the one the scores
     * here are on. A reader who follows the link finds this one, so the pages
     * say so rather than leaving the two numbers to disagree in silence.
     */
    superseded_by?: { name: string; url: string; checked: string; scored_here: number; note?: string };
  };
  frontier_reference?: { name: string; short?: string; score: number; score_alt?: number; url?: string }[];
  frontier_scale_max?: number;
  nearly_fits_ratio: number;
  waterline_max_years: number;
  typical_task_output_tokens: number;
}

export interface Dataset {
  hardware: Hardware[];
  models: Model[];
  throughput: Throughput[];
  defaults: Defaults;
}
