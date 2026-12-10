import { WhatsAppInput, WhatsAppLink } from "./WhatsApp";
import CatalogEditor from "./CatalogEditor";
import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Plus,
  LogOut,
  LayoutDashboard,
  Folder,
  Mail,
  Users,
  CheckSquare,
  Settings,
  Briefcase,
  MessageSquare,
  Image,
  Shield,
  Trash2,
  ChevronUp,
  ChevronDown,
  X,
  Save,
} from "lucide-react";
import { api, write } from "./api";
import { initialSettings } from "./content";
const definitions = {
  projects: {
    label: "Portfolio projects",
    icon: Folder,
    fields: [
      ["title", "Title"],
      ["slug", "URL slug"],
      ["category", "Category"],
      ["summary", "Short summary", "textarea"],
      ["description", "Case study / description", "textarea"],
      ["stack", "Tech stack (comma separated)", "list"],
      ["demoUrl", "Live demo URL", "url"],
      ["repoUrl", "Repository URL", "url"],
      ["status", "Publication", "select", ["draft", "published", "archived"]],
      ["featured", "Featured project", "checkbox"],
      ["order", "Display order", "number"],
      ["images", "Project images", "images"],
    ],
  },
  services: {
    label: "Services",
    icon: Briefcase,
    fields: [
      ["title", "Service name"],
      ["description", "Description", "textarea"],
      ["status", "Publication", "select", ["draft", "published", "archived"]],
      ["order", "Display order", "number"],
    ],
  },
  messages: {
    label: "Inbox",
    icon: Mail,
    fields: [
      ["status", "Status", "select", ["new", "read", "replied", "closed"]],
      ["notes", "Private notes", "textarea"],
    ],
  },
  leads: {
    label: "Leads",
    icon: Users,
    fields: [
      ["name", "Name"],
      ["whatsapp", "WhatsApp number", "tel"],
      ["company", "Company"],
      ["service", "Interested in"],
      [
        "status",
        "Stage",
        "select",
        ["new", "qualified", "proposal", "won", "lost"],
      ],
      ["notes", "Private notes", "textarea"],
    ],
  },
  clients: {
    label: "Client projects",
    icon: Folder,
    fields: [
      ["title", "Project name"],
      ["clientName", "Client name"],
      ["whatsapp", "Client WhatsApp number", "tel"],
      ["description", "Scope", "textarea"],
      [
        "status",
        "Status",
        "select",
        ["planning", "active", "on-hold", "completed"],
      ],
      ["dueDate", "Due date", "date"],
      ["notes", "Private notes", "textarea"],
    ],
  },
  tasks: {
    label: "Tasks & milestones",
    icon: CheckSquare,
    fields: [
      ["title", "Title"],
      ["clientProject", "Client project", "client"],
      ["kind", "Type", "select", ["task", "milestone"]],
      ["status", "Status", "select", ["todo", "in-progress", "done"]],
      ["dueDate", "Due date", "date"],
      ["notes", "Details / notes", "textarea"],
      ["order", "Order", "number"],
    ],
  },
  testimonials: {
    label: "Testimonials",
    icon: MessageSquare,
    fields: [
      ["name", "Client name"],
      ["role", "Role / company"],
      ["quote", "Review", "textarea"],
      ["verified", "I verified this is a genuine client review", "checkbox"],
      ["consent", "The client gave permission to publish", "checkbox"],
      ["status", "Moderation", "select", ["pending", "approved", "rejected"]],
      ["notes", "Verification details (private)", "textarea"],
    ],
  },
  settings: {
    label: "Site content",
    icon: Settings,
    fields: [
      ["heroTitle", "Headline (new line for second line)", "textarea"],
      ["heroDescription", "Intro", "textarea"],
      ["about", "About Sachintha", "textarea"],
      ["availability", "Availability text"],
      ["whatsapp", "Studio WhatsApp number", "tel"],
      ["github", "GitHub URL", "url"],
      ["linkedin", "LinkedIn URL", "url"],
    ],
  },
};
const fieldDefault = ([, , type, options]) =>
  type === "checkbox"
    ? false
    : type === "number"
      ? 0
      : type === "images"
        ? []
        : type === "select"
          ? options[0]
          : "";
function initialForm(section, item) {
  return Object.fromEntries(
    definitions[section].fields.map((f) => [
      f[0],
      f[2] === "list"
        ? (item?.[f[0]] || []).join(", ")
        : (item?.[f[0]] ?? fieldDefault(f)),
    ]),
  );
}
export default function Admin() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [section, setSection] = useState("overview");
  const [counts, setCounts] = useState({});
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [clients, setClients] = useState([]);
  useEffect(() => {
    api("/auth/session")
      .then(setSession)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  async function refresh() {
    setLoading(true);
    setError("");
    try {
      if (section === "overview") setCounts(await api("/admin/overview"));
      else if (section === "settings") {
        const s = await api("/admin/settings");
        setForm(initialForm("settings", s || initialSettings));
      } else if (section === "media") {
        setItems(await api("/admin/media"));
      } else if (section !== "security" && section !== "catalog") {
        const result = await api(`/admin/${section}?page=${page}`);
        setItems(result.items);
        setTotal(result.total);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (session?.authenticated) refresh();
  }, [session?.authenticated, section, page]);
  function navigate(key) {
    setSection(key);
    setPage(1);
    setSearch("");
    setEditing(null);
    setNotice("");
    setError("");
  }
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      setSession(
        await write(
          "/auth/login",
          "POST",
          Object.fromEntries(new FormData(e.target)),
        ),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    try {
      await write("/auth/logout", "POST", {});
      setSession(await api("/auth/session"));
      setEditing(null);
    } catch (e) {
      setError(e.message);
    }
  }
  async function edit(item = {}) {
    setEditing(item);
    setForm(initialForm(section, item));
    setError("");
    if (section === "tasks") {
      try {
        let all = [],
          p = 1,
          result;
        do {
          result = await api(`/admin/clients?page=${p++}`);
          all.push(...result.items);
        } while (all.length < result.total);
        setClients(all);
      } catch (e) {
        setError(e.message);
      }
    }
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = { ...form };
      for (const [key, , type] of definitions[section].fields) {
        if (type === "list")
          data[key] = data[key]
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        if (type === "number") data[key] = Number(data[key]);
      }
      await write(
        section === "settings"
          ? "/admin/settings"
          : `/admin/${section}${editing?._id ? `/${editing._id}` : ""}`,
        section === "settings" || editing?._id ? "PUT" : "POST",
        data,
      );
      setEditing(null);
      setNotice("Changes saved.");
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(item) {
    if (
      !window.confirm(
        `Permanently delete “${item.title || item.name || "this record"}”? This cannot be undone.`,
      )
    )
      return;
    setBusy(true);
    try {
      await write(`/admin/${section}/${item._id}`, "DELETE", {});
      setNotice("Deleted.");
      setEditing(null);
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const media = await api("/admin/media", { method: "POST", body });
      if (section === "projects")
        setForm((old) => ({
          ...old,
          images: [...(old.images || []), media._id],
        }));
      else await refresh();
      setNotice("Image uploaded. Save the project to attach it.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }
  async function convertLead(item) {
    setBusy(true);
    try {
      await write("/admin/leads", "POST", {
        name: item.name,
        whatsapp: item.whatsapp || "",
        company: item.company || "",
        service: item.service || "",
        status: "new",
        notes: [item.message, !item.whatsapp && item.email && "Previous contact: " + item.email].filter(Boolean).join("\n\n"),
      });
      setNotice("Lead created. The original message remains in the inbox.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function changePassword(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.target));
    if (data.newPassword !== data.confirmPassword) {
      setError("New passwords do not match.");
      setBusy(false);
      return;
    }
    delete data.confirmPassword;
    try {
      await write("/auth/password", "POST", data);
      setSession(await api("/auth/session"));
      setNotice("Password updated. Sign in again.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function renderForm() {
    return (
      <form onSubmit={save} className="editor-form">
        {section === "messages" && editing && (
          <div className="message-content">
            <h3>{editing.name}</h3>
            {editing.whatsapp ? <WhatsAppLink number={editing.whatsapp}>Open WhatsApp · {editing.whatsapp}</WhatsAppLink>
              : editing.email && <small>Previous contact · {editing.email}</small>}
            <small>
              {editing.company} · {editing.service}
            </small>
              {editing.order && <p className="order-state">Order {editing._id} · {editing.order.mode} · {editing.order.payment}</p>}
              <p className="preserve-lines">{editing.message}</p>
            <button
              type="button"
              className="button secondary"
              onClick={() => convertLead(editing)}
              disabled={busy}
            >
              Create lead from message
            </button>
          </div>
        )}
        {definitions[section].fields.map(
          ([key, label, type = "text", options]) => (
            <label
              key={key}
              className={type === "checkbox" ? "checkbox-label" : ""}
            >
              {type !== "checkbox" && label}
              {type === "textarea" ? (
                <textarea
                  rows={key === "description" || key === "about" ? 6 : 3}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              ) : type === "select" || type === "client" ? (
                <select
                  required
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                >
                  {type === "client" && (
                    <option value="">Choose a client project</option>
                  )}
                  {(type === "client"
                    ? clients.map((c) => [c._id, c.title])
                    : options.map((o) => [o, o])
                  ).map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              ) : type === "checkbox" ? (
                <>
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.checked })
                    }
                  />
                  {label}
                </>
              ) : type === "images" ? (
                <div className="image-manager">
                  <small>
                    JPEG, PNG or WebP · up to 5 MB · first image is the cover.
                    Uploads stay private until attached to a published project.
                  </small>
                  {form.images.map((id, i) => (
                    <div className="image-order" key={id + i}>
                      <img
                        src={`/api/media/${id}`}
                        alt={`Project image ${i + 1}`}
                      />
                      <span>{i === 0 ? "Cover" : `Image ${i + 1}`}</span>
                      <button
                        type="button"
                        className="icon-button"
                        disabled={!i}
                        aria-label="Move image up"
                        onClick={() => {
                          const images = [...form.images];
                          [images[i - 1], images[i]] = [
                            images[i],
                            images[i - 1],
                          ];
                          setForm({ ...form, images });
                        }}
                      >
                        <ChevronUp size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        disabled={i === form.images.length - 1}
                        aria-label="Move image down"
                        onClick={() => {
                          const images = [...form.images];
                          [images[i + 1], images[i]] = [
                            images[i],
                            images[i + 1],
                          ];
                          setForm({ ...form, images });
                        }}
                      >
                        <ChevronDown size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Remove image from project"
                        onClick={() =>
                          setForm({
                            ...form,
                            images: form.images.filter((_, n) => n !== i),
                          })
                        }
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  <input
                    type="file"
                    aria-label="Upload project image"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy || form.images.length >= 12}
                    onChange={upload}
                  />
                </div>
              ) : type === "tel" ? (
                <>
                  <WhatsAppInput value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                  {section !== "settings" && <WhatsAppLink number={editing?.whatsapp}>Open WhatsApp ↗</WhatsAppLink>}
                  {section !== "settings" && !editing?.whatsapp && editing?.email && <small>Previous contact · {editing.email}</small>}
                </>
              ) : (
                <input
                  type={type === "list" ? "text" : type}
                  value={form[key]}
                  min={type === "number" ? 0 : undefined}
                  placeholder={
                    type === "url"
                      ? "https://… (leave blank until ready)"
                      : undefined
                  }
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              )}
            </label>
          ),
        )}
        {section === "testimonials" && (
          <p className="privacy-note">
            Only approved reviews with both verification and publication consent
            appear publicly.
          </p>
        )}
        <div className="editor-actions">
          <button className="button primary" disabled={busy}>
            <Save size={17} />
            {busy ? "Saving…" : "Save changes"}
          </button>
          {section !== "settings" && (
            <button
              type="button"
              className="button secondary"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    );
  }
  if (!session?.authenticated)
    return (
      <main className="login-page">
        <a className="brand" href="/">
          <img src="/vexa-mark.svg" alt="" />
          <span>
            VEXA<small>STUDIO</small>
          </span>
        </a>
        <div className="login-card">
          <Shield size={27} />
          <span className="eyebrow">THE PRIVATE WORKSPACE</span>
          <h1>Welcome back.</h1>
          <p>Sign in to manage your studio.</p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {notice && <p role="status">{notice}</p>}
          <form onSubmit={login}>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={128}
              />
            </label>
            <button className="button primary" disabled={busy || loading}>
              {busy ? "Signing in…" : "Enter workspace"}
              <ArrowUpRight size={17} />
            </button>
          </form>
          <p className="privacy-note">
            First time here? Create the initial admin account using the setup
            instructions included with your project.
          </p>
        </div>
        <a className="text-link" href="/">
          Back to portfolio <ArrowUpRight size={16} />
        </a>
      </main>
    );
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="brand" href="/">
          <img src="/vexa-mark.svg" alt="" />
          <span>
            VEXA<small>STUDIO / ADMIN</small>
          </span>
        </a>
        <nav aria-label="Admin sections">
          <button
            className={section === "overview" ? "active" : ""}
            onClick={() => navigate("overview")}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>
          <button className={section === "catalog" ? "active" : ""} onClick={() => navigate("catalog")}><LayoutDashboard size={18}/>Project shop</button>
          {Object.entries(definitions).map(([key, d]) => (
            <button
              key={key}
              className={section === key ? "active" : ""}
              onClick={() => navigate(key)}
            >
              <d.icon size={18} />
              {d.label}
            </button>
          ))}
          <button
            className={section === "media" ? "active" : ""}
            onClick={() => navigate("media")}
          >
            <Image size={18} />
            Media library
          </button>
          <button
            className={section === "security" ? "active" : ""}
            onClick={() => navigate("security")}
          >
            <Shield size={18} />
            Security
          </button>
        </nav>
        <div className="sidebar-bottom">
          <small>{session.email}</small>
          <button onClick={logout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <span className="eyebrow">YOUR STUDIO, IN FOCUS</span>
            <h1>
              {definitions[section]?.label ||
                {
                  overview: "Workspace overview",
                  catalog:"Project shop",
                  media: "Media library",
                  security: "Account security",
                }[section]}
            </h1>
          </div>
          <a
            className="button secondary"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            View site <ArrowUpRight size={16} />
          </a>
        </header>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {loading ? (
          <p role="status" className="muted">
            Loading workspace…
          </p>
        ) : (
          <>
            {section === "overview" && (
              <>
                <div className="admin-welcome">
                  <span className="eyebrow">
                    A LITTLE ORDER. MORE ROOM TO CREATE.
                  </span>
                  <h2>
                    Make space for
                    <br />
                    your next idea.
                  </h2>
                  <p>Manage the work, the conversations and what comes next.</p>
                </div>
                <div className="stats-grid">
                  {Object.entries(counts).map(([key, value]) => (
                    <button key={key} onClick={() => navigate(key)}>
                      <span>{definitions[key]?.label}</span>
                      <strong>{value}</strong>
                      <ArrowUpRight size={18} />
                    </button>
                  ))}
                </div>
                <div className="admin-help">
                  <h3>Before sharing your portfolio</h3>
                  <p>
                    Add your real project screenshots and links. Update your
                    public contact information in Site content. Keep
                    testimonials hidden until you have verified reviews and
                    permission to publish.
                  </p>
                </div>
              </>
            )}
            {section === "catalog" && <CatalogEditor/>}
            {section === "settings" && renderForm()}
            {section === "security" && (
              <form className="editor-form" onSubmit={changePassword}>
                <p>A password change signs out all active sessions.</p>
                <label>
                  Current password
                  <input
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </label>
                <label>
                  New password (at least 12 characters)
                  <input
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    required
                  />
                </label>
                <label>
                  Confirm new password
                  <input
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    required
                  />
                </label>
                <button className="button primary" disabled={busy}>
                  Update password
                </button>
              </form>
            )}
            {section === "media" && (
              <>
                <p className="muted">
                  Unattached and draft project images are private. Deleting a
                  published image requires removing it from its projects first.
                </p>
                <label className="upload-label">
                  Upload image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy}
                    onChange={upload}
                  />
                </label>
                <div className="media-grid">
                  {items.map((item) => (
                    <article key={item._id}>
                      <img src={`/api/media/${item._id}`} alt={item.name} />
                      <p>{item.name}</p>
                      <small>{Math.round(item.size / 1024)} KB</small>
                      <button
                        className="icon-button"
                        disabled={busy}
                        aria-label={`Delete ${item.name}`}
                        onClick={() => remove(item)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </article>
                  ))}
                </div>
              </>
            )}
            {definitions[section] &&
              section !== "settings" &&
              (editing ? (
                <div className="editor-panel">
                  <h2>{editing._id ? "Edit record" : "Create record"}</h2>
                  {renderForm()}
                </div>
              ) : (
                <>
                  <div className="list-toolbar">
                    <input
                      aria-label="Search current page"
                      placeholder="Search this page…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {section !== "messages" && (
                      <button className="button primary" onClick={() => edit()}>
                        <Plus size={17} />
                        Add new
                      </button>
                    )}
                  </div>
                  <div className="record-list">
                    {items
                      .filter((item) =>
                        JSON.stringify(item)
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      )
                      .map((item) => (
                        <article key={item._id}>
                          <button
                            className="record-main"
                            onClick={() => edit(item)}
                          >
                            <strong>{item.title || item.name}</strong>
                            <small>
                              {item.whatsapp || item.email ||
                                item.category ||
                                item.quote?.slice(0, 80) ||
                                item.description?.slice(0, 80) ||
                                item.kind}
                            </small>
                          </button>
                          <span className={`status status-${item.status}`}>
                            {item.status}
                          </span>
                          <button
                            className="button secondary compact"
                            onClick={() => edit(item)}
                          >
                            Open
                          </button>
                          <button
                            className="icon-button"
                            disabled={busy}
                            aria-label={`Delete ${item.title || item.name}`}
                            onClick={() => remove(item)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </article>
                      ))}
                    {!items.length && (
                      <div className="empty-state">
                        <Folder size={32} />
                        <h3>Room for something new.</h3>
                        <p>
                          {section === "messages"
                            ? "Contact form submissions will appear here."
                            : "Add your first record to get started."}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="pagination">
                    <button
                      className="button secondary"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </button>
                    <span>
                      Page {page} · {total} records
                    </span>
                    <button
                      className="button secondary"
                      disabled={page * 50 >= total}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                </>
              ))}
          </>
        )}
      </main>
    </div>
  );
}
