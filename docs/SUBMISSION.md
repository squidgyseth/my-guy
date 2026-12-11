# My Guy: submission form, ready to paste (Mars, 11/12, 15:40)

Every number below comes from the Oasis room "mt-plumbing" (Dec 11, 12:39 to 14:57) and the app. Fields marked ⚠️ need someone before 16:00.

---

## Project name
My Guy

## Track
Track 02 · Ads After Search

## Team
⚠️ Fill in the 4 names: Marceau (Mars) · Seth · Benjamin Brucker · (4th teammate, tmbr252)

## Description (≈ 250 words)

Customers now ask ChatGPT "who's a good plumber near Union Square?" instead of Google. If the AI doesn't name you, you don't get the call. Local tradespeople have no time and no marketing team to fix that.

My Guy is the marketing guy they never had. The owner fills in nothing: our voice agent calls him, talks shop for five minutes, and he can text photos and videos of his jobs.

Behind the call, an AI agency works in one Oasis room, in public:

**The Brain decides the message.** The Visibility Monitor asks AI assistants what customers ask and records who gets named instead. The Strategist picks the core message and three customer profiles using Cialdini, Made to Stick, Blair Warren and Schwartz. The Copywriter writes pages built to be quoted by AI.

**The Studio makes it real.** The Site Builder briefs Base44, which builds the business's website. The GEO Engineer writes the schema, llms.txt and the five places AI must find them. The Press Agent pitches five hyper-local outlets. The Carousel Maker and the Video Editor turn the message into Instagram posts and a vertical clip.

**The Critic gates everything:** 36 criteria, nothing invented, nothing published under 70/100.

The owner sees it all on one board: AI visibility, his new site, press status, content, and what's waiting for his yes.

Live demo business: M&T Plumbing & Heating, a family firm since 1946, two blocks from here. AI named them in 0 of 5 answers. The Critic passed the AI files (96) and the press pitches (72), and sent the pages back until the owner's own words come in.

$99 a month instead of a $3,000 agency.

## Demo video (Loom)
Videos (concept video + M&T promo clip), Google Drive: https://drive.google.com/drive/folders/1SPfc0cxjQ50eVuITGwHDUuyf6nciEX3X
⚠️ Check the folder is shared "Anyone with the link". Paste the Loom link instead if the form requires Loom.

## Base44 link
⚠️ Seth: the team app's published URL (app 6b1c4436880d26b9b8009042), after pulling main and adding the secrets OASIS_API_KEY, OASIS_ROOM_ID, BASE44_API_TOKEN.
Backup that works now: https://demo-myguy.178.105.88.114.nip.io/owner (the same app served from Mars's Mac, recorded run)

## How Base44 and Oasis work together

- **Base44 is everything the owner and the jury see:** sign-up, the call, the owner board (/owner), the agent room replay (/team), the business's own website, the press tab, the carousel and the clip. Built with Base44's builder, entities, server functions and the AI gateway.
- **Base44 also builds the client's website:** the Site Builder agent writes the brief in Oasis, and the app sends it to the Base44 API, which builds M&T's one-page site.
- **Oasis is the agency's back office:** one room per business, 9 teammates (Brain: Visibility Monitor, Strategist, Copywriter, Critic; Studio: Site Builder, GEO Engineer, Press Agent, Carousel Maker, Video Editor) who hand work to each other with @mentions and threads, so every decision is visible.
- **The bridge:** the app posts each event into the room through the Oasis REST API (new business, call summary, scores, built site, rendered carousel) and reads the room back into the board and the agent room. 56 messages in the M&T room today, 15 of them from the Critic.
- **The Critic is a real gate:** it rejected the first page drafts (49 to 61/100), passed the AI files at 96 and the press pitches at 72, and nothing goes out without the owner's yes.

## SDKs / tools used
Base44 (TanStack Start, Base44 SDK, AI gateway, Base44 API for site building) · Oasis (REST API + MCP, 9 teammates) · Vapi (voice call) · Perplexity (AI visibility checks) · ffmpeg render server (carousel and clip) · GitHub

## GitHub (optional)
https://github.com/squidgyseth/my-guy
⚠️ The repo is PRIVATE: make it public before pasting (Seth, Settings → Danger zone → Change visibility), or leave the field empty.

## LinkedIn post link (optional)
⚠️ Marceau posts the text below, then pastes the link here.

## Cover image (optional)
`public/brand/cover.jpg` (homepage screenshot: "Everyone has a guy. Now your company does too." with the plush Guy). Public link: https://raw.githubusercontent.com/squidgyseth/my-guy/cover-image/public/brand/cover.jpg

---

## LinkedIn post (Best Content prize, must be live before 16:00)

> Today at the Madison Avenue hackathon we built My Guy: the marketing guy every plumber never had.
>
> People now ask ChatGPT "who's a good plumber near me?" If the AI doesn't name you, you don't get the call.
>
> We picked M&T Plumbing & Heating, a family firm since 1946, two blocks from the venue. Asked AI the questions their customers ask. Named in 0 of 5 answers.
>
> So My Guy calls the owner, and nine AI agents do the agency job in one room. The Brain decides the message. The Studio builds the website, pitches local press, makes the posts and the clip. A Critic blocks anything unproven.
>
> Best part: the Critic sent back every page draft. Not because the writing was bad, because it had no proof and none of the owner's own words. That's exactly why the agent picks up the phone.
>
> Built on @Base44 and @Oasis.
>
> Thanks @Plug and Play, @localhost:nyc, @Somya Gupta and @Olivia Iarmak for the day.

Type the tags in LinkedIn so they resolve: Plug and Play, Base44, localhost:nyc, Somya Gupta, Olivia Iarmak, Oasis. Attach a screenshot of /owner or of the Critic's verdict.

---

## Demo path (for the pitch)
1. `/` home → 2. `/team` the agents talking (Brain then Studio) → 3. `/owner` the owner board → 4. click through: Your website (`/mt`), Press, Instagram.
