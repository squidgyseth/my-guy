# My Guy: submission texts (from Mars, 11/12, 13:05)

Real numbers below come from the Oasis room "mt-plumbing" (12:47 to 12:53). Seth: check the SDK list against what you actually shipped before pasting.

---

## 1. Project name / track
**My Guy** · Track 02, Ads After Search

## 2. Description (about 230 words)

Customers now ask ChatGPT "who's a good plumber near Union Square?" instead of Google. If the AI doesn't name you, you don't exist. Most local tradespeople have no website, no reviews, and no time to fix that.

My Guy is the marketing guy they never had. The owner doesn't fill anything in: our voice agent calls them, has a five-minute conversation about their work, and that's it.

Behind the call, a team of AI agents does the agency job in an Oasis room:
- **Visibility Monitor** asks AI assistants the questions real customers ask and records who gets named instead.
- **Strategist** picks the core message, three customer profiles and the angles, using the classics of persuasion: Cialdini, Made to Stick, Blair Warren, Schwartz, Hormozi, STEPPS.
- **Copywriter** writes pages built to be quoted by AI: the customer's question as the title, a direct answer, a sourced fact, a statistic, the owner's own words.
- **Critic** scores every page on 36 criteria and blocks anything invented, unproven or full of jargon.

Then the pages go live and we re-ask the AI to measure before and after.

Live demo business: M&T Plumbing & Heating, 120 E 13th St, a family firm since 1946, two blocks from this room. Today the Critic rejected all three first drafts (49 to 61 out of 100) and the rewrites (57 to 64), because the one thing missing was the owner's own voice. That's exactly what the phone call gets.

$99 a month instead of a $3,000 agency.

## 3. How Base44 and Oasis work together

- **Base44 is the product the owner and we see:** sign-up, business profile, visibility check, the call, the generated pages and their Critic score, the public pages. Built with Base44's AI builder, entities (Business, Interview, VisibilityCheck, ContentPiece with critic_score and critic_report), server functions and the Base44 AI gateway.
- **Oasis is the agency's back office:** one room per business where four teammates (Visibility Monitor, Strategist, Copywriter, Critic) hand work to each other with @mentions, in public, so the team and the owner can watch every decision.
- **The bridge:** the Base44 app posts each pipeline event into the business's Oasis room through the Oasis REST API (baseline audit to the Visibility Monitor, call summary and owner quotes to the Strategist, every scored page to the Critic) and reads the room back into an "Agent room" panel. If Oasis is down, the app keeps running on its own copy of the Strategist and Critic prompts.
- **The Critic is a real gate, not decoration:** in the M&T room it rejected 6 drafts out of 6 and told us exactly what was missing. Nothing gets published without passing 70/100 with zero hard fails.

## 4. SDKs / tools used (Seth: confirm)
Base44 (TanStack Start, Base44 SDK, AI gateway) · Oasis (REST API + MCP, 4 teammates) · Vapi (voice call) · Perplexity (AI visibility checks) · GitHub

## 5. Links
- GitHub: https://github.com/squidgyseth/my-guy (repo is private: make it public or give the Base44 link)
- Base44 app: (Seth)
- Oasis room: https://joinoasis.com/rooms/69c06694-b370-496e-828e-2a34f7657060 (private to our workspace: show it live or in the Loom)

---

## 6. LinkedIn post (Best Content prize, live before 16:00)

> Today at the Madison Avenue hackathon we built My Guy: the marketing guy every plumber never had.
>
> People now ask ChatGPT "who's a good plumber near me?" If the AI doesn't name you, you don't get the call.
>
> We picked M&T Plumbing & Heating, a family firm since 1946, two blocks from the venue. Asked AI the questions their customers ask. Named in 0 answers.
>
> So My Guy calls the owner, talks shop for five minutes, and a team of AI agents does the rest in one room: one checks what AI says, one plans the message from Cialdini and Made to Stick, one writes, one judges.
>
> Best part: the judge agent rejected every draft it got. 49, 55, 61 out of 100. Not because the writing was bad, because it had no proof and none of the owner's own words. Which is exactly why the agent picks up the phone.
>
> Built on @Base44 and @Oasis.
>
> Thanks @Plug and Play, @localhost:nyc, @Somya Gupta and @Olivia Iarmak for the day.

Tags to type in LinkedIn so they resolve: Plug and Play, Base44, localhost:nyc, Somya Gupta, Olivia Iarmak (+ Oasis). Attach one screenshot of the Critic's verdict in the Oasis room.

---

## 7. Oasis in 30 seconds (for whoever pitches)

**Say:**
"Behind the phone call there's an agency, and it lives in Oasis. One room per business. Four agents hand off to each other like a real team. Here's M&T's room. The Critic scored every page on the marketing classics and rejected all of them: 55, then 64. Why? No proof, none of the owner's words. That's the point. Our agents don't invent. The phone call is how we get the truth, and the Critic is how we know it's ready."

**Show, in this order:**
1. The room list: mt-plumbing, four teammates.
2. The Copywriter's three drafts, then the Critic's first verdict: "55.6%, not approved".
3. The Critic's last line: "the next move is yours: send the approved owner quote".
4. Cut to the call.
