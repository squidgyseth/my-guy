# My Guy: tradesperson outcomes board (UI spec)

Dec 11, 2026 · Live doc: https://claude.ai/artifact/BjfWRcb3czKiRMgaSwnQMP

## Summary

The board is one no-login page, "My Board", that the guy texts to the owner after the pages go live: a Pinterest-style mosaic of their full SEO and AI visibility (GEO) package: what's been delivered, what's live, and what it's earning in search and AI answers, with the phone/SMS line pinned on top and the plush Guy mascot narrating. Calling or texting stays the main flow; the board only shows outcomes and sends every action back to a text or a call.

**Goals**

- Present My Guy as a full SEO + AI visibility (GEO) package, not a page writer: seven modules, each with its deliverables and its results.
- Prove the value with measured results: AI visibility before and after, who AI names instead, citations earned, technical SEO done.
- Make the phone/SMS line the anchor element, so the board never competes with the call/text flow.
- Give the demo a visible "wow" moment: a text comes in, a tile appears, the score climbs.
- Fit the hackathon time box: UI only, existing entities, three Base44 build stages of about 30 to 45 minutes each.

**Reused, not rebuilt**

- Entities: Business, Interview, ContentPiece, VisibilityCheck, Message, Config. Two small optional fields are proposed in Data mapping; everything else reads what exists today.
- Access: the same `status_token` link pattern as the existing `/status/$businessId?k=` page, so the owner still never logs in.
- Look: the brand on the `design-brand` branch (`design/README.md`, `design/Brand.dc.html`, `design/App.dc.html`): Paper `#FAFAF7` background, Ink `#0B0B0B` text, Awning red `#FF4A1C` primary, 1rem radius, Geist headings and body, Geist Mono for labels, scores and @agents), with the shadcn kit in `src/components/ui/`.
- Existing pieces: `VisibilityScore`, `VisibilityTable`, `StatusBadge`, the `ChatBubble` from the live view, and `siteUrl()` for every public link.

**Assumptions to confirm**

- The muse is the official plush mascot and his agent crew from the design-brand branch (see "The Guy and his crew"). That art is not on main yet, so Stage 1 copies it in.
- The PLAN's rule is "no login, phone first; tradespeople won't use a dashboard". This spec keeps that rule by making the board a texted link, read-mostly, with no account.
- Oasis is mandatory for the hackathon, so the board shows an "Agent room" pin. Until the Oasis bridge is wired, that pin shows the Critic score saved on ContentPiece (PR #1, not merged yet) or a static snapshot of the M&T room.


## Brand (from the design-brand branch)

Source of truth: `design/README.md`, `design/Brand.dc.html` (brand sheet) and `design/App.dc.html` (dashboard mockup) on `design-brand`.

| Token | Hex | Use |
|---|---|---|
| Ink | `#0B0B0B` | Text, the Guy Line hero card, the agent room card, sidebar |
| Paper | `#FAFAF7` | Page background |
| White | `#FFFFFF` | Pins |
| Awning red | `#FF4A1C` | Only for the one thing that matters: the score, the YES, the call to act |
| Sidewalk | `#6B6B66` | Muted text, mono labels |
| Line | `#E2E2DC` | Borders, dividers |
| Blue | `#2F5BFF` | The AI score pin background (white text, `#DCE4FF` labels) |
| Yellow | `#FFCF3F` | Score progress fill on blue |
| Green | `#7ED957` | Wins, live, `@reviews` |
| Pink | `#FF7AC6` | `@strategist`, competitor bars |

- Rule from the brand sheet: 90% ink and paper. Red only for the score, the YES, the call to act.
- Type: Geist Bold headlines with tight tracking (-0.03em, score numerals -0.05em), Geist Regular body, Geist Mono UPPERCASE 12px labels with 0.08em tracking ("YOUR AI SCORE", "WHO AI PICKS INSTEAD", "AGENT ROOM · LIVE"), and for @agent names.
- Shapes: 20px card radius, pill buttons (999px) at least 44px tall, no heavy shadows.
- Logo: the dot-bot under the awning (red and paper dots), "My Guy" in Geist Bold.
- Voice: talks like your guy, not like an agency. Say "AI doesn't know you pick up the phone at 2am." Never "Optimize your GEO presence across LLM surfaces."

## The animated guy

The design-brand branch has 8-second animated loops of the mascot and each crew member in `brand/anim/` (480px square web versions; 1280x720 originals in `brand/anim/hd/`), plus `crew-grid.mp4` with the whole crew. Copies are in this branch at `public/brand/anim/`.

- The floating Guy (bottom-right) plays `/brand/anim/mascot.mp4` as a muted, looping, autoplaying, `playsinline` video inside a round frame, with `/brand/mascot.webp` as the poster and as the fallback when the user prefers reduced motion.
- Each crew pin plays its own loop (`/brand/anim/<name>.mp4`: auditor, copywriter, critic, intake, press, reviews, strategist, video) on hover, and while that agent is working; at rest it shows the still `.webp`.
- The Agent room pin can use `crew-grid.mp4` as its header.
- Keep at most 3 videos playing at once on phones; pause any that scroll out of view.

## Access, route and demo flow

The board lives at `/board/$businessId?k=<status_token>`, a public route with `ssr: false` and `noindex`, built the same way as `/status/$businessId`. A server function `getOwnerBoard({id, key})` checks the token and returns one bundle (business, pages, checks, last 20 messages, latest interview), so the page never reads entities directly.

**How the owner gets there**

1. After publishing, the guy's "Done" text gains one line: "Your board: \<link>".
2. The `/status` page, once status is `live`, shows a big "Open my board" button.
3. Admin Business detail gets an "Owner board" button that opens the same link, for the team and the big screen.

Without a valid `k`, the page shows the same "Text your guy for your link" screen the status page uses.

**Demo script (about 90 seconds)**

1. Open M&T's board on the big screen at baseline: score pin reads "Named in 0 of 5", answer-page pins show as dashed "Your guy is writing this" ghosts, the muse says "Nobody's naming you yet. Let's fix that."
2. Teammate texts the guy from their phone: "just did a boiler job on 12th St". Within 3 seconds the message pops into the phone/SMS pin, and the muse says "That's a page."
3. The pipeline publishes: ghost pins flip to real page cards one by one, each with its Critic score.
4. Presenter hits "Run after-check" in admin. The score pin counts up from 0 to the new number, the muse celebrates, and the "Before / After" bar fills red.
5. Close on the phone/SMS pin: "That's it. He never logged in. He just texted his guy."

The board polls `getOwnerBoard` every 3 seconds while the business status is not `live` or while an after-check is running, and every 10 seconds otherwise. New pins fade and drop into place; the score animates whenever its number changes.

## Layout and look

The page is three bands stacked top to bottom: a slim header, the Guy Line hero, then the mosaic. The muse floats bottom-right over everything.

![Board wireframe](OWNER-BOARD-WIREFRAME.png)

On a phone the same pins stack in one column under the Guy Line, and the Guy mascot shrinks to a 64px avatar.

**Header (sticky, 56px)**

- Left: "My Guy" wordmark in ink with the red dot. Right: business name in Geist Bold, trade + neighborhood in muted text under it.
- A gear icon opens the Settings sheet (see Agent settings). No sign-out, no nav: there's nothing to sign out of.

**Mosaic**

- A bento board of big tiles on a CSS grid: `grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 auto-rows-[160px] md:auto-rows-[200px] grid-flow-row-dense gap-4`. No masonry library; `grid-flow-row-dense` lets small tiles fill the gaps around big ones, as in the sketch.
- Three tile sizes, so the board reads like a pinboard with a clear centrepiece:

  | Size | Grid span | Desktop size (approx.) | Used for |
  | --- | --- | --- | --- |
  | L (feature) | `col-span-2 row-span-2` | 420 × 416px | AI Visibility score, Website |
  | M (wide) | `col-span-2 row-span-1` | 420 × 200px | Answer pages, Latest call, Agent room, What customers ask AI |
  | S (square) | `col-span-1 row-span-1` | 200 × 200px | Owner quote, Facts, Latest news, Proud job, avenues, Guy's pick |
- On a phone (2 columns) an L tile fills the width as a big square, M tiles go full width, and S tiles sit two to a row. Nothing is smaller than 160px.
- Order on "All": AI visibility score (L) first so it lands top-left, then Who AI names instead (M), Website + technical SEO (L), answer pages (M), Package progress (M), Local listings, Reviews and AI citations (S), Agent room (M), Latest call and Guy's pick (S). Dense flow fills the holes.
- Above the board, a row of filter chips, horizontally scrollable on mobile: All, AI visibility, SEO, Content, Local, Calls & texts. Active chip is red fill with white text; others are white with a border.

**Pin anatomy (every pin)**

- White card, 1rem radius, 1px border in `--border`, no heavy shadow; on hover lift 2px with a soft shadow.
- Top-left: a type tag in small caps (GEO, SEO, CONTENT, LOCAL, REVIEWS, CALL) with a 16px lucide icon.
- Top-right: a status dot. Green = live, red pulsing = your guy is working on it, grey = not started.
- Click or tap opens a right-side Sheet (bottom Drawer on mobile) with the full detail. No pin navigates away from the board except explicit "Open page" links.

**Look rules**

- Paper #FAFAF7 page (`--background`), white pins, ink text, red only for the primary action and "live/won" moments. Big readable type: pin titles 18px, body 15px, score numerals 72px.
- Chunky rounded buttons (h-12, rounded-full) for every action, as on the sign-up page.
- Mobile-first: at 390px wide the board is one column, Guy Line full-width, Guy mascot shrinks to 64px.
- Motion: pins fade up 8px on first load, staggered 40ms; new pins drop in with a small bounce; the score counts up over 1.2s. Respect `prefers-reduced-motion`.

## The Guy Line (phone and SMS element)

The Guy Line is the one element that never scrolls out of mind: a full-width ink hero card at the top of the board, styled as the owner's direct line to their guy. Everything else on the board is a result; the Guy Line is how you make more results.

**Hero card (desktop: two columns, mobile: stacked)**

Left column, "Your guy's number":

- Label "YOUR GUY" in red small caps, then the guy's number in 40px Geist, white on ink, formatted `(212) 555-0142`. The number comes from the server (the `TWILIO_NUMBER` secret), returned as `guy_number` by `getOwnerBoard`.
- Two chunky buttons side by side: **Text your guy** (red, `sms:` link) and **Call your guy** (white outline, `tel:` link). If `preferred_channel` is `whatsapp`, a third button **WhatsApp** (`https://wa.me/<number>`).
- Under the buttons, one line in muted white: "He picks up 24/7. Texts, calls and WhatsApp all go to the same guy."
- A channel badge row: 📱 SMS, 📞 Call, 💬 WhatsApp. The owner's `preferred_channel` is highlighted red with the word "preferred".

Right column, "Live thread": a phone-shaped frame (rounded 2rem, 9:16, max 300px tall) showing the last 6 Messages across all channels, newest at the bottom, using the existing `ChatBubble` component. Each bubble carries its channel tag (📱 / 📞 / 💬). Voice messages render as a call card: "📞 Call, 4 min" plus the summary.

**States**

| Business / Interview state | Guy Line shows |
| --- | --- |
| Interview status `calling` | The phone frame swaps to an in-call screen: the intake mascot (headset) inside a pulsing red ring, "Your guy is on the phone with you", running timer. |
| A new inbound Message since last poll | Bubble slides in, phone frame does a short 6px shake, the muse reacts. |
| No messages yet | Empty phone with one ghost bubble: "Text me anything. A job you finished, a photo, a question." |
| `sms_consent` false | Text button still works (owner starts the thread), small note: "Reply START to get texts from your guy." |

**Quick-text chips**

Under the hero, a row of 3 tappable chips that open `sms:` with the body prefilled. They always route back to the main flow:

- "Just finished a job: …"
- "How am I doing on ChatGPT?"
- "Call me when you're free"

On mobile, after the hero scrolls away, a sticky bottom bar keeps **Text** and **Call** in thumb reach. In the mosaic, a small "Guy Line" pin repeats the number for anyone who filters.

## Mosaic tiles: the package and its results

The board reads like an agency report for a full SEO and AI visibility (GEO) package: every tile is either a deliverable (what we built and shipped) or a result (what it's earning in search and AI answers). The owner's words and facts are supporting proof inside the pages, not tiles of their own.

| Tile | Size | Module | Reads | Shows on the tile | Tap opens |
| --- | --- | --- | --- | --- | --- |
| **AI visibility score** | L | AI visibility (GEO) | VisibilityCheck (baseline, after) | "Named in X of 5 AI answers" in 72px; Before vs After bars (grey, red); "Your pages cited N times"; engine label (Perplexity) | Sheet with the existing `VisibilityTable`: question, before, after, page cited, excerpt |
| **Who AI names instead** | M | AI visibility (GEO) | VisibilityCheck `citations`, `answer_excerpt` | Share of voice: the top 3 cited domains with how many of the 5 answers each appears in, and "You" as the red bar | Each question with who got named and the source AI used |
| **Package progress** | M | All | `derivePackage(bundle)` | "Your SEO + AI package: N of M deliverables live", a progress ring, and one row per module with a status dot | The full module list (see The package) |
| **AI answer page** (one per ContentPiece) | M | AI answer content (GEO) | ContentPiece, VisibilityCheck | Mini browser frame with the URL; H1 = the customer's question; `answer_snippet` (3 lines); badges: "FAQ + LocalBusiness schema", "Critic 82/100" if present, "Cited by AI" if a check cites this page | Sheet with an iframe of `public_url`, "Proof on this page" (sourced facts, owner quote: the E-E-A-T signals), "Open page", "Text your guy a change" |
| **Website + technical SEO** | L | Website & technical SEO | Business `site_mode`, `custom_domain`, `domain_status`, ContentPiece, `siteUrl()` | Scaled preview of the site home, address, then an SEO checklist with ticks (see below) | Live preview, the full checklist with links to `sitemap.xml` and `llms.txt`, DNS steps when `pending_dns` |
| **Tracked questions** | M | AI visibility (GEO) | Business `target_questions`, ContentPiece, VisibilityCheck | The 5 questions customers ask AI, each with three ticks: page written, named, cited | Same list with links to the page and the AI answer excerpt |
| **Local listings** | S | Local SEO | Business `presence.listings`, `gaps` | "Listed on X of 5" (Google Business Profile, Yelp, Angi, HomeAdvisor, Thumbtack) | Each directory with Live, Missing or Next up |
| **Reviews** | S | Reviews & reputation | Business `presence.google_rating`, `review_count`, `gaps` | Rating and review count, or "No reviews found online" with Next up | What the review module will do, plus an "Ask your guy" chip |
| **AI citations earned** | S | AI visibility (GEO) | VisibilityCheck `our_page_cited` (after) | Big number: answers that link to your pages | The answers and the page each one cites |
| **Agent room** | M | All | ContentPiece `critic_score` / `critic_report` (PR #1) | The four crew mascots (auditor, strategist, copywriter, critic) as 40px avatars, with the last handoff line, e.g. "Critic: 82/100, approved" | Read-only feed of the handoffs; link to the Oasis room or the `/room` screen on the marketing-brain branch |
| **Latest call** | S | Calls & texts | Interview (newest) | Duration, "Recorded", first line of the summary | Audio player, summary, transcript |
| **Guy's pick** | S | Next step | Rules, see The Guy and his crew | His current suggestion as a sticky note with his avatar | Opens `sms:` with the suggestion prefilled |

**Technical SEO checklist (on the Website tile)**

Every item is derived from data we already have, so it is honest without a crawler:

- Pages live and indexable: count of published ContentPiece.
- Structured data: pages with `schema_jsonld` (LocalBusiness, FAQPage, Article).
- Meta titles and descriptions: pages with `title` and `meta_description`.
- Server-rendered HTML for AI crawlers: always true for pages from the `page` function.
- `sitemap.xml` and `llms.txt` live: true once any page is published.
- Submitted to Bing and AI search (IndexNow): true when `consent_to_publish` is on and a page is published.
- Your own domain: `domain_status` (none, pending DNS, live).

**Filters** above the board group tiles by module: All, AI visibility, SEO, Content, Local, Calls & texts.

**Working and empty states**

- Working: dashed red border, shimmer and "Your guy is on it", with the matching crew mascot (copywriter on ghost pages, auditor on the score while a check runs).
- Empty or not started: a muted tile marked Next up, one sentence on what the module will deliver, and an "Ask your guy" chip.
- Errors are never shown to the owner; the team sees them in admin.

## The Guy and his crew (the muse)

The board's character is the official My Guy mascot from the `design-brand` branch: a plush guy with an orange cap, beard, black tee and a thumbs-up. He is the same guy who answers the phone, so on screen he speaks in the guy's voice and every line he says ends in a text or a call to him. His crew (one plush per agent, each a different cap colour and prop) appears on the pins for the work they do.

**Assets (branch `design-brand`, not on `main` yet)**

| File | Who | Used on the board |
| --- | --- | --- |
| `brand/mascot.jpg` | The Guy (orange cap, thumbs-up) | Floating muse, Settings "Who he is" card, empty states, the Guy Line hero |
| `brand/crew/intake.jpg` | Intake, the caller (yellow cap, headset, waving) | Guy Line in-call screen, Latest call pin |
| `brand/crew/auditor.jpg` | Visibility Monitor (blue cap, magnifying glass) | Score pin, AI visibility tracking avenue |
| `brand/crew/strategist.jpg` | Strategist (pink cap, glasses, clipboard) | Agent room pin, What customers ask AI pin |
| `brand/crew/copywriter.jpg` | Copywriter (purple beret, notepad, pencil) | Answer page ghost pins ("writing this") |
| `brand/crew/critic.jpg` | Critic (black cap, glasses, "84" card) | Critic score chip, Agent room pin |
| `brand/crew/reviews.jpg` | Reviews (green cap, gold star), coming next | Reviews avenue |
| `brand/crew/press.jpg` | Press (teal cap, megaphone, newspaper), coming next | Local press avenue |
| `brand/crew/video.jpg` | Video (orange cap and tee, camcorder), coming next | Video avenue |

Copy these into the app's `public/brand/` folder (served at `/brand/...`) or upload them as Base44 app assets. They are 1000 to 1200px JPGs on a cream background (about `#FBF7EB`), close to the board's off-white, so they sit well on the page background. On white pins, show them inside a 40 to 72px cream circle; a transparent PNG cut-out is a nice-to-have, not needed.

**Big plush icons on every tile**

The plush crew is the board's icon set, shown big, not as small avatars. Each tile carries its module's plush in the bottom-right corner, overlapping the tile edge by about 12px so the board feels hand-pinned:

| Tile size | Plush size (desktop) | Plush size (phone) |
| --- | --- | --- |
| L (2×2) | 180px | 140px |
| M (2×1) | 140px | 112px |
| S (1×1) | 96px | 80px |

- Text sits in the top-left and never runs under the plush; reserve the plush's width on the right of the text block.
- Hover (desktop) or tap: the plush does a small 4px hop. Working state: a slow wiggle. Live and new: one bounce when the tile first appears.
- Transparent PNG cut-outs are now required (the cream square would show on white tiles). Until they exist, place the JPG in a cream circle of the same size.
- Lucide icons stay only in the small type tag; the plush is the visual.

**Images to generate**

Same style as `brand/crew/`: the same plush guy (beard, round body, short arms), one cap colour and one prop each, front three-quarter view, plain background, then cut out to transparent PNG at 1200×1200. No brand logos on props (no Google or Yelp marks).

| File | Character | Cap and tee | Prop and pose | Used on |
| --- | --- | --- | --- | --- |
| `crew/builder.png` | Website & technical SEO | navy cap, navy tee | holding a small laptop showing a page, wrench in the other hand | Website + technical SEO tile |
| `crew/local.png` | Local SEO | red cap, red tee | holding a big map pin, standing on a tiny street-map rug | Local listings tile |
| `crew/scout.png` | Who AI names instead | grey cap, grey tee | binoculars raised to eyes | Who AI names instead tile |
| `crew/linker.png` | AI citations earned | gold cap, white tee | holding a chain link like a trophy | AI citations earned tile |
| `guy_celebrate.png` | The Guy, celebrating | orange cap, black tee | both arms up, small confetti | Score goes up, page published |
| `guy_phone.png` | The Guy, on the phone | orange cap, black tee | phone to ear, other hand thumbs-up | Guy Line hero, in-call state |
| `guy_point.png` | The Guy, nudging | orange cap, black tee | pointing to his left (the viewer's right) | Guy's pick, speech bubble |
| `guy_think.png` | The Guy, working | orange cap, black tee | hand on chin, eyes up | Working states |

Also cut out the existing `mascot.jpg` and all `crew/*.jpg` to PNG. If time is short, generate builder and local first: they cover the two biggest tiles without art.

**Where the Guy lives**

- Floating bottom-right at 88px (64px on mobile), with a speech bubble above him holding one line and up to two chips.
- Once in the mosaic as the "Guy's pick" sticky-note pin, with his 40px avatar in the corner.
- Tapping him opens a small popover with his last 3 lines.

**Moods (CSS motion on the image, plus a small overlay)**

The art is a still photo-style plush, so moods come from motion and overlays rather than redrawn faces:

| Mood | When | Motion and overlay | Example line |
| --- | --- | --- | --- |
| Curious | Status `new`, `scanning`, `scanned` | Slow 3s bob; the auditor's avatar peeks in beside him | "Looking you up. Nobody's naming you yet. Let's fix that." |
| On the phone | Interview `calling` | Swaps to `intake.jpg`; pulsing red ring | "I'm on the phone with you. Tell me the good stuff." |
| Working | Status `interviewed`, a check running | Gentle side-to-side wiggle; three-dot bubble | "Turning that call into pages." |
| Nudging | Status `live`, nothing new for 7 days | Small hop every 6s | "People keep asking about boilers in the East Village. Got a boiler story?" |
| Celebrating | After-score goes up, a page publishes | Jump plus red confetti burst (1.5s); his thumbs-up makes this the hero moment | "Named in more answers than last week. Not bad for a five-minute chat." |

**What he suggests (rules, no AI call needed)**

The board computes his line from data, in this priority order:

1. A target question with no page: "Customers ask '\<question>'. Want a page on it?" with chip "Text me" (prefilled: "Write a page on: \<question>").
2. The first item in `gaps`: "You've got no reviews online. Want me to ask your last 3 customers?" (shows the reviews crew avatar).
3. No `proud_job` yet: "Tell me about a job you're proud of."
4. An avenue in "Next up" (see Marketing avenues).
5. Otherwise a win line from the latest score or page.

Lines are templates in one file (`guyLines.js`), written to the `guy_persona` rules (short, plain, no jargon, no promised rankings). Later, the line can come from `guyBrain` so the board and the phone share one memory.

## Agent settings

Settings open from the header gear and from a "Your guy" pin as a right-side Sheet (full-screen Drawer on mobile) titled "Your guy", with four short sections. For this UI-only pass, Save shows a toast and updates local state; wiring it to a token-checked `updateOwnerSettings` server function is the next step.

**1. Who he is**

- Guy card: the mascot (brand/mascot.jpg) in a 96px cream circle, the name "Your guy", and the persona summary read from Config `guy_persona`, shown as 3 plain bullets ("Talks like a mate, not a salesman", "Never promises rankings", "Never makes things up"). Read-only: one persona for everyone is the core design rule.
- "How he talks about you": a textarea bound to Business `tone_notes`, placeholder "e.g. Old-school, family firm, no hard sell".
- Voice: three large radio cards with a play button each ("Friendly NY", "Calm and steady", "Quick and upbeat"). Proposed new field `guy_voice` (see Data mapping); the Vapi voice ids are mapped later.

**2. How he reaches you**

- Preferred channel: three chunky toggle buttons, Text / Call / WhatsApp, bound to `preferred_channel` (same buttons as sign-up).
- Your numbers: the existing `ContactPhonesEditor` pattern for `phone` + `contact_phones`, with "Main" on the first.
- Check-ins: segmented control Weekly / Every 2 weeks / Monthly / Only when something happens. Proposed field `checkin_cadence`.
- Quiet hours: two time selects, default 8pm to 7am. Stored inside the same proposed `owner_prefs` object.
- Texts consent: shows `sms_consent` status and date read-only, with "Text STOP any time to pause."

**3. What he can do without asking**

- Switch "Publish pages for me", bound to `consent_to_publish`. Off shows "Your guy will text you a preview first." This is the one consequential switch, so it gets a confirm dialog when turning on.
- Switch "Re-check ChatGPT every week" (part of `owner_prefs`).

**4. Your web home**

- Site type: radio cards Full website / Blog for my site / Just the answer pages, bound to `site_mode`.
- Your own address: `custom_domain` input, `domain_status` badge, and the CNAME steps when `pending_dns`.

The Sheet footer has one red "Save" button and a quiet line: "Or just text your guy and he'll change it."

## The package: SEO + AI visibility (GEO)

The owner is buying one package with seven modules; the board shows each module's status and what it delivered. Four modules are live in the build today, and the rest show as Next up, which sells the $99-a-month package in the demo without building more.

| Module | What we deliver | Live when | Tiles | Plush |
| --- | --- | --- | --- | --- |
| AI visibility (GEO) | The 5 questions customers ask AI, checked on Perplexity before and after; who gets named instead; citations earned | A baseline check exists | AI visibility score, Who AI names instead, Tracked questions, AI citations earned | auditor |
| AI answer content (GEO) | Answer-first pages: the question as the headline, a sourced stat, an owner quote, FAQs, Critic-scored before publishing | Any ContentPiece is published | AI answer page tiles | copywriter, critic |
| Website & technical SEO | Full site or blog, server-rendered for AI crawlers, LocalBusiness/FAQ/Article schema, sitemap.xml, llms.txt, IndexNow, own domain | `site_mode` set and a page published | Website + technical SEO | new: builder |
| Local SEO | Google Business Profile, Yelp, Angi, HomeAdvisor, Thumbtack, consistent name, address and phone | Next up until `presence.listings` shows them | Local listings | new: local |
| Reviews & reputation | Review requests texted to recent customers, replies drafted in the owner's voice | Next up while `review_count` is 0 | Reviews | reviews |
| Fresh content | A new page from every job the owner texts in | A page came from `current_news` | AI answer page tiles tagged "From your text" | copywriter |
| Reporting | Before/after score texted monthly; this board | Always | Package progress | strategist |
| Add-ons (coming soon) | Short video from the call; real local press | Never, in the demo | Locked tiles | video, press |

**Module tiles**

- Status chip: Live (green), Next up (red outline), Coming soon (grey with a lock).
- Each live module shows its headline number in 40px Geist (pages live, listings, citations).
- Next up tiles say what the module will deliver in one sentence and carry an "Ask your guy" chip with a prefilled text.

Module status is computed in one pure function, `derivePackage(bundle)`, from Business, ContentPiece and VisibilityCheck. It feeds the Package progress tile and the module filters. No new entity is needed.

## Data mapping and new fields

The board needs one new server function, one new route and at most three optional Business fields; no new entities.

**New: `getOwnerBoard({id, key})` in `src/lib/server-fns.js`**

Checks `key` against `Business.status_token` (same check as `getPublicStatus`), then returns:

| Key | Source | Notes |
| --- | --- | --- |
| `business` | Business | Public-safe fields only: names, trade, neighborhood, status, preferred\_channel, site\_mode, domain fields, target\_questions, gaps, facts, owner\_quotes, proud\_job, current\_news, tone\_notes, consent flags. Never `status_token` or raw `presence` beyond listings and rating. |
| `pages` | ContentPiece by `business_id` | title, question, slug, answer\_snippet, status, public\_url, published\_at, critic\_score (if field exists) |
| `score` | VisibilityCheck by `business_id` | `{baseline: {named, total}, after: {named, total} or null, rows: [...]}` computed server-side |
| `messages` | Message by `business_id` | Last 20, newest last: direction, channel, body, created\_date |
| `interview` | Interview, newest | status, summary, recording\_url, duration if known; no raw transcript on the card |
| `guy_number` | `TWILIO_NUMBER` secret | Display format only |
| `site_url` | `siteUrl(business)` | So the client never builds URLs |

The same function also returns three computed blocks, so the client stays dumb: `seo` (the technical SEO checklist booleans and counts), `share_of_voice` (top cited domains across the 5 answers, with counts, plus the business's own count) and `package` (the output of `derivePackage`). All three come from the entities above; no crawler and no new AI call.

**Optional new Business fields (only if Settings must save for the demo)**

| Field | Type | Default | Used by |
| --- | --- | --- | --- |
| `guy_voice` | enum: friendly\_ny, calm, upbeat | friendly\_ny | Settings, later Vapi `voice` override |
| `checkin_cadence` | enum: weekly, biweekly, monthly, on\_news | weekly | Settings, later the check-in scheduler |
| `owner_prefs` | object: `{quiet_start, quiet_end, weekly_recheck}` | `{"20:00", "07:00", true}` | Settings |

**Fields already there that the board uses**: `preferred_channel`, `contact_phones`, `tone_notes`, `consent_to_publish`, `sms_consent`, `site_mode`, `custom_domain`, `domain_status`. `critic_score` and `critic_report` on ContentPiece arrive with PR #1 (marketing-brain), which is still open; the Agent room and Critic chips hide themselves until it merges.

**Access rule**: everything the board shows goes through `getOwnerBoard`, which runs with the service role and filters by the token's business. The page never calls `base44.entities` from the browser, since all entities are admin-only by RLS.

## Base44 build prompts

Paste the first box once; it ends with "Build Board Stage 1 now". Then send "Build Board Stage 2 now" and "Build Board Stage 3 now", testing in preview with M&T's board link between each. Budget: about 30 to 45 minutes per stage.

```text
We're adding an OWNER BOARD to My Guy: a no-login page the tradesperson opens from a texted link to see everything their guy has done. Calling or texting the guy stays the main flow; the board shows outcomes and every action on it opens a text or a call. Build it in stages; I'll tell you which stage to build. Don't build ahead. UI only: do not change the pipeline, guyBrain, Vapi or Twilio code.

RULES
- Do NOT create new entities. Reuse Business, Interview, ContentPiece, VisibilityCheck, Message, Config exactly as they are.
- Route: /board/$businessId?k=<status_token>, public, ssr false, robots noindex. Same token check as /status/$businessId.
- Data: ONE server function getOwnerBoard({id, key}) in src/lib/server-fns.js. It checks key against Business.status_token and returns {business (public-safe fields only, never status_token), pages (ContentPiece), score {baseline:{named,total}, after:{named,total}|null, rows}, messages (last 20, all channels, oldest first), interview (newest: status, summary, recording_url), guy_number (from secret TWILIO_NUMBER), site_url (from siteUrl(business))}. The page never calls base44.entities from the browser.
- Poll getOwnerBoard every 3s while business.status is not "live", else every 10s.
- LOOK: reuse the existing tokens in src/index.css and the shadcn kit. Paper #FAFAF7 page, white cards, dark ink text, Awning red #FF4A1C only for primary actions and wins. Geist headings and body, Geist Mono for labels, scores and @agents. Chunky rounded-full buttons h-12. Mobile-first.
- Every pin: white card, rounded-2xl (1rem), 1px border, type tag top-left in small caps with a lucide icon, status dot top-right (green live, red pulsing working, grey not started). Tap opens a right Sheet (bottom Drawer on mobile).

BOARD STAGE 1: route, Guy Line, score and pages
- Header: "My Guy" wordmark left; business_name and "trade · neighborhood" right; gear icon (does nothing yet).
- GUY LINE hero, full width, ink card: left column "YOUR GUY" label in red small caps, guy_number in 40px Geist white, buttons "Text your guy" (red, sms: link) and "Call your guy" (white outline, tel: link), plus "WhatsApp" (wa.me link) only if preferred_channel is whatsapp; line "He picks up 24/7. Texts, calls and WhatsApp all go to the same guy."; channel badges 📱 SMS · 📞 Call · 💬 WhatsApp with preferred_channel highlighted. Right column: a phone frame showing the last 6 messages with the existing ChatBubble component, each tagged by channel; voice messages show as a call card. If the newest Interview status is "calling", show an in-call screen instead: /brand/crew/intake.webp inside a pulsing red ring, "Your guy is on the phone with you", running timer.
- Under the hero: 3 quick-text chips that open sms: with a prefilled body: "Just finished a job: ", "How am I doing on ChatGPT?", "Call me when you're free".
- Mobile: sticky bottom bar with Text and Call once the hero scrolls away.
- DESIGN LANGUAGE: Pinterest. The board is a wall of pinned cards: big image-led cards (the plush crew is the imagery), varied card heights, rounded corners, lots of breathing room, soft lift on hover, and a filter-chip row like Pinterest's topic chips. Follow the attached wireframe for placement.
- MOSAIC: a bento grid of BIG tiles: grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 auto-rows-[160px] md:auto-rows-[200px] grid-flow-row-dense gap-4. Tile sizes: L = col-span-2 row-span-2 (Score, Website), M = col-span-2 row-span-1 (answer pages, latest call, agent room, questions), S = col-span-1 row-span-1 (everything else). Content inside a tile scales up with it: titles 20px in S, 24px in M and L.
- ASSETS: the plush art is already in the app as transparent images: /brand/mascot.webp and /brand/crew/<name>.webp for auditor, strategist, copywriter, critic, intake, reviews, press, video. Until builder, local, scout and linker exist, use strategist, reviews, auditor and critic in their place.
- SCORE pin (large): "Named in X of 5 AI answers" in 72px, Before and After as two horizontal bars (grey and red), "+N since your guy started". Count-up animation over 1.2s whenever the number changes. Sheet: the existing VisibilityTable.
- ANSWER PAGE pins, one per ContentPiece: mini browser frame with the URL, H1 = question, answer_snippet clamped to 3 lines, status badge, "Critic NN/100" chip only if critic_score exists. Sheet: iframe of public_url, "Open page" button, "Text your guy a change" chip. While status is "interviewed" and there are no pages, show 3 ghost pins: dashed red border, shimmer, "Your guy is writing this".
- Also: add "Your board: <link>" to the Done text, an "Open my board" button on /status when live, and an "Owner board" button on the admin Business page.
Build Board Stage 1 now. Stop when it's done and wait for me.
```

```text
BOARD STAGE 2: the full SEO + AI visibility (GEO) package
Frame the whole board as an agency report for a package the owner bought: every tile is a deliverable or a result. Owner quotes and facts are NOT tiles; they appear inside the answer-page Sheet as "Proof on this page".
- PLUSH ICONS: every tile shows its module's plush mascot BIG in the bottom-right corner, overlapping the tile edge by 12px: 180px on L tiles, 140px on M, 96px on S (phone: 140/112/80). Use /brand/crew/<name>.webp (transparent). Text stays top-left and never runs under the plush. Plush hops 4px on hover, wiggles while working.
- Filter chips above the grid: All, AI visibility, SEO, Content, Local, Calls & texts. Active chip red fill, white text.
- Write a pure function derivePackage(bundle) returning 7 modules with status live / next_up / coming_soon: AI visibility (live when a baseline check exists), AI answer content (a published ContentPiece), Website & technical SEO (site_mode set and a page published), Local SEO (next up unless presence.listings has them), Reviews & reputation (next up while review_count is 0), Fresh content (a page from current_news), Reporting (always live); add-ons Video and Local press are coming_soon.
- PACKAGE PROGRESS tile (M, strategist plush): "Your SEO + AI package: N of M deliverables live", a progress ring, one row per module with a status dot.
- WHO AI NAMES INSTEAD tile (M, scout plush): from VisibilityCheck citations, count the top 3 cited domains across the 5 answers; horizontal bars, with "You" as the red bar. Sheet: each question, who got named, and the source.
- WEBSITE + TECHNICAL SEO tile (L, builder plush): scaled preview of site_url, address, domain_status badge, and a checklist with ticks: pages live (published count), structured data (pages with schema_jsonld), meta titles and descriptions, server-rendered for AI crawlers (always true), sitemap.xml and llms.txt live, submitted via IndexNow (consent_to_publish and a page published), own domain. Sheet: preview, the checklist with links to sitemap.xml and llms.txt, CNAME steps when pending_dns.
- TRACKED QUESTIONS tile (M, auditor plush): the 5 target_questions, each with three ticks: page written, named, cited.
- LOCAL LISTINGS tile (S, local plush): "Listed on X of 5" for Google Business Profile, Yelp, Angi, HomeAdvisor, Thumbtack from presence.listings.
- REVIEWS tile (S, reviews plush): rating and review_count from presence, or "No reviews found online" + Next up.
- AI CITATIONS EARNED tile (S, linker plush): number of after-phase checks with our_page_cited true.
- AGENT ROOM tile (M): four 40px crew avatars (/brand/crew/auditor.webp, strategist.webp, copywriter.webp, critic.webp) labelled Visibility Monitor, Strategist, Copywriter, Critic, with the latest Critic line from critic_score/critic_report if present; hide the tile if those fields don't exist.
- LATEST CALL tile (S, intake plush): duration, Recorded badge, first line of the summary; Sheet with audio player and transcript.
- Answer-page tiles gain badges: "FAQ + LocalBusiness schema" when schema_jsonld exists, "Cited by AI" when an after check cites this page, "From your text" when it came from current_news.
- Next up tiles: muted, one sentence on what the module will deliver, "Ask your guy" chip that opens sms: prefilled. Coming soon: lock, no chip. Never show errors to the owner.
Build Board Stage 2 now. Stop when it's done and wait for me.
```

```text
BOARD STAGE 3: the Guy mascot, settings, polish
- THE GUY (muse): component GuyMascot showing /brand/anim/mascot.mp4 (poster /brand/mascot.webp) in a cream circle. Floats bottom-right 88px (64px mobile) with a speech bubble: one line + up to two chips. Moods as CSS motion: curious (new/scanning/scanned: slow 3s bob, auditor avatar peeks in), on the phone (interview calling: swap to /brand/crew/intake.jpg + pulsing red ring), working (interviewed or check running: wiggle + three-dot bubble), nudging (live, nothing new 7 days: hop every 6s), celebrating (after score rose or a page published: jump + red confetti 1.5s).
- The Guy's line from rules in src/lib/guyLines.js, written in the guy_persona voice, in priority: a target question with no page ("Customers ask '<q>'. Want a page on it?" chip prefilled "Write a page on: <q>"); first gap; no proud_job; a Next up avenue; else a win line. Also a GUY'S PICK sticky-note tile (S) in the mosaic with his 40px avatar (red-yellow tint, 1.5 degree tilt). Avenue tiles for Reviews, Video and Local press show /brand/crew/reviews.jpg, video.jpg and press.jpg.
- SETTINGS Sheet "Your guy" from the gear: (1) Who he is: persona from Config guy_persona as 3 read-only bullets, tone_notes textarea, voice radio cards Friendly NY / Calm and steady / Quick and upbeat. (2) How he reaches you: preferred_channel buttons Text/Call/WhatsApp, numbers (phone + contact_phones), check-ins Weekly/Every 2 weeks/Monthly/Only when something happens, quiet hours, sms_consent read-only. (3) What he can do without asking: "Publish pages for me" switch bound to consent_to_publish with a confirm dialog when turning on; "Re-check ChatGPT every week". (4) Your web home: site_mode radio cards, custom_domain, domain_status. Footer: red Save (toast + local state only for now) and "Or just text your guy and he'll change it."
- Motion: pins fade up 8px staggered 40ms on load, new pins drop in with a small bounce, new inbound message shakes the phone frame 6px. Respect prefers-reduced-motion.
Build Board Stage 3 now. Stop when it's done and wait for me.
```

## Cut list and open questions

If time runs short, Stage 1 alone already carries the demo: the Guy Line plus the score and page pins tell the whole before/after story.

**Cut in this order**

1. Settings saving (keep the Sheet as a visual, Save shows a toast).
2. Voice preview audio in Settings.
3. Reviews, Latest call and AI citations tiles (the module still shows in Package progress).
4. Muse moods beyond curious and celebrating.
5. Filter chips (show "All" only).

**Never cut**: the Guy Line, the score tile with its count-up, Who AI names instead, the Website + technical SEO checklist, the answer-page tiles, and the "Your board" link in the Done text.

**Open questions**

- Palette: decided. The board follows the design-brand branch (Ink, Paper, Awning red, Geist), not the older navy/orange tokens in `src/index.css`.
- Should the design-brand art be merged to main now, so Base44 can see it? Stage 1 assumes someone copies it into public/brand/.
- Is PR #1 (marketing-brain) merging before the freeze? The Agent room pin and Critic chips depend on its `critic_score` field.
- Does the owner ever edit settings on the board, or only by texting? If only by text, Settings becomes read-only and the three optional fields can be dropped.
