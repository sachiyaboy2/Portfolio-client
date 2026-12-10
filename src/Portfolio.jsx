import { WhatsAppInput, WhatsAppLink } from "./WhatsApp";
import ProjectArt from "./ProjectArt";
import React, {
  useState,
  useEffect,
  useRef,
  lazy,
  Suspense,
  Component,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  Minus,
  Code2,
  Layers,
  Command,
  Menu,
  X,
  Check,
  Send,
  Box,
  Globe,
  MousePointer2,
} from "lucide-react";
import { api, write } from "./api";
import { initialSettings, initialProjects, initialServices } from "./content";
const Workspace = lazy(() => import("./Workspace"));
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? <StaticScene /> : this.props.children;
  }
}
function StaticScene() {
  return (
    <div className="static-workspace">
      <div className="static-monitor">
        <img src="/workspace-display.webp" alt="Vexa Studio monitor with a luminous mint and violet waveform" />
      </div>
      <div className="static-keyboard" />
    </div>
  );
}
function ProjectDialog({ project, onClose }) {
  const shopProductId = project.shopProductId;
  const ref = useRef();
  const [image, setImage] = useState(0);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <button
        className="icon-button close-dialog"
        aria-label="Close project"
        onClick={onClose}
      >
        <X />
      </button>
      <span className="eyebrow">PROJECT NOTES / {project.category}</span>
      <h2 id="project-dialog-title">{project.title}</h2>
      {project.images?.length > 0 ? (
        <>
          <img
            className="project-detail-image"
            src={`/api/media/${project.images[image]}`}
            alt={`${project.title} screenshot ${image + 1}`}
          />
          <div className="image-tabs">
            {project.images.map((id, i) => (
              <button
                key={id + i}
                aria-label={`View screenshot ${i + 1}`}
                aria-pressed={i === image}
                onClick={() => setImage(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="muted">
          Screenshots and live links will be added when ready.
        </p>
      )}
      <p className="preserve-lines">{project.description || project.summary}</p>
      <div className="chips">
        {project.stack?.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <div className="dialog-links">
        {shopProductId && <a className="button primary" href={"/projects?get="+shopProductId}>Get this project <ArrowUpRight size={16}/></a>}
        {project.demoUrl && (
          <a
            className="button"
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Visit live project <ArrowUpRight size={17} />
          </a>
        )}
        {project.repoUrl && (
          <a
            className="button secondary"
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Source code <Code2 size={17} />
          </a>
        )}
      </div>
    </dialog>
  );
}
export default function Portfolio() {
  const [data, setData] = useState({
    settings: initialSettings,
    projects: initialProjects,
    services: initialServices,
    testimonials: [],
  });
  const [preview, setPreview] = useState(false);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState("All work");
  const [selected, setSelected] = useState(null);
  const [service, setService] = useState(0);
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(Date.now());
  const reduced = useReducedMotion();
  const [scene, setScene] = useState(false);
  const [webGL, setWebGL] = useState(true);
  const hero = useRef(null);
  useEffect(() => {
    if (reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = hero.current;
    let frame = 0, x = 0, y = 0;
    function paint() {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (y - rect.top) / rect.height));
      el.style.setProperty("--light-x", px * 100 + "%");
      el.style.setProperty("--light-y", py * 100 + "%");
      el.style.setProperty("--light-hue", String(158 + Math.round(px * 118)));
    }
    function move(event) {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const prop of ["--light-x", "--light-y", "--light-hue"]) el.style.removeProperty(prop);
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    return () => {
      reset();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
    };
  }, [reduced]);
  useEffect(() => {
    Promise.all([api("/public"), api("/auth/session")])
      .then(([d]) => {
        setData({ ...d, settings: d.settings || initialSettings });
        setReady(true);
      })
      .catch(() => setPreview(true));
  }, []);
  useEffect(() => {
    if (
      reduced ||
      !matchMedia("(min-width: 800px)").matches ||
      navigator.connection?.saveData
    )
      return;
    let active = true;
    const timer = setTimeout(() => {
      try {
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl2");
        if (active) {
          setWebGL(Boolean(gl));
          setScene(Boolean(gl));
        }
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch { if (active) setWebGL(false); }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [reduced]);
  const s = data.settings;
  const categories = [
    "All work",
    ...new Set(data.projects.map((p) => p.category)),
  ];
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.target));
      await write("/contact", "POST", { ...body, startedAt: started.current });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  const reveal = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.55 },
      };
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a className="brand" href="#" aria-label="VEXA Studio home">
          <img src="/vexa-mark.svg" alt="" />
          <span>
            VEXA<small>STUDIO</small>
          </span>
        </a>
        <nav className={menu ? "nav open" : "nav"} aria-label="Main navigation">
          {[
            ["Work", "work"],
            ["Services", "services"],
            ["About", "about"],
          ].map(([name, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
              {name}
            </a>
          ))}
          <a href="/projects">Projects</a>
          <a
            className="nav-contact"
            href="#contact"
            onClick={() => setMenu(false)}
          >
            Let’s talk <ArrowUpRight size={16} />
          </a>
        </nav>
        <button
          className="mobile-menu icon-button"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main id="main">
        <section className="hero" ref={hero}>
          <div className="hero-grid" />
          <motion.div className="hero-copy" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{duration:0.55}}>
            <div className="availability">
              <span /> {s.availability}
            </div>
            <h1>
              {s.heroTitle.split("\n").map((line, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <br />}
                  <span className={i ? "gradient-type" : ""}>{line}</span>
                </React.Fragment>
              ))}
            </h1>
            <p>{s.heroDescription}</p>
            <div className="hero-actions">
              <a className="button primary" href="/projects">
                Explore projects <ArrowUpRight size={18} />
              </a>
              <a className="text-link" href="#contact">
                Have an idea? <ArrowRight size={17} />
              </a>
            </div>
            <div className="hero-byline">
              <span className="avatar">SN</span>
              <div>
                Independent thinking. Full-stack building.
                <small>J.M. Sachintha Nirwan · Full-Stack Developer</small>
              </div>
            </div>
          </motion.div>
          <div className="scene-wrap">
            <div className="scene-halo" />
            <div className="scene-label">
              <span className="tiny-dot" /> STUDIO WORKSPACE
              <span>{scene ? "3D" : "STILL"}</span>
            </div>
            <div className="scene">
              {scene ? (
                <SceneBoundary onFail={() => { setScene(false); setWebGL(false); }}>
                  <Suspense fallback={<StaticScene />}>
                    <Workspace />
                  </Suspense>
                </SceneBoundary>
              ) : (
                <StaticScene />
              )}
            </div>
            <div className="scene-tag tag-react">
              <Code2 size={16} /> React
            </div>
            <div className="scene-tag tag-node">
              <Box size={16} /> Node.js
            </div>
            <div className="scene-caption">
              <span>
                <Command size={13} />{" "}
                {scene ? "DRAG TO EXPLORE" : "BUILT WITH PURPOSE"}
              </span>
              {webGL && <button onClick={() => setScene(!scene)} aria-pressed={scene}>
                {scene ? "Pause 3D" : "Enable 3D"}
              </button>}
            </div>
          </div>
          <div className="hero-bottom">
            <span>DESIGN WITH INTENT. BUILD WITH CARE.</span>
            <a href="#work">
              SCROLL TO DISCOVER ↓
            </a>
          </div>
        </section>
        <div className="stack-band">
          <span>THE BUILDING BLOCKS</span>
          <div>
            <b>React</b>
            <b>Node.js</b>
            <b>Express</b>
            <b>MongoDB</b>
            <b>Tailwind CSS</b>
          </div>
          <Code2 size={20} />
        </div>
        <section id="work" className="section work-section">
          <motion.div {...reveal} className="section-heading">
            <div>
              <span className="eyebrow">01 / SELECTED WORK</span>
              <h2>
                Built to solve.
                <br />
                <em>Designed to connect.</em>
              </h2>
            </div>
            <p>
              A growing collection of web applications and digital experiences.
              Each one, a new challenge to think through.
            </p>
          </motion.div>
          <div className="filters" aria-label="Filter projects">
            {categories.map((c) => (
              <button
                key={c}
                className={filter === c ? "active" : ""}
                onClick={() => setFilter(c)}
                aria-pressed={filter === c}
              >
                {c}
                {c === "All work" && (
                  <small>{String(data.projects.length).padStart(2, "0")}</small>
                )}
              </button>
            ))}
          </div>
          <div className="project-grid">
            {data.projects
              .filter((p) => filter === "All work" || p.category === filter)
              .map((p, i) => (
                <motion.article
                  {...reveal}
                  key={p._id}
                  className="project-card"
                >
                  <button
                    className="project-cover"
                    onClick={() => setSelected(p)}
                    aria-label={`Explore ${p.title}`}
                  >
                    {p.images?.length ? (
                      <img
                        src={`/api/media/${p.images[0]}`}
                        alt={`${p.title} preview`}
                        loading="lazy"
                      />
                    ) : (
                      <ProjectArt index={p.order ?? i} title={p.title} />
                    )}
                    <span className="project-open">
                      <ArrowUpRight size={22} />
                    </span>
                  </button>
                  <div className="project-meta">
                    <div>
                      <span className="eyebrow">{p.category}</span>
                      <h3>
                        <button onClick={() => setSelected(p)}>
                          {p.title}
                        </button>
                      </h3>
                    </div>
                    <span className="project-number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p>{p.summary}</p>
                </motion.article>
              ))}
          </div>
          {!data.projects.length && (
            <p className="muted">
              New work is being prepared. Let’s talk about what you’re building.
            </p>
          )}
        </section>
        <section id="services" className="section services-section">
          <div className="services-intro">
            <span className="eyebrow">02 / HOW I CAN HELP</span>
            <h2>
              Your ambition.
              <br />
              <em>My attention.</em>
            </h2>
            <p>
              From your first website to a tool that makes the working day
              simpler. Let’s find the right fit.
            </p>
            <a className="text-link" href="#contact">
              Discuss your project <ArrowUpRight size={18} />
            </a>
            <div className="service-symbol" aria-hidden="true">
              <Layers strokeWidth={0.7} />
              <span>IDEA → INTERFACE → EXPERIENCE</span>
            </div>
          </div>
          <div className="service-list">
            {data.services.map((item, i) => (
              <div
                className={`service-row ${service === i ? "expanded" : ""}`}
                key={item._id}
              >
                <button
                  onClick={() => setService(service === i ? -1 : i)}
                  aria-expanded={service === i}
                  aria-controls={`service-${i}`}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  {service === i ? <Minus size={20} /> : <Plus size={20} />}
                </button>
                <div id={`service-${i}`} hidden={service !== i}>
                  <p>{item.description}</p>
                  <a href="#contact">
                    Let’s explore it <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section id="about" className="section about-section">
          <motion.div {...reveal} className="about-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <img src="/vexa-mark.svg" alt="VEXA Studio emblem" />
            <span className="about-code">&lt;developer /&gt;</span>
            <span className="about-coordinate">
              CURIOSITY IS THE STARTING POINT.
            </span>
          </motion.div>
          <div className="about-copy">
            <span className="eyebrow">03 / THE PERSON BEHIND THE PIXELS</span>
            <h2>
              A developer’s mind.
              <br />
              <em>A maker’s heart.</em>
            </h2>
            <p className="preserve-lines">{s.about}</p>
            <div className="signature">
              Sachintha Nirwan <span>FOUNDER, VEXA STUDIO</span>
            </div>
            <div className="chips">
              <span>MERN stack</span>
              <span>Web design</span>
              <span>Always learning</span>
            </div>
          </div>
        </section>
        <section className="section process-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">04 / A CLEAR WAY FORWARD</span>
              <h2>
                Good work starts
                <br />
                <em>with a conversation.</em>
              </h2>
            </div>
            <p>
              No unnecessary complexity. Just a considered process, from the
              first question to the final details.
            </p>
          </div>
          <div className="process-grid">
            {[
              [
                "01",
                "Discover",
                "Understand your idea, your users and what success should look like.",
              ],
              [
                "02",
                "Define & design",
                "Agree on the scope and shape the structure, flow and visual direction.",
              ],
              [
                "03",
                "Build & refine",
                "Develop the experience, review it together and test the details.",
              ],
              [
                "04",
                "Launch & hand over",
                "Prepare for release and make sure you know how to manage what’s next.",
              ],
            ].map(([n, t, p]) => (
              <div key={n}>
                <span>
                  {n}
                  <ArrowRight size={18} />
                </span>
                <h3>{t}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>
        {data.testimonials?.length > 0 && (
          <section className="section">
            <span className="eyebrow">CLIENT WORDS</span>
            <div className="testimonial-grid">
              {data.testimonials.map((t) => (
                <blockquote key={t._id}>
                  <p>“{t.quote}”</p>
                  <footer>
                    {t.name}
                    <small>{t.role}</small>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}
        <section id="contact" className="section contact-section">
          <div>
            <span className="eyebrow">05 / YOUR NEXT CHAPTER</span>
            <h2>
              Something in mind?
              <br />
              <em>Let’s make it real.</em>
              <span className="contact-spark">↗</span>
            </h2>
            <p>
              Tell me a little about your idea. We’ll start with a conversation
              and see where it can go.
            </p>
            <span className="contact-note">
              <span className="tiny-dot" />
              {s.availability}
            </span>
            <WhatsAppLink number={s.whatsapp} className="contact-address">
              Chat on WhatsApp <ArrowUpRight size={16} />
            </WhatsAppLink>
          </div>
          <div className="contact-form-wrap">
            {sent ? (
              <div className="success-panel" role="status">
                <Check size={36} />
                <h3>Your idea is in the inbox.</h3>
                <p>Thanks for sharing your idea. We'll follow up on WhatsApp.</p>
                <button
                  className="text-link"
                  onClick={() => {
                    setSent(false);
                    started.current = Date.now();
                  }}
                >
                  Send another message <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div className="form-row">
                  <label>
                    Your name
                    <input
                      name="name"
                      required
                      maxLength={100}
                      placeholder="What should I call you?"
                      autoComplete="name"
                    />
                  </label>
                  <label>
                    WhatsApp number
                    <WhatsAppInput required />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    Company <span>(optional)</span>
                    <input
                      name="company"
                      maxLength={200}
                      placeholder="Your company or studio"
                      autoComplete="organization"
                    />
                  </label>
                  <label>
                    What can I help with?
                    <select name="service">
                      <option value="">Let’s figure it out</option>
                      {data.services.map((item) => (
                        <option key={item._id}>{item.title}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  A little about your idea
                  <textarea
                    name="message"
                    required
                    minLength={20}
                    maxLength={5000}
                    rows={4}
                    placeholder="What are you looking to build?"
                  />
                </label>
                <label className="honeypot" aria-hidden="true">
                  Leave blank
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
                <p className="privacy-note">
                  Your details are used only to respond to your enquiry and
                  manage our conversation.
                </p>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                {preview && (
                  <p className="preview-note">
                    Portfolio preview — messaging becomes available when the
                    backend is connected.
                  </p>
                )}
                <button
                  className="button primary send-button"
                  disabled={busy || !ready}
                >
                  {busy ? "Sending…" : "Send your idea"}
                  <Send size={17} />
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <a className="brand" href="#">
          <img src="/vexa-mark.svg" alt="" />
          <span>
            VEXA<small>STUDIO</small>
          </span>
        </a>
        <p>Thoughtfully built. Always evolving.</p>
        <div>
          {s.github && (
            <a href={s.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          )}
          {s.linkedin && (
            <a href={s.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
          )}
          <a href="/admin">Studio login ↗</a>
        </div>
        <small>© {new Date().getFullYear()} VEXA Studio</small>
      </footer>
      {selected && (
        <ProjectDialog project={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
