# Fashion 360° (Algowear Tex Private Limited) — Toffee AI Master Tracker

## Completed Milestones
- [x] Multi-tenant organization schema, RLS policies & `match_toffee_knowledge` RPC in Supabase
- [x] Query `51 - Phase 2.1 Test match_toffee_knowledge RPC` verified
- [x] Query `52 - Phase 2.2 Verify Tenant Vault Isolation` verified (`core_matches = 1`, `tenant_vault_matches = 0`)
- [x] Step 2.3 — Deterministic apparel math engine (`src/lib/toffee/calculators.ts`) compiled cleanly
- [x] Step 2.4 — 12-persona router (`src/lib/toffee/personas.ts`) compiled cleanly
- [x] Step 2.5 — Atomic credit metering RPC (`consume_toffee_credit`) created & disambiguated in Supabase (`55 - Phase 2.5c`)
- [x] Step 2.7 — Toffee ingestion pipeline (`src/app/api/toffee/ingest/route.ts`) & initial knowledge seed verified
- [x] Step 3.6 — `/api/toffee` live failover wired to `gemini-flash-latest` + `gemini-3-flash-preview` with deterministic math & persona context
- [x] Step 4.1 & 4.2 — Verified `consume_toffee_credit` enforcement & remaining credit telemetry on `/api/toffee` (`c4da08c8-e123-4019-b958-d74aa1722c8e`)
- [x] Step 4.3 — Verified cross-organization isolation & on-demand visual retrieval gating (`visual_retrieval_enabled`, 1-credit text vs 2-credit visual) on `0e8be883-12ee-4698-9f06-ce585f51b401`
- [x] Step 4.4 — Completed multi-persona UI & API smoke test (`buying_merchandising`, `d2c_growth`, `textile_mill`) on `http://localhost:3000`
- [x] 2026-12-15 — Updated `/api/toffee/tts` for 14-language voice synthesis with Edge TTS timeout protection, Google Translate TTS & Gemini fallbacks, and Meta MMS (`dzo`, `brx`, `mni`, `lus`, `kha`, `grt`, `trp`) routing; verified Hindi and Tamil audio playback on `http://localhost:3000`
- [x] 2026-12-15 — Verified `src/app/api/toffee/stt/route.ts` and `src/app/page.tsx` compile cleanly via `npx tsc --noEmit`

## Production Readiness Notes
- Set `TOFFEE_REQUIRE_ORG_ID=true` in `.env.local` / deployment environment variables before public multi-tenant launch so every `/api/toffee` call enforces an authenticated `org_id`.
- For Dzongkha (`facebook/mms-tts-dzo`) and other low-resource Meta MMS languages via Hugging Face router, set a valid `HF_TOKEN` in `.env.local` and restart `npm run dev`.
- Active tenant organizations verified: `Fashion 360` (`f4d08fb8-094d-4baa-9726-fdb20548ef5f`), `Algowear Brand Studio` (`0e8be883-12ee-4698-9f06-ce585f51b401`), `Algowear Tex Factory` (`c4da08c8-e123-4019-b958-d74aa1722c8e`).

## Master Execution Plan Status (Tasks 1.1 – 8.5)
### Phase 1: Multi-Tenant Foundation & Persona Database (Supabase)
- [~] Task 1.1 — Enable Vector Engine (`pgvector`) [IN PROGRESS]
- [~] Task 1.2 — Multi-Tenant Organization & Role Tables (`organizations`, `user_profiles`, `org_memberships`, 12 commercial buyer personas) [IN PROGRESS]
- [~] Task 1.3 — Shared Domain Knowledge Table (`toffee_core_knowledge`) [IN PROGRESS]
- [x] Task 1.4 — Private Tenant Knowledge & Visual Assets Tables (`toffee_tenant_vault`, `tenant_visual_assets`) & RLS isolation verified in Query `52`
- [x] Task 1.5 — Tenant-Safe Hybrid Search RPC (`match_toffee_knowledge`) verified in Query `51`

### Phase 2: The 12-Pillar Fiber-to-Consumer Knowledge Curriculum
- [~] Tasks 2.1 – 2.12 — 12-Pillar curriculum & initial seed in progress (SQL scripts `49`–`50` present; full 12-pillar verification pending) [IN PROGRESS]

### Phase 3: Automated Knowledge Ingestion Factory (n8n + Python on Localhost)
- [ ] Task 3.1 — YouTube & Video Transcript Harvester (n8n Workflow 1) [PENDING]
- [~] Task 3.2 — Low-RAM PDF, Manual & SOP Digester (`scripts/ingest-pdfs.mjs` / `/api/toffee/ingest`; 10-page `<300MB` batch verification pending) [IN PROGRESS]
- [ ] Task 3.3 — "Founder Brain Dump" Rule Pipeline (n8n Workflow 2) [PENDING]
- [~] Task 3.4 — On-Demand Trend & Brand Sync (TWINKLE Bridge; explicit visual-intent gating verified on `/api/toffee`, full 538/423 bridge check pending) [IN PROGRESS]

### Phase 4: Deterministic Apparel Math & Tool-Calling Engine
- [x] Task 4.1 — `/src/lib/toffee/calculators.ts` compiled cleanly; verify all 5 named functions (`calcCircularKnitGSMAndConsumption`, `calcGarmentSAMAndLineOutput`, `calcFOBToLandedRetailMargin`, `calcOTBAndSTRReplenishment`, `calcD2CUnitEconomics`)
- [x] Task 4.2 — Deterministic math wired into `/api/toffee` (`Step 3.6` & `Step 4.1–4.2` verified)

### Phase 5: Persona-Adaptive Reasoning, On-Demand Image Retrieval & VLM Pipeline
- [~] Task 5.1 — 12-Persona Router (`/src/lib/toffee/personas.ts`) compiled; full 12-role audit pending [IN PROGRESS]
- [~] Task 5.2 — Multi-Model Failover & Explicit Visual-Intent Gating on `/api/toffee` (failover & visual gating verified; full VLM routing check pending) [IN PROGRESS]
- [ ] Task 5.3 — Connect Fashion 360° Modules with Scoped Context (`TWINKLE`, `AlgoSketch`, `AlgoSwatch`, `AlgoSpec`, `AlgoLine`, `AlgoHub`) [PENDING]

### Phase 6: Dual LLM + VLM Training & Fine-Tuning Pipeline (Google Colab + Localhost)
- [ ] Task 6.1 — LLM & VLM Dataset Builder (JSONL + Image-Annotation Manifest) [PENDING]
- [ ] Task 6.2 — LLM QLoRA Fine-Tuning on Google Colab (Unsloth) [PENDING]
- [ ] Task 6.3 — VLM Fine-Tuning / LoRA Adaptation on Google Colab [PENDING]
- [ ] Task 6.4 — Package & Register Model Artifacts (`toffee-llm-v1`, `toffee-vlm-v1`) [PENDING]

### Phase 7: Commercial SaaS Packaging, UI & Go-To-Market Readiness
- [~] Task 7.1 — Persona Switcher, Visual Controls & 1-Click Workflows in UI [IN PROGRESS]
- [ ] Task 7.2 — Deliverable Exports (`XLSX`, `PDF`, `T&A Calendars`, `SOP Checklists` scoped by `org_id`) [PENDING]
- [x] Task 7.3 — Atomic Credit Metering RPC (`consume_toffee_credit`) & `/api/toffee` credit telemetry verified (`55 - Phase 2.5c` & `Step 4.1–4.2`)
- [ ] Task 7.4 — 12 Persona Demo Playbooks [PENDING]

### Phase 8: End-to-End Process Automation & Security Verification
- [ ] Task 8.1 — Automated Tech Pack-to-Costing-to-T&A Workflow [PENDING]
- [ ] Task 8.2 — Automated Production, QC & Marketplace Alert Loops [PENDING]
- [ ] Task 8.3 — Automated Nightly Ingestion, Embedding & Health Checks [PENDING]
- [ ] Task 8.4 — Automated LLM & VLM Evaluation + Regression Suite [PENDING]
- [ ] Task 8.5 — Multi-Tenant Isolation & Penetration Checklist Sign-Off [PENDING]
## Verified Completed Tasks (10-Task Set 1: 1.1 – 2.5)
- [x] Task 1.1 — Enable Vector Engine (pgvector 0.8.2 active in Supabase)
- [x] Task 1.2 — Multi-Tenant Organization & Role Tables (organizations, user_profiles, org_memberships with 12 persona roles)
- [x] Task 1.3 — Shared Domain Knowledge Table (toffee_core_knowledge verified)
- [x] Task 1.4 — Private Tenant Knowledge & Visual Assets Tables (toffee_tenant_vault, tenant_visual_assets with RLS enabled)
- [x] Task 1.5 — Tenant-Safe Hybrid Search RPC (match_toffee_knowledge verified)
- [x] Task 2.1 — Pillar 1: Fiber & Yarn Engineering (verified in toffee_core_knowledge)
- [x] Task 2.2 — Pillar 2: Knitting, Weaving & Fabric Construction (verified in toffee_core_knowledge)
- [x] Task 2.3 — Pillar 3: Wet Processing, Dyeing & Finishing (verified in toffee_core_knowledge)
- [x] Task 2.4 — Pillar 4: Print & Embroidery Embellishment (verified in toffee_core_knowledge)
- [x] Task 2.5 — Pillar 5: Apparel Design, Pattern & Tech Packs (verified in toffee_core_knowledge)

## Verified Completed Tasks (Batch 2: 2.6 – 2.9, plus Pillar 7 Dynamic T&A Fix)
- [x] Task 2.6 — Pillar 6: Garmenting & Industrial Engineering (verified in toffee_core_knowledge)
- [x] Task 2.7 — Pillar 7: Apparel Costing & Merchandising Economics (verified & updated to prompt user for T&A lead time)
- [x] Task 2.8 — Pillar 8: Supply Chain, Warehouse & Inventory Operations (verified in toffee_core_knowledge)
- [x] Task 2.9 — Pillar 9: Retail Merchandising, Assortment Planning & Omnichannel Operations (verified in toffee_core_knowledge)

## Phase 2 Completed — Pillars 10 to 12 Verified (2026-12-15)
- [x] Task 2.10 — Pillar 10: Brand Strategy, Pricing & Creative Marketing (verified under brand_strategy_pricing_and_creative_marketing in toffee_core_knowledge)
- [x] Task 2.11 — Pillar 11: Retail Store Operations & Visual Merchandising (verified under retail_store_operations_and_visual_merchandising in toffee_core_knowledge)
- [x] Task 2.12 — Pillar 12: Wholesale Distribution & Export Trade (verified under wholesale_distribution_and_export_trade in toffee_core_knowledge)
