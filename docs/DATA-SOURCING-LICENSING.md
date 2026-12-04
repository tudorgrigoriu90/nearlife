# Nearby — Data Sourcing & Licensing (GO / NO-GO)

> **Purpose:** determine, before building the data plane, whether we can *legally and
> commercially* use each data source. A wrong assumption here invalidates the product.
> **Status:** Draft analysis — **every "commercial OK?" verdict below must be confirmed in
> writing** (email/agreement) before shipping a paid app on that source.

---

## Why this is gating
The app is **commercial** (paid unlock; no ads). Most biodiversity data is published by
conservation institutions under licenses written for *research and non-commercial* use.
"It has a public API" ≠ "we may build a paid product on it." This doc separates the two.

---

## Source-by-source

### 1. GBIF (Global Biodiversity Information Facility) — occurrence & seasonality
- **What we use:** occurrence records → per-cell/per-month presence probability.
- **License:** individual datasets are CC0 / CC-BY / CC-BY-NC (mixed). The aggregate API is
  open, but **CC-BY-NC datasets cannot be used commercially.**
- **Obligation:** attribution + dataset citation (DOI for downloads).
- **Action:** **filter to CC0 + CC-BY datasets only** in the pipeline; exclude NC. Preserve
  and display attribution. Verdict: **likely OK if filtered** — confirm the filter is enforced.

### 2. eBird (Cornell Lab) — bird occurrence/seasonality
- **What we use:** bird presence + seasonal timing.
- **License:** eBird API Terms restrict use; **commercial use generally requires explicit
  permission / a data-access agreement.** Redistribution is limited.
- **Obligation:** application + approval; attribution to Cornell Lab.
- **Action:** **treat as NO-GO until a written agreement exists.** *Fallback:* GBIF already
  contains large volumes of bird occurrence data (incl. from eBird via licensed datasets) —
  **the MVP can run on GBIF alone** and avoid the eBird dependency entirely for launch. This
  removes the single biggest licensing risk. Verdict: **defer eBird; build on GBIF.**

### 3. IUCN Red List — per-species threats (the "protect" content)
- **What we use:** threat categories per species (pollution, disturbance, invasives, etc.) to
  generate honest, specific protect-actions.
- **License:** Red List API terms restrict commercial use; **commercial use requires
  permission.** Attribution required.
- **Action:** the Helped tier is now **basic species-level advice** (universally safe
  actions + a "follow local law" line — GDD §5), which does **not** require the IUCN API;
  hand-written threat framing from permissively-licensed material covers it. The API becomes
  **optional enrichment** — apply for permission only if/when richer threat data is wanted.
  Verdict: **not needed for launch; non-API content is the default.**

### 4. OpenStreetMap (via Overpass API) — habitat features for catch spots
- **What we use:** land/water/vegetation features → habitat classification → catch spots.
- **License:** **ODbL** — commercial use allowed, but **attribution required** and
  **share-alike** applies to derived *databases*.
- **Obligation:** display "© OpenStreetMap contributors"; if we publish a derived DB, it must
  be ODbL. Using it to *drive app behavior* is fine.
- **Action:** include attribution; keep derived habitat DB internal (or ODbL if published).
- **Decision (Director, 2026-10-30, T-008):**
  - The map screen and every surface showing OSM-derived spots carry **"© OpenStreetMap
    contributors"**, linked to openstreetmap.org/copyright.
  - The derived habitat / catch-spot database stays **internal**: it is never offered for download,
    export or bulk API access.
  - The app shows individual spots near the user (a Produced Work). Under ODbL a Produced Work
    needs the attribution notice, not ODbL licensing.
  - The legal review (T-009) confirms this reading before public launch.
  - Base map tiles come from **OpenFreeMap** (free, no account, OSM data; same attribution),
    keeping invariant #7 at $0.
  Verdict: **OK with attribution.**

### 5. Species photos — the hero image on every card
- **What we use:** one representative photo per species (language-independent — one set serves
  all locales; see [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)).
- **Primary source: Wikimedia Commons.** Excellent coverage of common European species under
  **CC0 / CC-BY / CC-BY-SA**. Commercial use is allowed **with attribution**.
  - **Exclude CC-BY-NC and ND** (same discipline as the occurrence filter).
  - **Share-alike (CC-BY-SA)** only obliges share-alike if we *modify the image*. Displaying it
    **unmodified** in the app with attribution is fine — do not crop/edit CC-BY-SA photos, or
    treat the edit as CC-BY-SA.
- **Second source: iNaturalist (T-220, built 2026-10-30).** Used only for species Wikipedia
  had no usable photo for (~30% of the catalogue, mostly insects).
  - Each photo carries its photographer's own licence. iNaturalist's default is CC-BY-NC, so
    many photos are excluded.
  - Exactly `cc0`, `cc-by` and `cc-by-sa` ship, as an allow-list in `media/licenses.inat_license`.
  - CC-BY-SA is accepted on the same terms as Commons: we re-host iNaturalist's own 500 px
    rendition, unmodified. (This widens the earlier "CC0/CC-BY only" note, for the reason
    given in the share-alike bullet above.)
  - Source page: the photo's iNaturalist page, which shows author and licence. The app credits
    "via iNaturalist".
  - Pacing: about 1 request per second, with a descriptive User-Agent.
- GBIF media remains a possible third source (filter to CC0/CC-BY, exclude NC).
- **Obligation:** store and display **author + license + source URL** per photo.
- **Storage:** Supabase Storage; a `species_media` table holds the refs (TSD §3).
- **Action:** source from Wikimedia Commons, record attribution, keep images unmodified.
  Verdict: **OK with per-photo attribution; NC/ND excluded.**

### 5b. Bird sounds (T-245, built 2026-11-05)
- **Source: iNaturalist** research-grade observations with a sound. The same allow-list as for
  photos applies: exactly `cc0`, `cc-by` and `cc-by-sa`; NC/ND/unlicensed never ship. The API's
  `sound_license` filter is asked for and the allow-list is checked again in `media/inat_sounds.py`.
- **Coverage (2026-11-05):** 412 of the 515 catalogue birds (hybrids excluded) have at least one
  safe recording, 280 have ten or more. Every common Swedish bird is covered. The ~100 without are
  mostly vagrants, plus a few whose recordings are all NC (rough-legged buzzard, ruff, black stork).
  Those cards show no Listen button.
- **Rejected: xeno-canto.** It has the best coverage, but nearly all recordings are CC BY-NC-SA,
  and API v3 needs a key. Wikimedia Commons sound files were too thin to be worth a second source.
- **We shorten the recording** (first 20 s, mono, fade-out, AAC) so the app never streams a 20 MB
  wav. That is an adaptation:
  - CC-BY allows it if the change is indicated, so the app credits "shortened".
  - For CC-BY-SA, our clip stays under CC-BY-SA, and the app shows it with that licence.
  - CC0 has no conditions.
- **Obligation:** store and display recordist + licence + source (the iNaturalist observation)
  per clip, in `species_sounds`. Clips are stored in Storage at `species-media/sounds/` (~110 KB
  each, ~50 MB in all: free tier).

### 6. County outlines — on-device hometown lookup (T-090)
- **Source:** Natural Earth admin-1, v5.1.2 — **public domain**, no attribution required.
- **Not GADM.** The region *ids* are GADM's (GBIF slices occurrences by them), but GADM's licence
  forbids commercial use, so its *geometry* is never shipped. Natural Earth outlines are joined to
  the GADM ids by county name (`pipeline/geo/county_shapes.py`); the build fails unless all 21
  join one-to-one.
- Verdict: **OK.**

### 7. Wikipedia text — the species fact (T-135, credited since T-276)
- **Source:** the intro of each species' article, one to two sentences, from that language's own
  Wikipedia edition (T-179); missing languages are machine-translated from the English (else
  Swedish) fact with Argos Translate (T-235). Species filed under a synonym take the synonym's
  article (T-260).
- **Licence:** CC BY-SA 4.0. Reuse requires (1) credit — a link to the article satisfies
  Wikipedia's terms of use; (2) the licence name and a link to it; (3) an indication of changes;
  and an adaptation (a translation) is itself offered under CC BY-SA 4.0.
- **How the app meets it:** `species_content.fact_source_url` holds the article and
  `fact_origin` says whether the text is the article's own (`wikipedia`) or a machine
  translation (`wikipedia-translated`). Every writer fills them (content load, `backfill_facts`,
  `resolve_synonyms`, `translate_facts`); `backfill_fact_sources.py` filled the rows written
  before. Under every fact the card shows "Text: Wikipedia · CC BY-SA 4.0" or "Machine-translated
  from Wikipedia · CC BY-SA 4.0", linking to the article. Settings → Data attribution lists
  Wikipedia. The curated species' facts are the project's own text and carry no Wikipedia credit.
- **Checks:** `verify.py` fails if a catalogue fact has no source; `FactCredit.test.tsx`.
- Verdict: **OK, credited.**

### 8. Wikidata — names and threat status (T-258, T-263)
- **Licence:** CC0. No attribution required; listed in Settings anyway.

### 9. The Swedish Red List — threat status in Sweden (T-332 · review I-35, decided 2026-11-19)
- **Source:** "The Swedish Red List 2025", SLU Artdatabanken, published on GBIF as a checklist
  dataset (`87e639cc-30a9-4007-bd2c-b0cab60326b9`, doi:10.15468/zbbyqv, published 24 March 2026).
- **Licence:** CC0 1.0 (the dataset's own licence on GBIF). Commercial use allowed, no
  attribution required. **Decision: use.** Credited anyway, on the card line ("Swedish Red List
  (SLU Artdatabanken)") and in Settings.
- **Use:** `species.redlist_se` = NT, VU, EN, CR or RE, joined on the GBIF backbone key
  (`nubKey` → `gbif:<key>`); species-rank records only, so a genus or aggregate never paints its
  members. Data deficient and "not on the list" stay null: the list holds only red-listed taxa, so
  absence is not "least concern", and the card says nothing. Refreshed by `species-names.yml`.

### 10. The EU invasive species list — invasive mark (T-336 · review F-01, decided 2026-11-19)
- **Source:** "List of Invasive Alien Species of Union concern", Research Institute for Nature and
  Forest (INBO), on GBIF (`79d65658-526c-4c78-9d24-1870d67f8439`, doi:10.15468/97aucj, updated
  2025-09-30): the species of Regulation (EU) 1143/2014 and its implementing lists to the 2025
  update. SLU Artdatabanken's Swedish copy (`7aaca3df…`) stops before the 2022 update, so it is not
  used. The Union list applies in Sweden as in every member state.
- **Licence:** CC0 1.0. **Decision: use.** The card names the regulation.
- **Use:** `species.legal_status = 'invasive'` by backbone key (species rank only); the card shows
  "Invasive in Sweden: do not plant, spread or release it", a link to the national reporting page
  (invasivaarter.nu, confirmed by the Director in T-339), and give advice about not spreading it.
- **Not yet:** Sweden's national list of invasive species of national concern, set in agency
  regulations since the ordinance's annex was repealed (SFS 2025:840). Protected species (the
  Species Protection Ordinance, SFS 2007:845) are §11.

### 11. The Species Protection Ordinance — protected mark (T-337 · review F-01, decided 2026-11-21)
- **Source:** Artskyddsförordningen (SFS 2007:845), the consolidated text as amended (to SFS
  2026:1504 at first load), from riksdagen's open data (`data.riksdagen.se/dokument/sfs-2007-845.text`,
  source Regeringskansliet / Lagrummet).
- **Licence:** Swedish legislation is not under copyright (upphovsrättslagen 9 §). **Decision:
  use.** The card names the ordinance.
- **Use:** `species.protection` by backbone key: `bird` for every wild bird (4 §); `annex` for annex
  1 animals marked N or n (4 a §) and plants marked N (7 §); annex 2's `strict`, `reinforced`,
  `basic` and `limited` (5 a, 6, 8, 9 §§), with `protection_regions` where an entry is limited to
  counties (ramsons: Kalmar and Stockholm). Family entries (club mosses, orchids) cover the family's
  species with records in Sweden. Subspecies and non-Swedish populations are skipped; the strongest
  listing wins; invasive species keep their invasive mark. The card line says what the level forbids,
  per organism, and that hunting or fishing has its own rules for birds, mammals and fish (6 b §).
- **Sign-off:** the Director waived a human review of the wording (2026-11-21): "no harm in extra
  protection". The wording stays inside what each section forbids.

---

## Decision matrix

| Source | Commercial? | MVP decision |
|--------|-------------|--------------|
| GBIF (CC0/CC-BY only) | Yes, if NC filtered | **Use — primary occurrence source** |
| eBird | Only with agreement | **Defer — GBIF covers birds for MVP** |
| IUCN Red List | Only with permission | **Not needed for launch — basic Helped advice is hand-written; API = optional enrichment later** |
| OSM / Overpass | Yes (ODbL, attribution) | **Use — catch-spot habitat** |
| Wikimedia Commons photos (CC0/CC-BY/CC-BY-SA) | Yes, with attribution | **Use — primary species photos; exclude NC/ND, keep unmodified** |
| Natural Earth admin-1 (public domain) | Yes | **Use — bundled county outlines for the hometown lookup** |
| GADM geometry | No (non-commercial licence) | **Ids only — geometry never shipped** |
| Swedish Red List 2025, SLU Artdatabanken (CC0, via GBIF) | Yes | **Use — threat status in Sweden on the card (T-332)** |
| EU invasive species list, INBO (CC0, via GBIF) | Yes | **Use — invasive mark on the card (T-336)** |

**Net:** the MVP can launch on **GBIF (filtered) + OSM**, with hand-curated/region-reviewed
threat content — **no blocking dependency on eBird or the IUCN API.** That is the go path.

---

## Attribution surface (build these into the app now)
- "Photos: Wikimedia Commons — <author>, <license>" per species photo (link to source).
- "Biodiversity data: GBIF.org + contributing datasets (cite DOIs)."
- "Map data © OpenStreetMap contributors."
- "Text: Wikipedia · CC BY-SA 4.0" under every fact, linking to its article (T-276).
- IUCN attribution *if* the API is used.
- "Swedish Red List (SLU Artdatabanken)" on the card's Swedish threat line (T-332).
- Species Observation System credit in Settings (T-403). Artportalen, SLU Artdatabanken's dataset
  on GBIF (CC0), holds about 71% of the Swedish occurrence records (GBIF, 2026-12-04), followed by
  the Bird Ringing Centre in Sweden (NRM), the Swedish National Forest Inventory and eBird. CC0
  needs no credit, but SLU Artdatabanken asked (email to the Director, 2026-12-04) that apps using
  its open observation data state the source and that SLU is not involved. Settings carries their
  wording: the data source "Species Observation System / SLU Artdatabanken", the main datasets, and
  that Nearby has no formal collaboration with SLU and SLU does not support the app or its business
  model. Never present Nearby as endorsed by or made with SLU.

## Open actions
- [ ] Enforce CC0/CC-BY-only filter in GBIF pipeline; verify no NC data leaks in.
- [ ] Written confirmation on GBIF commercial use of filtered subset.
- [ ] IUCN Red List permission: deferred — only if richer threat data is wanted later (basic
      Helped advice is hand-written; see GDD §5).
- [ ] Decide eBird agreement application (post-MVP, only if birds need richer data).
- [ ] Legal review of ODbL derived-database obligations before any data export/publish.

---

## Nordic scope and per-country checklists (v1, T-167)

v1 covers Sweden, Norway, Denmark, Finland and Iceland. GBIF stays the occurrence source, but
"recorded in GBIF" is not "encounterable": raw output carries zoo animals, escapees, one-off
vagrants and misidentifications. Presenting those as *active in your region this season* would
break invariant #1 as surely as an invented fact would.

Each country's noise filter (T-136) is therefore checked against its own national authority:

| Country | Authority | Use |
|---|---|---|
| Sweden | Artdatabanken / Dyntaxa | native + established status, accepted names |
| Norway | Artsdatabanken | as above, incl. alien-species risk list |
| Denmark | Allearter.dk | national species register |
| Finland | FinBIF / laji.fi | national register, occurrence status |
| Iceland | Náttúrufræðistofnun Íslands | national register (small, distinct biota) |

Two consequences worth stating up front:

- **Region ids are fetched, never hardcoded.** GADM level-1 ids come from
  `/geocode/gadm/<ISO3>/subdivisions` at ingest time. A wrong id does not error — it slices
  occurrences by the wrong region and emits well-formed wrong data.
- **Licensing is unchanged and still binding.** Only CC0 / CC-BY occurrences are ingested
  (§1), and only CC0 / CC-BY / CC-BY-SA media (§5), across all five countries.

### Image tiers (T-168)

The app ships a **~40 KB, 400px thumbnail** per species, re-hosted on Supabase Storage. Full
resolution is **never re-hosted**: the card links to the Wikimedia Commons file page instead.

- **Storage.** ~6,800 kept Swedish species at full size would exhaust the 1 GB free tier before
  the other four countries are ingested. At 400px it is ~270 MB for Sweden.
- **Attribution.** The full-size destination is the Commons file page, which carries the author and
  licence — the page CC-BY / CC-BY-SA ask you to credit. The card also shows author + licence
  inline whenever a photo is displayed.
- **Politeness.** Thumbnails are requested via `iiurlwidth`, so Commons resizes server-side and we
  transfer ~40 KB instead of multi-megabyte originals across thousands of species.
