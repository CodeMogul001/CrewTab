"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  allocated,
  money,
  publicView,
  seedState,
  totalSpent,
  validateJob,
  workerView,
  type DemoState,
} from "../lib/demo";
import { formatAlert } from "../lib/telegram/format";

/**
 * CrewTab storytelling landing plus working mock demo.
 * Paper, ink and signal red ledger direction. Big type, the budget
 * split is the hero proof, then studio, worker, public and Telegram
 * surfaces run on the same demo state. Every surface is labelled MOCK
 * until a Vibed sandbox key is wired server side. No real virtual
 * card exists yet and no money moves.
 */

type View = "story" | "studio" | "worker" | "public";

const STORE_KEY = "crewtab-demo-v1";
const MERCHANTS = ["Render farm", "Stock footage", "Taxi to set", "Software seat", "Props order"];

/** Money figure that counts toward its new value. Story proof only,
 *  so worker and public privacy figures always render exact. */
function AnimatedMoney({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current;
    if (from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fromRef.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const span = 420;
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / span);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = Math.round(from + (value - from) * eased);
      setShown(current);
      fromRef.current = current;
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{money(shown)}</>;
}

let seq = 0;
const uid = (prefix: string) => `${prefix}-${Date.now()}-${seq++}`;
const now = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function Page() {
  const [state, setState] = useState<DemoState>(seedState);
  const [view, setView] = useState<View>("story");
  const [workerId, setWorkerId] = useState(seedState.crew[0].id);
  const [spendAmount, setSpendAmount] = useState(120);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) setState({ ...seedState, ...JSON.parse(raw) });
    } catch {
      // Fresh demo state is fine.
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Demo still works without persistence.
    }
  }, [state]);

  // Scroll reveal storytelling plus a red ledger progress line.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      document.documentElement.style.setProperty("--scroll-p", String(Math.min(1, Math.max(0, p))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [view]);

  const errors = useMemo(() => validateJob(state), [state]);
  const alloc = allocated(state);
  const buffer = state.budgetUsd - alloc;
  const spent = totalSpent(state);
  const pub = publicView(state);
  const worker = workerView(state, workerId) ?? workerView(state, state.crew[0]?.id ?? "");
  const workerTxs = state.txs.filter((tx) => tx.crewId === (worker ? state.crew.find((c) => c.name === worker.name)?.id : ""));

  function pushAlert(draft: DemoState, to: string, text: string) {
    draft.alerts = [{ id: uid("alert"), to, text, at: now() }, ...draft.alerts].slice(0, 30);
  }

  function updateCrew(id: string, patch: Partial<DemoState["crew"][number]>) {
    setState((prev) => ({
      ...prev,
      crew: prev.crew.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }

  function issueCards() {
    if (errors.length > 0) {
      setNotice("Fix the job sheet first. CrewTab will not issue over budget.");
      return;
    }
    setState((prev) => {
      const draft: DemoState = JSON.parse(JSON.stringify(prev));
      draft.issued = true;
      draft.crew.forEach((member, index) => {
        member.last4 = String(4100 + index * 137).slice(-4);
        member.balanceUsd = member.capUsd - member.spentUsd;
        member.status = "active";
        pushAlert(
          draft,
          member.name,
          formatAlert("card-issued", { jobTitle: draft.title, capUsd: member.capUsd }),
        );
      });
      return draft;
    });
    setNotice("Mock virtual cards issued. In sandbox mode this calls the Vibed Cards API per worker.");
  }

  function toggleFreeze(id: string) {
    setState((prev) => {
      const draft: DemoState = JSON.parse(JSON.stringify(prev));
      const member = draft.crew.find((c) => c.id === id);
      if (!member || member.status === "not-issued") return prev;
      member.status = member.status === "frozen" ? "active" : "frozen";
      pushAlert(
        draft,
        member.name,
        formatAlert(member.status === "frozen" ? "frozen" : "unfrozen", {
          jobTitle: draft.title,
        }),
      );
      return draft;
    });
  }

  function simulateSpend(id: string) {
    const amount = Math.max(1, Number(spendAmount) || 0);
    setState((prev) => {
      const draft: DemoState = JSON.parse(JSON.stringify(prev));
      const member = draft.crew.find((c) => c.id === id);
      if (!member || member.status === "not-issued") return prev;
      const merchant = MERCHANTS[draft.txs.length % MERCHANTS.length];
      const approved = member.status === "active" && amount <= member.balanceUsd;
      if (approved) {
        member.balanceUsd -= amount;
        member.spentUsd += amount;
      }
      draft.txs = [
        {
          id: uid("tx"),
          crewId: id,
          label: merchant,
          amountUsd: amount,
          status: approved ? "approved" : "declined",
          at: now(),
        },
        ...draft.txs,
      ];
      pushAlert(
        draft,
        member.name,
        formatAlert(approved ? "spend-approved" : "spend-declined", {
          jobTitle: draft.title,
          amountUsd: amount,
          balanceUsd: member.balanceUsd,
          capUsd: member.capUsd,
        }),
      );
      if (approved && member.balanceUsd <= member.capUsd * 0.15 && member.balanceUsd > 0) {
        pushAlert(
          draft,
          member.name,
          formatAlert("low-balance", {
            jobTitle: draft.title,
            balanceUsd: member.balanceUsd,
            capUsd: member.capUsd,
          }),
        );
      }
      if (approved && member.balanceUsd === 0) {
        pushAlert(
          draft,
          member.name,
          formatAlert("cap-reached", { jobTitle: draft.title, capUsd: member.capUsd }),
        );
      }
      const jobSpent = draft.crew.reduce((sum, c) => sum + c.spentUsd, 0);
      if (approved && draft.budgetUsd > 0 && jobSpent / draft.budgetUsd >= 0.8) {
        pushAlert(draft, "Studio", formatAlert("job-80-percent", { jobTitle: draft.title }));
      }
      return draft;
    });
  }

  function resetDemo() {
    setState(seedState);
    setWorkerId(seedState.crew[0].id);
    setNotice("Demo reset to the launch film job sheet.");
  }

  return (
    <main>
      <header className="topbar">
        <span className="brand">CrewTab</span>
        <span className="mono small">Vibed Hackathon · Cards track · Solana</span>
        <span className="mock">MOCK MODE</span>
      </header>

      <nav className="tabs" aria-label="CrewTab surfaces">
        {(
          [
            ["story", "The story"],
            ["studio", "Studio"],
            ["worker", "Worker"],
            ["public", "Public job page"],
          ] as Array<[View, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            className={view === key ? "tab active" : "tab"}
            onClick={() => setView(key)}
          >
            {label}
          </button>
        ))}
        <button className="tab reset" onClick={resetDemo}>
          Reset demo
        </button>
      </nav>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      {view === "story" && (
        <>
          <div className="hero">
            <div>
              <p className="kicker rise" style={{ animationDelay: "0.05s" }}>
                One job sheet. No shared card. No guessing.
              </p>
              <h1>
                <span className="h-line" style={{ animationDelay: "0.12s" }}>One job.</span>
                <span className="h-line" style={{ animationDelay: "0.24s" }}>One budget.</span>
                <span className="h-line" style={{ animationDelay: "0.36s" }}>A virtual card</span>
                <span className="h-line" style={{ animationDelay: "0.48s" }}>for every hand</span>
                <span className="h-line" style={{ animationDelay: "0.6s" }}>on the crew.</span>
              </h1>
              <p className="lede rise" style={{ animationDelay: "0.75s" }}>
                The studio sets a private cap per worker and issues a capped
                virtual card to each person through Vibed. The studio sees the
                job total. Each worker sees only their own card. Nobody
                overspends the job, and nobody sees anybody else&apos;s cap.
              </p>
            </div>
            <div className="hero-card-wrap" aria-hidden="true">
              <div className="hero-card">
                <span className="mono small">CrewTab virtual card · MOCK</span>
                <span className="card-number">•••• •••• •••• 4100</span>
                <span className="hero-card-job">{state.title}</span>
                <span className="mono small">
                  Job budget {money(state.budgetUsd)} · caps stay private
                </span>
                <span className="hero-bars">
                  {state.crew.map((member) => (
                    <span className="hero-bar" key={member.id}>
                      <span
                        style={{
                          width: `${state.budgetUsd > 0 ? Math.min(100, (member.capUsd / state.budgetUsd) * 100) : 0}%`,
                        }}
                      />
                    </span>
                  ))}
                </span>
              </div>
              <span className="hero-stamp">CAP HOLDS</span>
            </div>
          </div>

          <div className="ticker" aria-hidden="true">
            <div className="ticker-track">
              {[0, 1].map((copy) => (
                <span key={copy}>
                  One job · One budget · Private caps · Virtual card per worker ·
                  Studio sees the total · Worker sees their card · Telegram alerts ·&nbsp;
                </span>
              ))}
            </div>
          </div>

          <section className="proof" aria-label="Interactive budget split proof" data-reveal>
            <span className="mock">MOCK DEMO NUMBERS</span>
            <h2>{state.title} job sheet</h2>
            <p className="mono">
              Client budget {money(state.budgetUsd)}. Drag a cap. The total holds.
            </p>
            {state.crew.map((member) => (
              <div className="row" key={member.id}>
                <label htmlFor={`cap-${member.id}`}>
                  <strong>{member.name}</strong>
                  <br />
                  <span className="mono small">{member.role}</span>
                </label>
                <input
                  id={`cap-${member.id}`}
                  type="range"
                  min={0}
                  max={state.budgetUsd}
                  step={100}
                  value={member.capUsd}
                  onChange={(e) => updateCrew(member.id, { capUsd: Number(e.target.value) })}
                />
                <span className="amount"><AnimatedMoney value={member.capUsd} /></span>
              </div>
            ))}
            <div className="total">
              <span>Allocated to crew</span>
              <span className="mono"><AnimatedMoney value={alloc} /></span>
            </div>
            <div className="total">
              <span>Buffer left in the job</span>
              <span className={`mono ${buffer < 0 ? "over" : ""}`}>
                {buffer < 0 ? <>Over by <AnimatedMoney value={-buffer} /></> : <AnimatedMoney value={buffer} />}
              </span>
            </div>
            <p>
              {buffer < 0
                ? "CrewTab blocks this split. Caps can never pass the job budget."
                : "This split can issue. Each cap becomes one virtual card that stops at its limit."}
            </p>
            <button className="cta" onClick={() => setView("studio")}>
              Open the studio sheet
            </button>
          </section>

          <section className="views" data-reveal>
            <article className="view-card">
              <h3>The studio sees the total</h3>
              <p>
                One job, one budget, spent and remaining at a glance. Freeze
                a card, top up a cap, close the job with a clean summary.
              </p>
            </article>
            <article className="view-card">
              <h3>The worker sees their card</h3>
              <p>
                Balance, cap, remaining and transactions for one person only.
                Add the virtual card to Apple Pay or Google Pay and spend
                anywhere cards work.
              </p>
            </article>
            <article className="view-card">
              <h3>Telegram keeps everyone honest</h3>
              <p>
                Spend approved, spend declined, low balance, cap reached.
                Alerts land in chat the moment the card moves.
              </p>
            </article>
          </section>
        </>
      )}

      {view === "studio" && (
        <section className="sheet" aria-label="Studio job sheet">
          <span className="mock">MOCK · NO REAL CARD ISSUED</span>
          <h2 className="sheet-title">Studio job sheet</h2>
          <div className="form-grid">
            <label>
              Job title
              <input
                value={state.title}
                onChange={(e) => setState((p) => ({ ...p, title: e.target.value }))}
              />
            </label>
            <label>
              Client label
              <input
                value={state.clientLabel}
                onChange={(e) => setState((p) => ({ ...p, clientLabel: e.target.value }))}
              />
            </label>
            <label>
              Job budget USD
              <input
                type="number"
                min={0}
                value={state.budgetUsd}
                onChange={(e) =>
                  setState((p) => ({ ...p, budgetUsd: Number(e.target.value) }))
                }
              />
            </label>
            <label>
              Mock spend amount USD
              <input
                type="number"
                min={1}
                value={spendAmount}
                onChange={(e) => setSpendAmount(Number(e.target.value))}
              />
            </label>
          </div>

          <h3>Crew and private caps</h3>
          {state.crew.map((member) => (
            <div className="crew-row" key={member.id}>
              <input
                aria-label="Worker name"
                value={member.name}
                onChange={(e) => updateCrew(member.id, { name: e.target.value })}
              />
              <input
                aria-label="Worker role"
                value={member.role}
                onChange={(e) => updateCrew(member.id, { role: e.target.value })}
              />
              <input
                aria-label="Private cap USD"
                type="number"
                min={0}
                value={member.capUsd}
                onChange={(e) => updateCrew(member.id, { capUsd: Number(e.target.value) })}
              />
              <span className="mono small">
                {member.status === "not-issued"
                  ? "not issued"
                  : `•• ${member.last4} · ${member.status}`}
              </span>
              <span className="mono small">
                bal {money(member.balanceUsd)} · spent {money(member.spentUsd)}
              </span>
              <span className="row-actions">
                <button onClick={() => simulateSpend(member.id)} disabled={!state.issued}>
                  Mock spend
                </button>
                <button onClick={() => toggleFreeze(member.id)} disabled={!state.issued}>
                  {member.status === "frozen" ? "Unfreeze" : "Freeze"}
                </button>
                <button
                  onClick={() =>
                    setState((p) => ({ ...p, crew: p.crew.filter((c) => c.id !== member.id) }))
                  }
                >
                  Remove
                </button>
              </span>
            </div>
          ))}
          <button
            className="ghost"
            onClick={() =>
              setState((p) => ({
                ...p,
                crew: [
                  ...p.crew,
                  {
                    id: uid("crew"),
                    name: "",
                    role: "",
                    capUsd: 500,
                    last4: null,
                    balanceUsd: 0,
                    spentUsd: 0,
                    status: "not-issued",
                  },
                ],
              }))
            }
          >
            Add crew member
          </button>

          <div className="total">
            <span>Allocated {money(alloc)} of {money(state.budgetUsd)}</span>
            <span className={`mono ${buffer < 0 ? "over" : ""}`}>
              {buffer < 0 ? `Over by ${money(-buffer)}` : `Buffer ${money(buffer)}`}
            </span>
          </div>
          <div className="total">
            <span>Job spent so far</span>
            <span className="mono">{money(spent)}</span>
          </div>

          {errors.length > 0 ? (
            <ul className="errors">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : (
            <p className="ok">Job sheet checks out. Caps fit the budget.</p>
          )}

          <button className="cta" onClick={issueCards} disabled={errors.length > 0}>
            {state.issued ? "Re-issue mock virtual cards" : "Issue mock virtual cards"}
          </button>
          <p className="mono small">
            Sandbox mode swaps this button for POST /cards plus a first top-up
            per worker, server side, with the Vibed test key.
          </p>
        </section>
      )}

      {view === "worker" && worker && (
        <section className="sheet" aria-label="Worker card view">
          <span className="mock">MOCK · ONE WORKER ONLY</span>
          <h2 className="sheet-title">Your virtual card</h2>
          <label className="mono small">
            Demo switcher, pretend you signed in as{" "}
            <select value={workerId} onChange={(e) => setWorkerId(e.target.value)}>
              {state.crew.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name || "Unnamed"}
                </option>
              ))}
            </select>
          </label>

          <div className="card-visual" aria-label="Virtual card preview">
            <span className="mono small">CrewTab virtual card · MOCK</span>
            <span className="card-number">
              •••• •••• •••• {worker.last4 ?? "----"}
            </span>
            <span>
              {worker.name} · {worker.role}
            </span>
            <span className="mono small">
              {worker.jobTitle} · status {worker.cardStatus}
            </span>
          </div>

          <div className="stat-grid">
            <div><span className="mono small">Cap</span><strong>{money(worker.capUsd)}</strong></div>
            <div><span className="mono small">Balance</span><strong>{money(worker.balanceUsd)}</strong></div>
            <div><span className="mono small">Spent</span><strong>{money(worker.spentUsd)}</strong></div>
            <div><span className="mono small">Remaining</span><strong>{money(worker.remainingUsd)}</strong></div>
          </div>
          <div className="bar" aria-hidden="true">
            <span
              style={{
                width: `${worker.capUsd > 0 ? Math.min(100, (worker.spentUsd / worker.capUsd) * 100) : 0}%`,
              }}
            />
          </div>
          <p>
            {worker.cardStatus === "not-issued"
              ? "No card yet. The studio issues it from the job sheet."
              : worker.cardStatus === "frozen"
                ? "This card is frozen by the studio. Spend will decline until it is unfrozen."
                : "Spend stops at your cap. Your cap is yours alone, no other crew member can see it."}
          </p>
          <h3>Your transactions</h3>
          {workerTxs.length === 0 ? (
            <p className="mono small">No transactions yet. Use Mock spend in the studio view.</p>
          ) : (
            <ul className="tx-list">
              {workerTxs.map((tx) => (
                <li key={tx.id}>
                  <span>{tx.label}</span>
                  <span className="mono">
                    {money(tx.amountUsd)} · {tx.status} · {tx.at}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {view === "public" && (
        <section className="sheet public" aria-label="Public job page">
          <span className="mock">MOCK · PUBLIC VIEW</span>
          <p className="kicker">{pub.clientLabel}</p>
          <h2 className="public-title">{pub.title}</h2>
          <div className="stat-grid">
            <div><span className="mono small">Job budget</span><strong>{money(pub.budgetUsd)}</strong></div>
            <div><span className="mono small">Spent</span><strong>{money(pub.spentUsd)}</strong></div>
            <div><span className="mono small">Remaining</span><strong>{money(Math.max(0, pub.budgetUsd - pub.spentUsd))}</strong></div>
            <div><span className="mono small">Status</span><strong>{pub.status}</strong></div>
          </div>
          <div className="bar" aria-hidden="true">
            <span
              style={{
                width: `${pub.budgetUsd > 0 ? Math.min(100, (pub.spentUsd / pub.budgetUsd) * 100) : 0}%`,
              }}
            />
          </div>
          <p>
            That is the whole public page. No crew names, no caps, no card
            numbers. Sharing this link never shares a rate.
          </p>
        </section>
      )}

      <section className="telegram" aria-label="Telegram alert preview" data-reveal>
        <div>
          <span className="mock">PREVIEW · NOTHING SENT</span>
          <h2>Telegram alerts</h2>
          <p>
            In live mode these messages come from verified Vibed webhooks and
            the CrewTab bot. Worker alerts carry only that worker&apos;s own
            numbers. Studio alerts carry job totals.
          </p>
        </div>
        <div className="phone">
          <p className="mono small phone-head">CrewTab bot · preview</p>
          {state.alerts.length === 0 ? (
            <p className="bubble">
              Issue mock cards in the studio view and alerts will land here.
            </p>
          ) : (
            state.alerts.slice(0, 8).map((alert) => (
              <p className="bubble" key={alert.id}>
                <span className="mono small">To {alert.to} · {alert.at}</span>
                <br />
                {alert.text}
              </p>
            ))
          )}
        </div>
      </section>

      <footer>
        CrewTab for the Vibed Hackathon, Cards track. Virtual cards by Vibed
        white-label Cards API and Telegram card bot, settled on Solana.
        Everything on this page is mock until sandbox keys are wired.
      </footer>
    </main>
  );
}
