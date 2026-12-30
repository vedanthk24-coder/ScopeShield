import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ShieldCheck,
  Plus,
  ChevronRight,
  Clock3,
  Copy,
  ArrowLeft,
  Check,
  Send,
  LayoutDashboard,
  ChartNoAxesColumn,
  Users,
  Link2,
} from "lucide-react";
import {
  demo,
  extras,
  notes,
  price,
  report,
  type Repository,
  type Data,
  type Item,
  type Lane,
  type Decision,
} from "./data.ts";
import "./style.css";

const money = (c: number) =>
  (c / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: c % 100 ? 2 : 0,
  });
const waiting = "Waiting for client";
const lanes: Lane[] = [waiting, "Included", "Needs quote"];
const tabs = ["Home", "Report", "Client plans"];
const db: Repository = demo();
function App() {
  const [snapshot, setData] = useState<Data>();
  const [route, setRoute] = useState(location.hash);
  const [copied, copy] = useState("");
  useEffect(() => {
    db.read().then(setData);
    function change() {
      setRoute(location.hash);
      copy("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const data = snapshot;
  if (!data) return <p>Loading demo…</p>;
  const { clients, plans, requests, approvals } = data;
  const t = report(data);
  const name = (id: number) => clients.find((c) => c.id === id)!.name;
  const plan = (id: number) => plans.find((p) => p.client === id)!;
  const item = requests.find((r) => route.endsWith("/" + r.id));
  const clientView = route.startsWith("#approve/");
  async function refresh(path: string) {
    setData(await db.read());
    location.hash = path;
  }
  function row(r: Item, attention = false) {
    return (
      <a key={r.id} className="row" href={"#request/" + r.id}>
        <span className="avatar">
          {name(r.client)
            .split(" ")
            .filter((w) => w !== "&")
            .slice(0, 2)
            .map((w) => w[0])}
        </span>
        <span className="title">
          {name(r.client)}
          <small>{r.work}</small>
        </span>
        {!attention && (
          <span className={"chip " + r.status.split(" ")[0]}>
            {r.status === waiting && <Clock3 size={14} />}
            {r.status}
          </span>
        )}
        <strong>{r.status === "Needs quote" ? "—" : money(r.cents)}</strong>
        <ChevronRight size={18} />
      </a>
    );
  }
  function detail(r: Item, data: Data) {
    const pending = r.status === waiting;
    const note = approvals.find((a) => a.request === r.id)?.note;
    const link = "#approve/" + r.id;
    async function decide(d: Decision) {
      const select = document.querySelector<HTMLSelectElement>("#note")!;
      await db.decide(r.id, d, select.value);
      await refresh("#request/" + r.id);
    }
    return (
      <section className="box">
        <span className="eyebrow">{name(r.client)}</span>
        <h1>{r.work}</h1>
        {pending && (
          <p>This request is outside your monthly plan. The one-time fee is</p>
        )}
        {r.status !== "Needs quote" && (
          <div className="price">{money(r.cents)}</div>
        )}
        {pending ? (
          clientView ? (
            <>
              <p>Work starts only after you approve.</p>
              <label>
                Optional note
                <select id="note">
                  <option value="">No note</option>
                  {notes.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <button className="primary" onClick={() => decide("Approved")}>
                  <Check />
                  Approve
                </button>
                <button onClick={() => decide("Declined")}>Decline</button>
              </div>
            </>
          ) : (
            <>
              <p>
                <Send size={16} /> Simulated send · No email was sent.
              </p>
              <a className="primary" href={link}>
                <Link2 />
                Preview approval link
              </a>
              <small>Demo link works in this tab only</small>
            </>
          )
        ) : (
          <>
            <b>{r.status}</b>
            {note && <p>Client note — {note}</p>}
          </>
        )}
        {r.status === "Needs quote" && (
          <Logger existing={r} data={data} refresh={refresh} />
        )}
      </section>
    );
  }
  const tab = Math.max(
    0,
    tabs.findIndex((x) => route === "#" + x.replace(" ", "")),
  );
  const pending = requests.filter((r) => r.status === waiting);
  const month = new Date().toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
  return (
    <>
      <header>
        <div className="wrap">
          <a href="#Home" className="brand">
            <ShieldCheck size={31} />
            ScopeShield
          </a>
          {!clientView && (
            <nav>
              {tabs.map((x, i) => {
                const Icon = [LayoutDashboard, ChartNoAxesColumn, Users][i];
                return (
                  <a
                    key={x}
                    className={
                      !item && route !== "#log" && tab === i ? "active" : ""
                    }
                    href={"#" + x.replace(" ", "")}
                  >
                    <Icon size={18} />
                    {x}
                  </a>
                );
              })}
            </nav>
          )}
          <span className="demo">Demo · Fake data</span>
        </div>
      </header>
      <main
        className={item || clientView || route === "#log" ? "narrow" : "wrap"}
      >
        {(item || clientView || route === "#log") && (
          <a className="back" href="#Home">
            <ArrowLeft size={18} />
            Back to Home
          </a>
        )}
        {route === "#log" ? (
          <Logger data={data} refresh={refresh} />
        ) : item ? (
          detail(item, data)
        ) : clientView ? (
          <p>This demo link has expired.</p>
        ) : tab === 0 ? (
          <>
            <section className="hero">
              <div>
                Recovered this month<h1>{money(t.recovered)}</h1>
              </div>
              <a href="#log" className="primary">
                <Plus />
                Log extra request
              </a>
            </section>
            <h2>
              Needs your attention <span>{pending.length}</span>
            </h2>
            <div className="card">
              {pending.length ? (
                <>
                  <div className="strip">
                    <Clock3 size={17} />
                    Waiting for client <b>{money(t.waiting)}</b>
                  </div>
                  {pending.map((r) => row(r, true))}
                </>
              ) : (
                <p>No requests waiting for approval.</p>
              )}
            </div>
            <h2>All requests</h2>
            <div className="card">{requests.map((r) => row(r))}</div>
          </>
        ) : tab === 1 ? (
          <>
            <span className="eyebrow">{month}</span>
            <h1>Report</h1>
            <p className="summary">
              You recovered <b>{money(t.recovered)}</b> in approved and billed
              work, with <b>{money(t.waiting)}</b> awaiting approval.
            </p>
            <div className="card">
              {t.rows.map((r) => {
                const line =
                  r.name +
                  " · " +
                  month +
                  " — " +
                  money(r.recovered) +
                  " approved or billed, " +
                  money(r.waiting) +
                  " awaiting approval.";
                return (
                  <div key={r.id} className="row report">
                    <span className="title">
                      {r.name}
                      <small>{money(r.waiting)} waiting</small>
                    </span>
                    <strong>{money(r.recovered)} recovered</strong>
                    <button
                      aria-label={"Copy summary for " + r.name}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(line);
                          copy(r.name);
                        } catch {
                          window.prompt("Copy client summary", line);
                        }
                      }}
                    >
                      {copied === r.name ? <Check /> : <Copy size={18} />}
                      {copied === r.name ? "Copied" : "Copy"}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <h1>Client plans</h1>
            <p>Monthly accounting fees your clients pay you</p>
            {clients.map((c) => {
              const p = plan(c.id);
              return (
                <details className="card" key={c.id} open={c.id === 0}>
                  <summary>
                    {c.name}
                    <b>{money(p.fee)} / month</b>
                  </summary>
                  <p>{p.includes}</p>
                  <h3>Common extras</h3>
                  {extras.map((x, i) => (
                    <div className="line" key={x}>
                      {x}
                      <b>{money(p.prices[i])}</b>
                    </div>
                  ))}
                </details>
              );
            })}
          </>
        )}
      </main>
    </>
  );
}
function Logger({
  data,
  refresh,
  existing,
}: {
  data: Data;
  refresh: (path: string) => Promise<void>;
  existing?: Item;
}) {
  const [step, go] = useState(existing ? 2 : 0);
  const [client, choose] = useState(existing?.client ?? 0);
  const [work, setWork] = useState(existing?.work ?? "");
  const [lane, setLane] = useState<Lane>(waiting);
  const prices = data.plans.find((p) => p.client === client)!.prices;
  const [value, setValue] = useState(
    String((prices[extras.indexOf(work)] || 0) / 100),
  );
  const cents = price(value);
  const send = lane === waiting;
  const title = data.clients.find((c) => c.id === client)!.name;
  async function save() {
    if (existing) {
      await db.quote(existing.id, cents);
      await refresh("#request/" + existing.id);
    } else {
      const r = await db.log({ client, work, cents, status: lane });
      await refresh("#request/" + r.id);
    }
  }
  return (
    <section className={existing ? "" : "box"}>
      <div className="steps">
        {["Who", "What", "Price", send ? "Send" : "Save"].map((s, i) => (
          <span key={s} className={i <= step ? "current" : ""}>
            {s}
          </span>
        ))}
      </div>
      <h1>
        {
          [
            "Which client?",
            "Common extras",
            "How should you charge?",
            send ? "Ready to send?" : "Ready to save?",
          ][step]
        }
      </h1>
      {step > 0 && !existing && (
        <p>
          {title}
          {step > 1 ? " · " + work : ""}
        </p>
      )}
      {step === 0 ? (
        data.clients.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              choose(c.id);
              go(1);
            }}
          >
            {c.name}
            <ChevronRight />
          </button>
        ))
      ) : step === 1 ? (
        extras.map((x, i) => (
          <button
            key={x}
            onClick={() => {
              setWork(x);
              setValue(String(prices[i] / 100));
              go(2);
            }}
          >
            {x}
            <b>{money(prices[i])}</b>
          </button>
        ))
      ) : step === 2 ? (
        <>
          {!existing &&
            lanes.map((l) => (
              <button
                key={l}
                aria-pressed={lane === l}
                onClick={() => setLane(l)}
              >
                {l === waiting
                  ? "Extra, needs approval"
                  : l === "Included"
                    ? "Included in plan"
                    : l}
                {l === lane && <Check />}
              </button>
            ))}
          {send && (
            <label>
              One-time price (USD)
              <input
                inputMode="decimal"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
              {!cents && (
                <small>
                  Enter $0.01 to $999,999.99 with up to two decimal places.
                </small>
              )}
            </label>
          )}
          <button
            className="primary"
            disabled={send && !cents}
            onClick={() => go(3)}
          >
            Continue
          </button>
        </>
      ) : (
        <>
          <h2>{send ? money(cents) : lane}</h2>
          <p>
            {send
              ? "Simulate sending the approval link. No email will be sent."
              : "No approval link will be sent."}
          </p>
          <button className="primary" onClick={save}>
            {send ? "Simulate send" : "Save request"}
          </button>
        </>
      )}
      {step > (existing ? 2 : 0) && (
        <button className="plain" onClick={() => go(step - 1)}>
          Back
        </button>
      )}
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
