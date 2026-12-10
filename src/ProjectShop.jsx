import "./project-shop.css";
import { WhatsAppInput } from "./WhatsApp";
import ProjectArt from "./ProjectArt";
import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  Layers3,
  ScanBarcode,
  Search,
  Code2,
  Store,
  Handshake,
  Play,
  Shirt,
  Utensils,
  X,
} from "lucide-react";
import { api, write } from "./api";
import { plans, money } from "./projects";

const optionIcons = { source: Code2, launch: Store, agency: Handshake };
const icons = {
  Dining: Utensils,
  Dress: Shirt,
  Book: BookOpen,
  Scan: ScanBarcode,
  Briefcase: BriefcaseBusiness,
  Layers: Layers3,
};
function Cover({ product }) {
  const Icon = icons[product.glyph];
  return (
    <div className="catalog-cover" aria-hidden="true">
      <div className="cover-track" />
      <div className="cover-object">
        <i />
        <i />
        <i />
        <b>
          <Icon size={48} strokeWidth={1.15} />
        </b>
      </div>
    </div>
  );
}
function ProductCover({ product }) {
  const [failed, setFailed] = useState("");
  if (product.coverUrl && failed !== product.coverUrl) {
    return (
      <img
        className="catalog-cover shop-photo"
        src={product.coverUrl}
        alt={product.title}
        loading="lazy"
        onError={() => setFailed(product.coverUrl)}
      />
    );
  }
  if (product.homeVisual)
    return (
      <div className="catalog-home-art">
        <ProjectArt
          title={product.homeVisual.title}
          index={product.homeVisual.index}
        />
      </div>
    );
  return <Cover product={product} />;
}
function Dialog({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const previous = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      previous?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="shop-dialog"
      aria-labelledby="shop-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="shop-sheet">
        <div className="sheet-head">
          <h2 id="shop-title">{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Demo({ product, live, order, buyLabel }) {
  const [selected, setSelected] = useState(0);
  const [saved, setSaved] = useState([]);
  return (
    <>
      <p className="sheet-copy">
        Choose an item below to try this workflow. Your changes stay in this
        preview.
      </p>
      <div className="sample" style={{ "--accent": product.color }}>
        <h3>{product.heading}</h3>
        <div className="sample-list">
          {product.items.map((item, i) => (
            <button
              key={item}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              {item}
              {saved.includes(i) ? (
                <Check size={18} aria-label="Completed" />
              ) : (
                <i className="sample-radio" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
        <button
          className="button primary"
          disabled={saved.includes(selected)}
          onClick={() => setSaved([...saved, selected])}
        >
          {saved.includes(selected) ? product.done : product.action}
        </button>
        <p aria-live="polite">
          {saved.length
            ? product.done +
              " · " +
              saved.length +
              " of " +
              product.items.length
            : ""}
        </p>
      </div>
      <div className="sheet-foot">
        {live && (
          <a href={live} target="_blank" rel="noreferrer">
            Open live project ↗
          </a>
        )}
        <button className="button secondary" onClick={order}>
          {buyLabel} <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
function pay(checkout) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = checkout.url;
  for (const [key, value] of Object.entries(checkout.fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    form.append(input);
  }
  document.body.append(form);
  form.submit();
}
function Purchase({ product, config, refresh, close }) {
  const [plan, setPlan] = useState("");
  const [agency, setAgency] = useState("agency");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const requestId = useRef(null);
  const sending = useRef(false);
  const options = plans.map(([id, title, description]) => [
    id,
    config?.page?.[id + "Title"] || title,
    config?.page?.[id + "Description"] || description,
  ]);
  const source = plan === "source";
  const [payByCard, setPayByCard] = useState(false);
  const cardAvailable = source && config && config.checkout !== "invoice";
  const card = cardAvailable && payByCard;
  async function submit(e) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      requestId.current ||= crypto.randomUUID();
      await api("/auth/session");
      const res = await write("/shop/orders", "POST", {
        ...data,
        accepted: true,
        ...(source ? { expectedAmount: config.prices[product.id] } : {}),
        requestId: requestId.current,
        product: product.id,
        plan: plan === "agency" ? agency : plan,
      });
      if (res.checkout) pay(res.checkout);
      else setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  if (result)
    return (
      <div className="received">
        <Check />
        <h3>{source ? "Order received" : "Request received"}</h3>
        <p>
          {source
            ? "The studio will send your invoice on WhatsApp and arrange the licence and source handover."
            : "The studio will review your requirements and reply on WhatsApp."}
        </p>
        <small>Reference {result.ref}</small>
        <button className="button primary" onClick={close}>
          Done
        </button>
      </div>
    );
  if (!plan)
    return (
      <>
        <p className="sheet-copy">
          Choose how you want to use {product.title}.
        </p>
        <div className="plan-list">
          {options.map(([id, title, desc]) => {
            const Icon = optionIcons[id];
            return (
              <button key={id} onClick={() => setPlan(id)}>
                <span className="option-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{desc}</small>
                  <b className="option-terms">
                    {id === "source"
                      ? money(config.prices[product.id])
                      : "Request a quote"}
                  </b>
                </span>
                <ArrowRight size={18} />
              </button>
            );
          })}
        </div>
      </>
    );
  return (
    <form className="shop-form" onSubmit={submit}>
      <button
        type="button"
        className="back-plan"
        onClick={() => {
          setPlan("");
          setPayByCard(false);
          setError("");
          requestId.current = null;
        }}
      >
        <ArrowLeft size={15} /> Change option
      </button>
      <div className="cost">
        <strong>{options.find((p) => p[0] === plan)[1]}</strong>
        <b>
          {source
            ? config
              ? money(config.prices[product.id])
              : "Price unavailable"
            : "By quotation"}
        </b>
      </div>
      <p className="sheet-copy">
        {source
          ? "Frontend, backend and setup guide for one business. Hosting and deployment are separate. Source is delivered after payment confirmation."
          : "Branding, setup and any recurring hosting fees are itemised before you commit. Nothing is charged now."}
      </p>
      {plan === "agency" && (
        <label>
          Licence type
          <select value={agency} onChange={(e) => setAgency(e.target.value)}>
            <option value="agency">Agency resale</option>
            <option value="exclusive">Exclusive product rights</option>
          </select>
        </label>
      )}
      <div className="two-fields">
        <label>
          Your name
          <input
            name="name"
            required
            minLength="2"
            maxLength="100"
            autoComplete="name"
          />
        </label>
        <label>
          Business name
          <input
            name="company"
            required
            maxLength="150"
            autoComplete="organization"
          />
        </label>
      </div>
      <label>
        WhatsApp number
        <WhatsAppInput required />
      </label>
      {cardAvailable && (
        <label>Payment method
          <select value={payByCard ? "card" : "invoice"} onChange={e => setPayByCard(e.target.value === "card")}>
            <option value="invoice">Invoice via WhatsApp</option>
            <option value="card">Pay online with PayHere</option>
          </select>
        </label>
      )}
      {card && (
        <>
          <label>
            Billing email for PayHere
            <input
              name="billingEmail"
              type="email"
              required
              maxLength="254"
              autoComplete="email"
            />
          </label>
          <div className="two-fields">
            <label>
              Billing address
              <input required name="address" maxLength="180" />
            </label>
            <label>
              City
              <input required name="city" maxLength="100" />
            </label>
          </div>
        </>
      )}
      <label>
        {plan === "launch"
          ? "Brand, domain and launch requirements"
          : "Anything we should know? (optional)"}
        <textarea
          rows="2"
          name="details"
          maxLength="1800"
          required={plan === "launch"}
        />
      </label>
      <label className="consent">
        <input type="checkbox" required />
        {source
          ? "I understand this order is for a single-business licence. Resale and exclusive rights require a separate agreement."
          : "I agree to be contacted about this quotation."}
      </label>
      {error && (
        <p role="alert" className="shop-error">
          {error}
        </p>
      )}
      {!config ? (
        <button type="button" className="button secondary" onClick={refresh}>
          Reconnect to ordering
        </button>
      ) : (
        <button disabled={busy} className="button primary">
          {busy
            ? "Sending…"
            : card
              ? config.checkout === "sandbox"
                ? "Continue to test checkout"
                : "Continue to payment"
              : source
                ? "Place order · pay by invoice"
                : "Send quote request"}
          <ArrowRight size={16} />
        </button>
      )}
    </form>
  );
}
function Receipt({ receiptKey }) {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [count, retry] = useState(0);
  useEffect(() => {
    let active = true,
      timer,
      tries = 0;
    async function check() {
      try {
        const s = await api("/shop/receipt/" + encodeURIComponent(receiptKey));
        if (!active) return;
        setStatus(s);
        setError("");
        if (s.payment === "pending" && ++tries < 8)
          timer = setTimeout(check, 2500);
      } catch {
        if (active) setError("Unable to retrieve this payment status.");
      }
    }
    check();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [receiptKey, count]);
  return (
    <section className="receipt-box" aria-live="polite">
      <h2>Order status</h2>
      <p>
        {error ||
          (status
            ? (status.mode === "sandbox" ? "Test checkout · " : "") +
              status.payment
            : "Checking your order…")}
      </p>
      {status && (
        <>
          <small>Reference {status.ref}</small>
          {status.payment === "paid" && (
            <p>
              The studio will contact you on WhatsApp to arrange source delivery.
            </p>
          )}
          {status.payment === "pending" &&
            new URLSearchParams(location.search).has("cancelled") && (
              <p>You left checkout. Your order is awaiting confirmation.</p>
            )}
        </>
      )}
      <button onClick={() => retry(count + 1)}>Refresh status</button>
    </section>
  );
}
export default function ProjectShop() {
  const [filter, setFilter] = useState(""),
    [modal, setModal] = useState(() => {
      const id = new URLSearchParams(location.search).get("get");
      return id ? { id, type: "buy" } : null;
    }),
    [config, setConfig] = useState(null);
  const [query, setQuery] = useState("");
  const [loadState, setLoadState] = useState("loading");
  const reduced = useReducedMotion();
  async function refresh() {
    setLoadState("loading");
    try {
      setConfig(await api("/shop"));
      setLoadState("ready");
    } catch {
      setLoadState("failed");
    }
  }
  useEffect(() => {
    document.title = "Projects · Vexa Studio";
    refresh();
  }, []);
  const products = config?.products || [];
  const term = query.trim().toLowerCase();
  const visible = products.filter(
    (p) =>
      (!filter || filter === p.category) &&
      (!term ||
        [p.title, p.category, p.description].some((value) =>
          value.toLowerCase().includes(term),
        )),
  );
  const reset = () => {
    setFilter("");
    setQuery("");
  };
  const page = config?.page;
  const product = products.find((p) => p.id === modal?.id);
  const live = product?.demoUrl;
  const receipt = new URLSearchParams(location.search).get("receipt");
  return (
    <div className="shop-page">
      <header className="store-nav">
        <a className="brand" href="/">
          <img src="/vexa-mark.svg" alt="" />
          <span>
            VEXA<small>STUDIO</small>
          </span>
        </a>
        <a href="/">
          <ArrowLeft size={16} /> {page?.back || "Portfolio"}
        </a>
      </header>
      <main className="catalog" id="project-catalog">
        {receipt && <Receipt receiptKey={receipt} />}
        <div className="catalog-intro">
          <h1>
            {page?.heading}
            <br />
            <em>{page?.accent}</em>
          </h1>
          <p>{page?.intro}</p>
        </div>
        {config && (
          <section className="shop-tools" aria-label="Find projects">
            <div className="shop-find-row">
              <p className="result-count" aria-live="polite">
                {visible.length} {visible.length === 1 ? "project" : "projects"}
                {filter ? " in " + filter : ""}
              </p>
              <div className="shop-search">
                <Search size={18} aria-hidden="true" />
                <input
                  aria-label="Search projects"
                  placeholder="Search projects"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
            <div
              className="catalog-filters"
              role="group"
              aria-label="Project categories"
            >
              {["", ...new Set(products.map((p) => p.category))].map((v) => (
                <button
                  aria-pressed={filter === v}
                  key={v}
                  onClick={() => setFilter(v)}
                >
                  {v || page?.all || "All projects"}
                </button>
              ))}
            </div>
          </section>
        )}
        {!config && (
          <div className="shop-notice" role="status">
            {loadState === "failed" ? (
              <>
                Projects could not be loaded.{" "}
                <button onClick={refresh}>Try again</button>
              </>
            ) : (
              "Loading projects…"
            )}
          </div>
        )}
        {config && products.length > 0 && !visible.length && (
          <div className="shop-notice">
            <strong>No matching projects</strong>
            <p>Try another name or category.</p>
            <button onClick={reset}>Clear filters</button>
          </div>
        )}
        {config && !products.length && (
          <p>No projects are currently published.</p>
        )}
        <div className="catalog-grid">
          {visible.map((p) => (
            <motion.article
              key={p.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={reduced ? {} : { y: -4 }}
              style={{ "--accent": p.color }}
              className="product-tile"
            >
              <ProductCover product={p} />
              <div className="tile-body">
                <div className="tile-label">{p.category}</div>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                {config && (
                  <small className="tile-price">
                    {page.licence} <b>{money(config.prices[p.id])}</b>
                  </small>
                )}
                <div className="tile-actions">
                  <button onClick={() => setModal({ id: p.id, type: "demo" })}>
                    <Play size={15} aria-hidden="true" /> {page.demo}
                  </button>
                  <button onClick={() => setModal({ id: p.id, type: "buy" })}>
                    {page.buy} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </main>
      {product && (
        <Dialog title={product.title} close={() => setModal(null)}>
          {modal.type === "demo" ? (
            <Demo
              product={product}
              live={live}
              buyLabel={page.buy}
              order={() => setModal({ ...modal, type: "buy" })}
            />
          ) : (
            <Purchase
              product={product}
              config={config}
              refresh={refresh}
              close={() => setModal(null)}
            />
          )}
        </Dialog>
      )}
    </div>
  );
}
