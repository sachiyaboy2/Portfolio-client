import React, { useEffect, useState } from "react";
import { ExternalLink, Plus, RotateCcw, Save, Settings2 } from "lucide-react";
import "./catalog-editor.css";
import { api, write } from "./api";

const pageFields = {
  heading: "Heading",
  accent: "Accent line",
  intro: "Introduction",
  all: "All-projects filter label",
  licence: "Price label",
  demo: "Demo button",
  buy: "Purchase button",
  back: "Back to portfolio label",
  sourceTitle: "Source option title",
  sourceDescription: "Source option description",
  launchTitle: "Launch option title",
  launchDescription: "Launch option description",
  agencyTitle: "Licensing option title",
  agencyDescription: "Licensing option description",
};
const productFields = {
  title: "Project name",
  category: "Category",
  description: "Card description",
  price: "Source price (LKR)",
  color: "Accent colour",
  demoUrl: "Live demo URL",
  heading: "Sample heading",
  items: "Sample choices (one per line)",
  action: "Sample action",
  done: "Sample success label",
};
const projectGroups = [
  {
    title: "Details & price",
    fields: ["title", "category", "price", "description"],
  },
  { title: "Cover photo", fields: ["color"] },
  {
    title: "Demo",
    description:
      "Link a live demo or edit the sample visitors can try in the shop.",
    fields: ["demoUrl", "heading", "items", "action", "done"],
  },
];
const pageGroups = [
  { title: "Page content", fields: ["heading", "accent", "intro"] },
  { title: "Button labels", fields: ["all", "licence", "demo", "buy", "back"] },
  {
    title: "Purchase options",
    fields: [
      "sourceTitle",
      "sourceDescription",
      "launchTitle",
      "launchDescription",
      "agencyTitle",
      "agencyDescription",
    ],
  },
];
const newProduct = () => ({
  id: crypto.randomUUID(),
  title: "New project",
  category: "Business",
  description: "Project description",
  price: 1000,
  glyph: "Layers",
  color: "#c5f9d9",
  heading: "Project preview",
  items: ["Example"],
  action: "Select",
  done: "Selected",
  aliases: [],
  demoUrl: "",
  coverUrl: "",
  published: false,
});
function Field({ name, label, value, change }) {
  const common = {
    name,
    value,
    onChange: (e) => change(e.target.value),
    required: !["coverUrl", "demoUrl"].includes(name),
  };
  return (
    <label>
      {label}
      {["intro", "description", "items"].includes(name) ||
      name.endsWith("Description") ? (
        <textarea rows={3} {...common} />
      ) : (
        <input
          type={
            name === "price"
              ? "number"
              : name === "color"
                ? "color"
                : name.endsWith("Url")
                  ? "url"
                  : "text"
          }
          min={name === "price" ? 1 : undefined}
          step={name === "price" ? 1 : undefined}
          {...common}
        />
      )}
    </label>
  );
}
export default function CatalogEditor() {
  const [doc, setDoc] = useState(null),
    [current, setCurrent] = useState("page"),
    [groupIndex, setGroupIndex] = useState(0),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const [library, setLibrary] = useState([]),
    [links, setLinks] = useState({ homes: [], matches: {} });
  async function load() {
    setBusy(true);
    try {
      const [catalog, homes, media] = await Promise.all([
        api("/admin/catalog"),
        api("/admin/catalog/homes"),
        api("/admin/media"),
      ]);
      setDoc(catalog);
      setLibrary(media);
      setLinks(homes);
      setDirty(false);
      setCurrent(catalog.products[0]?.id || "page");
      setGroupIndex(0);
      setNotice("");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  function update(next) {
    setDoc(next);
    setDirty(true);
    setNotice("");
  }
  function updateProduct(id, patch) {
    update({
      ...doc,
      products: doc.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  }
  function move(i, step) {
    const rows = [...doc.products];
    [rows[i], rows[i + step]] = [rows[i + step], rows[i]];
    update({ ...doc, products: rows });
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...doc,
        products: doc.products.map((p) => ({
          ...p,
          price: Number(p.price),
          items: p.items.map((x) => x.trim()).filter(Boolean),
        })),
      };
      const saved = await write("/admin/catalog", "PUT", payload);
      setDoc(saved);
      setDirty(false);
      setNotice("Saved. The public shop now uses these settings.");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setNotice("");
    try {
      const body = new FormData();
      body.append("image", file);
      const image = await api("/admin/media", { method: "POST", body });
      setLibrary((old) => [image, ...old]);
      updateProduct(current, { coverMediaId: image._id, coverUrl: "" });
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!doc)
    return (
      <section>
        <p role="status">{notice || "Loading project shop…"}</p>
        {!busy && <button onClick={load}>Retry</button>}
      </section>
    );
  const p = doc.products.find((x) => x.id === current),
    index = doc.products.findIndex((x) => x.id === current);
  const link = p?.homeProjectId ?? "auto";
  const home = links.homes.find(
    (h) => h._id === (link === "auto" ? links.matches[current] : link),
  );
  const photo =
    p?.coverMediaId ||
    (!p?.coverUrl && home?.status === "published" && home?.images?.[0]);
  const preview = photo ? "/api/media/" + photo : p?.coverUrl;
  const groups = p ? projectGroups : pageGroups;
  const section = groups[groupIndex] || groups[0];
  function selectEntry(id) {
    setCurrent(id);
    setGroupIndex(0);
  }
  function field(name) {
    const value = p ? p[name] : doc.page[name];
    return (
      <Field
        key={name}
        name={name}
        label={(p ? productFields : pageFields)[name]}
        value={name === "items" ? value.join("\n") : (value ?? "")}
        change={(v) =>
          p
            ? updateProduct(p.id, {
                [name]: name === "items" ? v.split("\n") : v,
              })
            : update({ ...doc, page: { ...doc.page, [name]: v } })
        }
      />
    );
  }
  return (
    <form className="studio-editor" onSubmit={save}>
      <fieldset disabled={busy}>
        <header className="studio-toolbar">
          <p
            role="status"
            aria-live="polite"
            className={dirty ? "pending" : ""}
          >
            {notice ||
              (busy
                ? "Working…"
                : dirty
                  ? "Unsaved changes"
                  : "All changes saved")}
          </p>
          <div>
            <a href="/projects" target="_blank" rel="noreferrer">
              View public shop <ExternalLink size={15} />
            </a>
            <button
              type="submit"
              className="studio-save"
              disabled={!dirty || busy}
            >
              <Save size={16} /> Save changes
            </button>
          </div>
        </header>
        <div className="studio-layout">
          <aside className="studio-library">
            <header>
              <h2>
                Projects <span>{doc.products.length}</span>
              </h2>
              <button
                type="button"
                className="studio-add"
                onClick={() => {
                  const item = newProduct();
                  update({ ...doc, products: [...doc.products, item] });
                  selectEntry(item.id);
                }}
              >
                <Plus size={16} /> Add project
              </button>
            </header>
            <label className="studio-mobile-picker">
              Edit project or page
              <select
                value={current}
                onChange={(e) => selectEntry(e.target.value)}
              >
                {doc.products.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                    {x.published ? "" : " (hidden)"}
                  </option>
                ))}
                <option value="page">Shop page settings</option>
              </select>
            </label>
            <nav aria-label="Shop editor sections">
              {doc.products.map((x) => (
                <button
                  type="button"
                  key={x.id}
                  aria-current={current === x.id ? "true" : undefined}
                  onClick={() => selectEntry(x.id)}
                >
                  <span
                    className="studio-dot"
                    style={{ background: x.color }}
                  />
                  <span>
                    <strong>{x.title || "Untitled project"}</strong>
                    <small>
                      {x.published ? "Published" : "Hidden"} · LKR{" "}
                      {Number(x.price || 0).toLocaleString("en-LK")}
                    </small>
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="studio-page-link"
                aria-current={current === "page" ? "true" : undefined}
                onClick={() => selectEntry("page")}
              >
                <Settings2 size={17} /> Shop page settings
              </button>
            </nav>
          </aside>
          <section className="studio-panel">
            <header className="studio-heading">
              <h2>
                {p ? p.title || "Untitled project" : "Shop page settings"}
              </h2>
              {p && (
                <label className="studio-publish">
                  <input
                    type="checkbox"
                    checked={p.published}
                    onChange={(e) =>
                      updateProduct(p.id, { published: e.target.checked })
                    }
                  />{" "}
                  Visible in shop
                </label>
              )}
            </header>
            <div
              className="studio-tabs"
              role="group"
              aria-label="Editing sections"
            >
              {groups.map((g, i) => (
                <button
                  type="button"
                  key={g.title}
                  aria-pressed={g === section}
                  onClick={() => setGroupIndex(i)}
                >
                  {g.title}
                </button>
              ))}
            </div>
            <div className="studio-fields" key={current + section.title}>
              {section.title === "Cover photo" && (
                <section className="shop-cover-editor">
                  <label>
                    Home portfolio project
                    <select
                      value={link}
                      onChange={(e) =>
                        updateProduct(p.id, { homeProjectId: e.target.value })
                      }
                    >
                      <option value="auto">
                        Match automatically
                        {links.matches[current]
                          ? " · " +
                            (links.homes.find(
                              (h) => h._id === links.matches[current],
                            )?.title || "")
                          : ""}
                      </option>
                      <option value="">No home project</option>
                      {link && link !== "auto" && !home && (
                        <option value={link}>Previous project (removed)</option>
                      )}
                      {links.homes.map((h) => (
                        <option key={h._id} value={h._id}>
                          {h.title} · {h.status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Shop cover
                    <select
                      value={
                        p.coverMediaId || (p.coverUrl ? "external" : "inherit")
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        updateProduct(p.id, {
                          coverMediaId: v === "inherit" ? "" : v,
                          coverUrl: "",
                        });
                      }}
                    >
                      <option value="inherit">
                        Use the home project's first photo
                      </option>
                      {p.coverUrl && (
                        <option value="external">Custom image URL</option>
                      )}
                      {p.coverMediaId &&
                        !library.some((m) => m._id === p.coverMediaId) && (
                          <option value={p.coverMediaId}>
                            Current uploaded photo
                          </option>
                        )}
                      {library.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {preview && (
                    <img
                      className="shop-cover-preview"
                      src={preview}
                      alt="Selected shop cover"
                    />
                  )}
                  <small>
                    {p.coverMediaId || p.coverUrl
                      ? "Shop-specific cover. Choose the home photo to synchronise again."
                      : home?.images?.[0] && home.status === "published"
                        ? "This cover follows the published home project."
                        : home?.status === "published"
                          ? "Using the home project artwork until a photo is added."
                          : "The project icon appears until the linked home project has a published photo."}
                  </small>
                  <label>
                    Upload a shop-specific photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={upload}
                    />
                  </label>
                  <Field
                    name="coverUrl"
                    label="Or use an image URL"
                    value={p.coverUrl}
                    change={(value) =>
                      updateProduct(p.id, { coverUrl: value, coverMediaId: "" })
                    }
                  />
                </section>
              )}
              {section.description && (
                <p className="studio-hint">{section.description}</p>
              )}
              {section.fields.map(field)}
              {section.title === "Cover photo" && (
                <label>
                  Fallback icon
                  <select
                    value={p.glyph}
                    onChange={(e) =>
                      updateProduct(p.id, { glyph: e.target.value })
                    }
                  >
                    {[
                      "Dining",
                      "Dress",
                      "Book",
                      "Scan",
                      "Briefcase",
                      "Layers",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {p && (
              <details key={p.id} className="studio-manage">
                <summary>Project order and removal</summary>
                <div>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    Move earlier
                  </button>
                  <button
                    type="button"
                    disabled={index === doc.products.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    Move later
                  </button>
                  <button
                    type="button"
                    className="studio-remove"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Remove this project from the shop when you save?",
                        )
                      ) {
                        const remaining = doc.products.filter(
                          (x) => x.id !== p.id,
                        );
                        update({ ...doc, products: remaining });
                        selectEntry(
                          remaining[Math.min(index, remaining.length - 1)]
                            ?.id || "page",
                        );
                      }
                    }}
                  >
                    Remove project
                  </button>
                </div>
              </details>
            )}
          </section>
        </div>
        <button
          type="button"
          className="studio-reload"
          onClick={() => {
            if (!dirty || window.confirm("Discard unsaved edits and reload?"))
              load();
          }}
        >
          <RotateCcw size={14} /> Reload saved version
        </button>
      </fieldset>
    </form>
  );
}
