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
const file = (id) =>
  id === "mascot" ? "/brand/mascot.webp" : "/brand/crew/" + id + ".webp";

function MascotFilm() {
  // The transparent loop sits straight on the page: no video, no white box.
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
        <div className="gf-hero-copy">
          <p className="gf-eyebrow">AI marketing for local trades</p>
          <h1>
            Everyone has a guy.
            <br />
            Now your company does too<span>.</span>
          </h1>
          <p className="gf-lead">
            Tell us about your company and the work you want more of. We’ll
            build a website around what you do best and create content that
            helps your company rank higher in traditional search results and
            appear more often in AI recommendations.
          </p>
          <div className="gf-actions">
            {primary}
            <a className="gf-pill" href="/signup">
              Get my guy ↗
            </a>
            <a className="gf-text" href="#guy-crew">
              Meet the crew ↓
            </a>
          </div>
        </div>
        <figure className="gf-hero-portrait">
          <MascotFilm />
          <figcaption>
            My Guy <span>Intake &amp; field notes</span>
          </figcaption>
        </figure>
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
          <img src="/brand/logo.png" alt="" />
          My Guy
        </a>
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