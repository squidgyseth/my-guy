import "./crew.css";

const crew = [
  {
    id: "intake",
    name: "The caller",
    color: "#ffdd68",
    role: "Gets the job story in your own words.",
  },
  {
    id: "auditor",
    name: "The auditor",
    color: "#adc8ff",
    role: "Checks which businesses local AI answers mention.",
  },
  {
    id: "strategist",
    name: "The strategist",
    color: "#ffaacd",
    role: "Chooses the customer question your page should answer.",
  },
  {
    id: "copywriter",
    name: "The copywriter",
    color: "#cbbbff",
    role: "Turns your account into a clear answer for customers.",
  },
  {
    id: "critic",
    name: "The critic",
    color: "#dbddd5",
    role: "Checks the wording against the facts before you review it.",
  },
];
const file = (id) => "/brand/crew/" + id + ".webp";

function MascotFilm() {
  // The animated image also plays inside editors that restrict video autoplay.
  return (
    <img
      className="gf-film"
      src="/brand/anim/transparent/mascot-wave.webp"
      width="512"
      height="512"
      decoding="sync"
      fetchPriority="high"
      alt="My Guy, the red-capped plush mascot, waving and giving a thumbs up"
    />
  );
}

function CrewCall({ primary }) {
  return (
    <>
      <section className="gf-call-hero gf-pad">
        <div>
          <p className="gf-eyebrow">AI marketing for local trades</p>
          <h1>
            Everyone has a guy.
            <br />
            Now your shop
            <br />
            does too<span>.</span>
          </h1>
          <p className="gf-lead">
            Tell your guy about a job. His crew turns the details into local
            answers for your website and checks where customers find you in AI
            search.
          </p>
          <div className="gf-actions">
            {primary}
            <a className="gf-text" href="#guy-crew">
              Meet the crew ↓
            </a>
          </div>
        </div>
        <div className="gf-hero-portrait">
          <MascotFilm />
        </div>
      </section>
      <section className="gf-pad gf-roster" id="guy-crew">
        <p className="gf-eyebrow">The crew</p>
        <h2>One job. Five sets of hands.</h2>
        <div className="gf-cards">
          {crew.map((c) => (
            <article key={c.id} style={{ "--tint": c.color }}>
              <img loading="lazy" src={file(c.id)} alt="" />
              <h3>{c.name}</h3>
              <p>{c.role}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function GuyFront({
  children,
  primaryHref = "#guy-start",
  primaryLabel = "Get my guy",
  exampleHref,
  ownerHref,
  footer,
}) {
  const primary = (
    <a className="gf-pill" href={primaryHref}>
      {primaryLabel} ↗
    </a>
  );
  return (
    <div className="guy-front gf-call" id="guy-top">
      <header className="gf-nav gf-pad">
        <a className="gf-wordmark" href="#guy-top">
          <img src="/brand/mark.svg" alt="" />
          My Guy
        </a>
        <nav aria-label="My Guy navigation">
          {exampleHref && <a href={exampleHref}>M&amp;T example</a>}
          {ownerHref && <a href={ownerHref}>Workspace</a>}
          <a href="#guy-crew">The crew</a>
          {primary}
        </nav>
      </header>
      <main>
        <CrewCall primary={primary} />
        <section className="gf-pad gf-start" id="guy-start">
          <div>
            <p className="gf-eyebrow">Getting started</p>
            <h2>It starts with your story.</h2>
            <p>
              Tell us which jobs you want and where you work. Choose how your
              guy should reach you.
            </p>
          </div>
          <div className="gf-start-content">{children || primary}</div>
        </section>
      </main>
      <footer className="gf-nav gf-pad">
        <span>My Guy · New York</span>
        <div>{footer || <a href="#guy-top">Back to top ↑</a>}</div>
      </footer>
    </div>
  );
}
