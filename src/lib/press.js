// Press Agent output for M&T, read from the Oasis room "mt-plumbing"
// (thread b1440334-bcf5-4139-a96f-2cfce484d6d2): five pitches by the Press Agent,
// passed by the Critic for private drafting at 33/46 (71.7%), no hard fails.
// The pitch copy is the Critic-passed text, unchanged. Each contact route was
// checked on the outlet's own site; `contact.checked_on` is the page that shows it.
// Nothing here has been sent: sending waits for the owner's approval (see press-fns.js).

export const PRESS_REVIEW = {
  agent: "Press Agent",
  critic: { points: 33, max: 46, percent: 71.7, pass_mark: 70, decision: "pass", hard_fails: 0 },
  scope: "Passed for private drafting only. No outreach until the owner approves the final copy and each recipient.",
  oasis: {
    room_id: "69c06694-b370-496e-828e-2a34f7657060",
    thread_id: "b1440334-bcf5-4139-a96f-2cfce484d6d2",
    pitches_message_id: "f310188c-30e5-4c34-a06a-c0e9c322063a",
    critic_message_id: "05010c96-7b9c-490c-9bf7-9bef1cc99b9a",
  },
  story_angle:
    "What gets passed down in a family plumbing business? One firsthand memory about learning the trade, paired with a photo the family can clear for editorial use.",
};

// What the owner must confirm before any pitch can go. Shared by all five.
export const OWNER_CONFIRMS = [
  { id: "story", label: "One firsthand story about learning the trade or passing it on, and a quote we may use word for word" },
  { id: "spokesperson", label: "Who speaks for M&T (name and title), and a yes to be named and interviewed" },
  { id: "photo", label: "A photo with date, caption, credit and permission for editorial use" },
  { id: "sender", label: "Who the email comes from and where replies go" },
];

export const PITCHES = [
  {
    "id": "ev-grieve",
    "outlet": "EV Grieve",
    "angle": "Its reporting on Gizmo, the longtime First Avenue sewing and repair shop, shows how a neighborhood trade can be the story.",
    "coverage": "https://evgrieve.com/2024/01/longtime-east-village-sewing-shop-gizmo.html",
    "contact": {
      "email": "grieve98@gmail.com",
      "note": "Tips address on the homepage",
      "checked_on": "https://evgrieve.com/"
    },
    "subject": "A family plumbing story on East 13th Street",
    "body": "Hi EV Grieve,\n\nYour coverage of Gizmo made me think of another neighborhood trade. M&T Plumbing & Heating is a family firm based at 120 East 13th Street and has been in business since 1946. The part I'd like to explore is what a plumber learns from the person who taught them, and what they pass on. Would you be interested in a short conversation with the owner?\n\nThanks,\n[OWNER TO CONFIRM: sender name]"
  },
  {
    "id": "village-sun",
    "outlet": "The Village Sun",
    "angle": "Covers Union Square and the East Village. Its piece on David's Shoe & Watch Repair told a Village story through the person behind a local trade.",
    "coverage": "https://thevillagesun.com/lifting-a-glass-to-closing-davids-shoe-watch-repair",
    "contact": {
      "form": "https://thevillagesun.com/contact",
      "note": "\"Send us a news tip!\" form, no public email",
      "checked_on": "https://thevillagesun.com/contact"
    },
    "subject": "The people behind a Village plumbing firm",
    "body": "Hi Village Sun editors,\n\nYour piece on David's Shoe & Watch Repair told a neighborhood story through one person's work. I thought of M&T Plumbing & Heating, a family firm in business since 1946 that is based on East 13th Street. A short profile could start with the owner's first memory of learning the trade and get at what has changed in the work since then. Would you consider a brief profile?\n\nThanks,\n[OWNER TO CONFIRM: sender name]"
  },
  {
    "id": "amny",
    "outlet": "amNewYork",
    "angle": "Its East Village profile of the family behind McSorley's shows a fit for a people-first story about carrying on a Manhattan family business.",
    "coverage": "https://www.amny.com/lifestyle/eat-and-drink/a-family-affair-that-woman-at-mcsorleys-in-the-east-village/",
    "contact": {
      "form": "https://schnepsmedia.typeform.com/to/rwZOHoPo#site_source=amNY",
      "note": "Story ideas and editorial form, no public email",
      "checked_on": "https://www.amny.com/contact-us/"
    },
    "subject": "How a Manhattan family passes down a trade",
    "body": "Hi amNewYork editors,\n\nYour McSorley's piece looked at what it means to grow up around a family business and then work in it. There's a trades version of that story at M&T Plumbing & Heating, a family firm based on East 13th Street and in business since 1946. I'd start with one thing the owner learned from family that still matters on the job. Would you be open to a short owner interview?\n\nThanks,\n[OWNER TO CONFIRM: sender name]"
  },
  {
    "id": "village-preservation",
    "outlet": "Village Preservation | Small Business, Big History",
    "angle": "Its neighborhood map pairs independent businesses with the history of their blocks. Check program fit before proposing an entry.",
    "coverage": "https://www.villagepreservation.org/2022/12/02/small-business-big-history-mapping-neighborhood-stores-and-stories-past-and-present/",
    "contact": {
      "email": "info@gvshp.org",
      "note": "Address the program page gives (GVSHP is Village Preservation's former name)",
      "checked_on": "https://villagepreservation.org/campaign-update/explore-more-local-small-businesses-with-big-history/"
    },
    "subject": "Could an East 13th Street plumbing firm fit your history map?",
    "body": "Hi Village Preservation team,\n\nI like how Small Business, Big History gives people a reason to look more closely at the blocks they walk every day. M&T Plumbing & Heating is a family firm in business since 1946, now based at 120 East 13th Street. Could a plumbing office be a fit for the map if we can document how long the firm has been on the block?\n\nThanks,\n[OWNER TO CONFIRM: sender name]",
    "owner_confirms_extra": [
      {
        "id": "move_date",
        "label": "When M&T moved to East 13th Street, and a document that shows it"
      }
    ]
  },
  {
    "id": "union-square",
    "outlet": "Union Square Partnership | Humans of Union Square",
    "angle": "The neighborhood series profiles people behind local businesses, including the family behind Adonis Barbershop. Check geographic eligibility before outreach.",
    "coverage": "https://www.unionsquarenyc.org/usqnews/humans-of-union-square",
    "contact": {
      "email": "info@unionsquarenyc.org",
      "note": "\"Know someone who should be featured?\" on the series page",
      "checked_on": "https://www.unionsquarenyc.org/usqnews/humans-of-union-square"
    },
    "subject": "A family tradesperson for Humans of Union Square",
    "body": "Hi Union Square Partnership team,\n\nI liked that your Adonis Barbershop profile focused on the people behind the business. M&T Plumbing & Heating is a family firm based at 120 East 13th Street and has been in business since 1946. For a short profile, I'd start with what the owner remembers about learning the work. Would you consider the owner for Humans of Union Square?\n\nThanks,\n[OWNER TO CONFIRM: sender name]",
    "owner_confirms_extra": [
      {
        "id": "district",
        "label": "120 East 13th Street sits inside the Union Square Partnership district (check the district map)"
      }
    ]
  },
];

export function wordCount(text) {
  return String(text || "")
    .replace(/\[[^\]]*\]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}
