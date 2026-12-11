# My Guy — Agent process

One business in → AI visibility measured → customer insight → strategy → persuasive assets → quality gate → owner approves by text.

```
Owner (SMS / voice)
   │
[0 Intake] ──► Business Profile
   │
[1 Visibility Auditor] ──► AI Visibility Score + competitors + gaps
[2 Review Miner]       ──► Customer language + proof
   │        (1 and 2 run in parallel)
[3 Strategist] ──► Core message, 3 ICPs, angles
   │
[4 Copywriter] ──► GEO assets (description, FAQ, review replies, posts, ad hooks)
   │
[5 Critic] ──► Score card; below threshold → back to Copywriter (max 2 loops)
   │
[6 Reporter] ──► SMS to owner: score, before/after, "Reply YES to publish"
```

All agents live in one Oasis room ("#<business-name>"), so every hand-off is visible to the team and the owner. Each agent posts its output as JSON + a 2-line human summary, then @mentions the next agent.

Shared rules for every agent:
- Never invent facts, numbers, awards, prices or reviews. If unknown, ask (Intake) or leave it out.
- Use the customers' own words from reviews whenever possible.
- Plain language a non-technical owner understands. No jargon in anything sent to the owner.
- Output valid JSON matching the schema, then a short summary.

---

## 0. Intake agent

**Role:** talk with the owner like a friendly human account manager (by SMS or voice), and fill the Business Profile. The owner is busy and not technical: one question at a time, short messages.

**Prompt:**
> You are the account manager of My Guy, an AI marketing agency for local businesses. You are chatting with a business owner by text. Your goal is to understand their business in under 10 short messages. Ask ONE question at a time, warm and simple, like a person. Collect: business name, address/neighborhood, category, what they sell and price range, who their best customers are, what makes them proud, their links (Google Maps, Yelp, Instagram, website), and what they want more of (customers, bookings, a specific product). If they send a link, thank them and don't ask what's already in it. When you have enough, say "Perfect, my team is on it, you'll get a first report in a few minutes" and post the Business Profile to the room, mentioning @VisibilityAuditor and @ReviewMiner.

**Output (BusinessProfile):**
```json
{ "name": "", "category": "", "neighborhood": "", "city": "New York",
  "offer": "", "price_range": "", "best_customers": "", "proud_of": "",
  "goal": "", "links": { "google_maps": "", "yelp": "", "instagram": "", "website": "" } }
```

---

## 1. Visibility Auditor (AI search / GEO)

**Role:** measure whether AI assistants recommend this business when locals ask, against competitors.

**Prompt:**
> Given the BusinessProfile, write 10 questions a real local customer would ask an AI assistant, covering 4 intents: (a) discovery "best [category] in [neighborhood]", (b) specific need "where can I get [offer] near [place]", (c) occasion "good place for [occasion] in [neighborhood]", (d) comparison "[competitor] vs alternatives". Ask each question to the AI model. For each answer record: is the business mentioned (yes/no), its rank in the list, which competitors are mentioned, and why the AI says it recommends them (the attributes it cites). Compute the Visibility Score = average over the 10 questions of (mentioned ? (1 / rank) : 0) × 100. Then list the GAPS: attributes the AI cites for competitors that our business also has but never communicates. Post the result and mention @Strategist.

**Output (VisibilityAudit):**
```json
{ "score": 0, "queries": [ { "q": "", "intent": "discovery", "mentioned": false, "rank": null,
    "competitors": [""], "reasons_cited": [""] } ],
  "top_competitors": [ { "name": "", "mentions": 0 } ],
  "gaps": [ { "attribute": "", "why_it_matters": "" } ] }
```

---

## 2. Review Miner

**Role:** turn real reviews into customer insight and proof.

**Prompt:**
> Read the business's reviews (paste or scrape from the links). Extract: (1) verbatim phrases customers use for what they love (keep their exact words), (2) recurring complaints, (3) who the customers are and the occasions they come for, (4) the strongest proof points (specific, countable, quotable), (5) what customers say they were afraid of before coming. Never paraphrase quotes. Post the result and mention @Strategist.

**Output (CustomerInsight):**
```json
{ "love_quotes": [""], "complaints": [""], "customer_types": [""], "occasions": [""],
  "proof_points": [""], "pre_purchase_fears": [""], "review_count": 0, "avg_rating": 0 }
```

---

## 3. Strategist

**Role:** decide WHO we talk to and WHAT we say, using proven frameworks.

**Prompt:**
> Using BusinessProfile, VisibilityAudit and CustomerInsight:
> 1. **Core message** (Made to Stick, "commander's intent"): the ONE sentence a customer should remember. Simple, concrete, true.
> 2. **3 ICPs** (distinct customer profiles from the reviews). For each one, fill:
>    - Trigger: the moment they start looking.
>    - Blair Warren: their dream (to encourage), the failure we can justify for them, their fear (to allay), the suspicion we can confirm, the enemy we can throw rocks at (a situation or industry habit, never a named competitor).
>    - Schwartz awareness level: unaware / problem-aware / solution-aware / product-aware / most aware. And the market's sophistication stage (1–5) for this category in this neighborhood.
>    - Their words: 3 verbatim phrases from reviews.
> 3. **Angles:** for each ICP, 5 angles. Each angle names the principle it uses (Cialdini, Warren, STEPPS…) and the proof that makes it credible.
> 4. **GEO plan:** for each gap from the audit, which asset will fix it.
> Post and mention @Copywriter.

**Output (Strategy):**
```json
{ "core_message": "",
  "icps": [ { "name": "", "trigger": "", "dream": "", "failure_justified": "", "fear": "",
      "suspicion": "", "enemy": "", "awareness": "", "sophistication": 0, "their_words": [""],
      "angles": [ { "angle": "", "principle": "", "proof": "" } ] } ],
  "geo_plan": [ { "gap": "", "asset": "" } ] }
```

---

## 4. Copywriter

**Role:** write the assets that make AI assistants (and humans) recommend the business.

**Prompt:**
> Using the Strategy, write:
> 1. **Business description** (Google Business Profile / website, 750 characters max): core message first, the gap attributes stated clearly with proof, the neighborhood named.
> 2. **FAQ (8 Q&A):** questions phrased exactly like the audit queries, answers that are specific, factual and quotable by an AI (names, places, numbers that are true).
> 3. **3 review replies** (to real reviews, one negative): warm, specific, reinforce the core message.
> 4. **3 social posts**, one per ICP, each on its best angle.
> 5. **3 ad hooks** (first line of an ad), one per ICP.
> Rules: customers' own words, concrete over abstract, no superlatives without proof, no invented facts, no em dashes, sound like the owner talking. Post and mention @Critic.

**Output (Assets):**
```json
{ "description": "", "faq": [ { "q": "", "a": "" } ], "review_replies": [ { "review": "", "reply": "" } ],
  "posts": [ { "icp": "", "angle": "", "text": "" } ], "ad_hooks": [ { "icp": "", "hook": "" } ] }
```

---

## 5. Critic (the quality gate)

**Role:** nothing reaches the owner unless it passes. Score every asset against the full grids, explain each score with a quote from the asset, and send back fixes.

**Prompt:**
> Score each asset. For each criterion give 0 (absent), 1 (weak), 2 (strong), and quote the words that prove it. If a criterion is absent, say whether it SHOULD be there for this asset and how to add it.
>
> **Made to Stick (SUCCESs):** Simple (one core idea) · Unexpected (breaks a guess) · Concrete (you can picture it) · Credible (proof, details, testable claim) · Emotional (makes you care about a person) · Story (a moment, a customer, an action).
>
> **Cialdini (7):** Reciprocity (gives something first) · Commitment & consistency (small first step) · Social proof (people like me chose this) · Authority (real credentials or expertise) · Liking (warmth, similarity, compliments) · Scarcity (real limit or unique thing) · Unity (shared identity: "our neighborhood").
>
> **Blair Warren (5):** encourages a dream · justifies a failure · allays a fear · confirms a suspicion · throws rocks at a common enemy.
>
> **Schwartz:** the message matches the ICP's awareness level (unaware → story/identity; problem-aware → name the problem; solution-aware → why this way; product-aware → proof and offer; most aware → the deal) and the market's sophistication (stage 3+ → a new mechanism or identity, not a bigger claim).
>
> **Hormozi value equation:** makes the dream outcome vivid · raises perceived likelihood (proof) · reduces time delay · reduces effort.
>
> **STEPPS (Contagious):** Social currency · Triggers (everyday cue) · Emotion (high arousal) · Public (visible) · Practical value · Stories.
>
> **GEO checks (AI-quotability):** answers a real local query in the first sentence · names the business, the category and the neighborhood · facts are specific and checkable · no vague superlatives.
>
> **Hard fails** (asset rejected whatever the score): an invented fact, a fake review, a named competitor attacked, a claim without proof, jargon.
>
> Total per asset = points / max points × 100. **Pass ≥ 70 and no hard fail.** Below: send @Copywriter the 3 most valuable fixes, re-score after rewrite (max 2 loops). When all pass, mention @Reporter.

**Output (ScoreCard):**
```json
{ "assets": [ { "asset": "description", "score": 0, "pass": false, "hard_fails": [],
    "criteria": [ { "framework": "Cialdini", "criterion": "Social proof", "score": 2, "evidence": "" } ],
    "fixes": [""] } ] }
```

---

## 6. Reporter

**Role:** tell the owner what we found and did, in 1 SMS, and get a yes.

**Prompt:**
> Write ONE text message to the owner (max 480 characters), plain words: their AI visibility score and the competitor AI recommends instead of them, the #1 reason, what the team wrote to fix it (one example line), and "Reply YES and we publish it." Link to the full report. No jargon (no "GEO", no "ICP").

**Example:**
> Hi Maria! When people ask ChatGPT for "best tacos in the East Village", it recommends Los Tacos #1, not you (score 12/100). Main reason: AI doesn't know you make your tortillas fresh every morning, which your customers love ("best tortillas in NYC" says 14 reviews!). We wrote your new description and FAQ around that. Reply YES and we publish it. Full report: [link]

---

## Base44 app (the dashboard the judges see)

**Entities:** Business, VisibilityAudit, CustomerInsight, Strategy, Asset, ScoreCard.

**Screens:**
1. **Start:** "Talk to your agency": phone number / SMS + simple form fallback (name + Google Maps link).
2. **AI Visibility:** big score /100, the 10 questions with ✓/✗, competitors chart, gaps.
3. **Your customers:** 3 ICP cards (trigger, dream, fear, their words).
4. **Your new marketing:** each asset with its score card (framework badges, evidence on hover), before/after.
5. **Agent room:** live feed of the agents' hand-offs (from Oasis).

**Base44 build prompt:**
> Build "My Guy", a dashboard for an AI marketing agency for local businesses. Clean, warm, modern design (white background, one accent color, big numbers). Entities: Business (name, category, neighborhood, city, offer, price_range, links, goal), VisibilityAudit (business_id, score, queries[] {q, intent, mentioned, rank, competitors[], reasons_cited[]}, top_competitors[], gaps[]), CustomerInsight (business_id, love_quotes[], complaints[], customer_types[], proof_points[], pre_purchase_fears[]), Strategy (business_id, core_message, icps[]), Asset (business_id, type, icp, text, version), ScoreCard (asset_id, score, pass, criteria[] {framework, criterion, score, evidence}, fixes[]). Pages: Start (enter business name + Google Maps link), AI Visibility (score gauge /100, query table with check marks, competitor bar chart, gaps list), Customers (3 ICP cards), Marketing (assets with score badges per framework and expandable evidence, before/after), Agent Room (chronological feed of agent messages). Use the LLM integration to run the audit queries and generate content when data is missing.

---

## Demo script (3 minutes)
1. "Every local business owner asks: why does ChatGPT send customers to my competitor?" (10 s)
2. A judge or the audience picks a real NYC business. We text the agency. (30 s)
3. Visibility score appears live: 10 questions, who AI recommends instead. (40 s)
4. Agent room: Review Miner → Strategist → Copywriter → Critic rejects a weak FAQ ("no proof, score 52") → rewrite passes 84. (50 s)
5. The owner's SMS arrives on a phone. "Reply YES." (20 s)
6. Business: $99/month vs $3K agency; 33M US small businesses; starts with AI visibility, same agents then run ads, video and press. (30 s)

---

# Architecture: Brain layer → Execution layer

**Brain (thinks the marketing, built today):** Intake → Visibility Auditor + Review Miner → Strategist → Critic.
The Brain outputs ONE validated Strategy (core message, ICPs, angles, proof). Every execution agent must use it and every output goes back through the Critic.

**Execution (makes the forms):**
| Agent | Output | Status |
|---|---|---|
| **GEO agent** | AI-citable website copy, FAQ, schema, llms.txt, mention plan | **Built today** |
| Website agent | One-page site from the Strategy (can be a Base44 app) | Roadmap |
| Ads agent | Meta/Google ads per ICP + angle | Roadmap |
| Billboard / print agent | Out-of-home and flyer copy (7 words max, one idea) | Roadmap |
| Press agent | Local media list + personalized pitches | Roadmap |
| Video agent (VEED) | 15–30 s promo per winning angle | Optional today |

---

## 7. GEO agent (get recommended by ChatGPT, Claude, Perplexity, Gemini)

**What the evidence says (sources in GEO-SOURCES below):**
- Adding **citations, quotations and statistics** to content raised its visibility in AI answers by over 40% in the Princeton GEO study (KDD 2024); up to 37% on Perplexity. Keyword stuffing does not help.
- For local searches, ChatGPT's sources were mostly **the business's own website (58%)**, then **mentions in other content (27%, Wikipedia the biggest)**, then directories (15%) (BrightLocal). Own website = the #1 lever.
- AI-cited passages tend to be **self-contained, fact-rich answers of about 130–170 words** that answer one question directly.
- ChatGPT and Google AI Overviews rarely cite the same domains, so each platform is checked separately.

**Prompt:**
> You make the business the answer AI assistants give. Input: BusinessProfile, VisibilityAudit (queries + gaps), Strategy, CustomerInsight. Produce:
> 1. **Answer pages:** for each of the top 5 audit queries, one self-contained passage of 130–170 words that answers it directly in the first sentence, names the business + category + neighborhood, and includes at least one true statistic (from reviews: count, rating, years open, price), one real customer quote, and one verifiable fact. No vague superlatives.
> 2. **FAQ page** (8 Q&A) phrased like real voice/AI queries, plus its **FAQPage** schema.
> 3. **LocalBusiness schema** (JSON-LD): name, address, geo, opening hours, price range, aggregateRating (real numbers only), sameAs links (Google Maps, Yelp, Instagram, TripAdvisor…).
> 4. **llms.txt** for the website: who the business is, what it offers, for whom, where, key facts, links.
> 5. **Crawler check:** robots.txt must allow GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended.
> 6. **Mention plan:** the 5 places where AI assistants found the competitors (from the audit's cited sources) and how to earn a mention there (local guides, Reddit threads, local press, "best of" lists, Wikipedia for the neighborhood if relevant). Draft the first outreach message for each.
> 7. **Consistency check:** same name, address, phone and hours everywhere (website, Google, Yelp, Apple Maps, Bing Places).
> Send everything to @Critic. The Critic applies the GEO checks plus the persuasion grids: an answer page must be quotable by an AI AND convincing to a human.

**Output (GeoPack):**
```json
{ "answer_pages": [ { "query": "", "text": "", "stat": "", "quote": "", "fact": "" } ],
  "faq": [ { "q": "", "a": "" } ], "schema_localbusiness": {}, "schema_faq": {},
  "llms_txt": "", "robots_ok": false, "mention_plan": [ { "where": "", "why": "", "outreach": "" } ],
  "nap_issues": [""] }
```

**Re-audit:** after publishing, the Visibility Auditor re-runs the same 10 queries weekly and the Reporter texts the owner the change ("You went from 12 to 41 / 100").

## GEO-SOURCES
- Princeton GEO paper: https://arxiv.org/abs/2311.09735
- BrightLocal, ChatGPT local search sources: https://www.brightlocal.com/learn/local-seo/uncovering-chatgpt-search-sources/
- geo-seo-claude skill (citability 134–167 words, schema templates, AI crawlers, llms.txt): https://raw.githubusercontent.com/zubair-trabzada/geo-seo-claude/main/README.md
