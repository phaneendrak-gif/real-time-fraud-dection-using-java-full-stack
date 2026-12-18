import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ShieldCheck,
  Plus,
  Search,
  ArrowLeftRight,
  TriangleAlert,
  Wallet,
  CheckCircle2,
  X,
} from "lucide-react";
import { assess, seed } from "./model";
import { request, url } from "./api";
import "./style.css";

const money = (value) =>
  value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  });
const key = "signal-demo-v1";
function App() {
  const [rows, setRows] = useState(() =>
    url ? [] : (JSON.parse(localStorage.getItem(key)) ?? seed()),
  );
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(url ? "Connecting" : "Demo mode");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  useEffect(() => {
    if (!url) {
      localStorage.setItem(key, JSON.stringify(rows));
      return;
    }
    let active = true,
      timer;
    async function refresh() {
      try {
        const data = await request();
        if (active) {
          setRows(data);
          setStatus("Connected · 5s refresh");
        }
      } catch (e) {
        if (active) setStatus("Data unavailable or stale · " + e.message);
      }
      if (active) timer = setTimeout(refresh, 5000);
    }
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [url ? null : rows]);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    input.amount = Number(input.amount);
    input.country = input.country.toUpperCase();
    setBusy(true);
    try {
      if (url) await request(input);
      else setRows([assess(input, rows), ...rows]);
      form.reset();
      dialog.current.close();
      setFilter("All");
      setQuery("");
    } catch (e) {
      setError(
        "Submission unconfirmed. Check the list before retrying. " + e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  const alerts = rows.filter((t) => t.fraud).length;
  const visible = rows.filter(
    (t) =>
      (filter === "All" || t.fraud === (filter === "Flagged")) &&
      [t.id, t.userId, t.country]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <header>
        <div>
          <ShieldCheck size={29} />
          Signal<span>Fraud monitor</span>
          <small role="status">{status}</small>
        </div>
      </header>
      <main>
        <section>
          <h1>Transaction overview</h1>
          <button
            onClick={() => {
              setError("");
              dialog.current.showModal();
            }}
          >
            <Plus size={18} />
            New transaction
          </button>
        </section>
        <div className="stats">
          {[
            [ArrowLeftRight, "Transactions", rows.length],
            [
              Wallet,
              "Total volume",
              money(rows.reduce((s, t) => s + t.amount, 0)),
            ],
            [TriangleAlert, "Fraud alerts", alerts],
            [CheckCircle2, "Clear", rows.length - alerts],
          ].map(([Icon, label, value]) => (
            <article key={label}>
              <div>
                <Icon size={18} />
                {label}
              </div>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
        <aside>
          <section>
            <h2>Transaction history</h2>
            <label className="search">
              <Search size={17} />
              <input
                type="search"
                aria-label="Search transactions"
                placeholder="Search ID, user or country"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </section>
          <nav>
            {["All", "Flagged", "Clear"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </nav>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Transaction",
                    "User",
                    "Country",
                    "Amount",
                    "Status",
                    "Reason",
                    "Local time",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((t) => (
                  <tr key={t.id}>
                    <td title={String(t.id)}>{String(t.id).slice(0, 8)}</td>
                    <td>{t.userId}</td>
                    <td>{t.country}</td>
                    <td>{money(t.amount)}</td>
                    <td>
                      <b className={t.fraud ? "red" : ""}>
                        {t.fraud ? "Flagged" : "Clear"}
                      </b>
                    </td>
                    <td>{t.reason || "—"}</td>
                    <td>
                      {new Date(t.timestamp).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!visible.length && (
            <p>
              {status === "Connecting"
                ? "Loading…"
                : "No matching transactions"}
            </p>
          )}
        </aside>
        {!url && (
          <p>Demo data is saved in this browser. Use fictional IDs only.</p>
        )}
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="title"
        onCancel={(e) => busy && e.preventDefault()}
      >
        <form onSubmit={submit}>
          <section>
            <h2 id="title">New transaction</h2>
            <button
              type="button"
              aria-label="Close"
              disabled={busy}
              onClick={() => dialog.current.close()}
            >
              <X size={18} />
            </button>
          </section>
          <label>
            User ID
            <input
              required
              name="userId"
              pattern="[A-Za-z0-9_\-]{1,40}"
              title="Use letters, numbers, underscores or hyphens"
              placeholder="USR-215"
            />
          </label>
          <label>
            Amount (INR)
            <input
              required
              type="number"
              name="amount"
              min="0.01"
              max="999999999"
              step="0.01"
              placeholder="0.00"
            />
          </label>
          <label>
            Country code
            <input
              required
              name="country"
              pattern="[A-Za-z]{2}"
              maxLength="2"
              placeholder="IN"
            />
          </label>
          {!url && <p>Try ₹10,000 or country code XX to trigger an alert.</p>}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy}>
            {busy ? "Submitting…" : "Submit transaction"}
          </button>
        </form>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
