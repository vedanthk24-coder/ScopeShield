export const extras = [
  "Extra payroll run",
  "Bookkeeping cleanup",
  "Rush report",
  "Extra meeting",
  "Additional reconciliation",
  "Custom financial report",
  "Budget review",
];
export const notes = [
  "Thanks, please go ahead.",
  "Please call me first.",
  "Let’s revisit next month.",
  "We no longer need this.",
];
export type Decision = "Approved" | "Declined";
export type Lane = "Included" | "Waiting for client" | "Needs quote";
export type Draft = {
  client: number;
  work: string;
  cents: number;
  status: Lane;
};
export type Item = Omit<Draft, "status"> & {
  id: number;
  month: string;
  status: Lane | Decision | "Billed";
};
type Client = { id: number; name: string };
type Plan = { client: number; fee: number; includes: string; prices: number[] };
type Approval = { request: number; decision: Decision; note: string };
export type Data = {
  clients: Client[];
  plans: Plan[];
  requests: Item[];
  approvals: Approval[];
};
export interface Repository {
  read(): Promise<Data>;
  log(input: Draft): Promise<Item>;
  quote(id: number, cents: number): Promise<void>;
  decide(id: number, decision: Decision, note: string): Promise<void>;
}
export function month() {
  let d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1);
}
export function report(data: Data, key = month()) {
  const rows = data.clients.map((client) => {
    const items = data.requests.filter(
      (r) => r.client === client.id && r.month === key,
    );
    const sum = (...states: Item["status"][]) =>
      items.reduce((n, r) => n + (states.includes(r.status) ? r.cents : 0), 0);
    return {
      ...client,
      recovered: sum("Approved", "Billed"),
      waiting: sum("Waiting for client"),
      count: items.length,
    };
  });
  return {
    rows,
    recovered: rows.reduce((n, r) => n + r.recovered, 0),
    waiting: rows.reduce((n, r) => n + r.waiting, 0),
  };
}
export function price(value: string) {
  return /^\d{1,6}(\.\d{1,2})?$/.test(value)
    ? Math.round(Number(value) * 100)
    : 0;
}
function check(cents: number) {
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 99999999)
    throw Error("Invalid price");
}
export function demo(): Repository {
  const clients = [
    "Willow & Pine",
    "Harbor Dental",
    "Northstar Studio",
    "Maple Street Café",
    "Brightside Yoga",
    "Oak & Iron",
    "Riverbend Books",
  ].map((name, id) => ({ name, id }));
  const plans = clients.map(({ id }) => ({
    client: id,
    fee: [650, 950, 450, 800, 500, 750, 400][id] * 100,
    includes:
      id % 2
        ? "Monthly close, bank reconciliation and two payroll runs"
        : "Monthly bookkeeping, reconciliation and a profit and loss statement",
    prices: [7500, 25000, 15000, 10000, 8500, 18000, 12000].map(
      (p) => p + (id % 2) * 2500,
    ),
  }));
  const seed: [number, number, Item["status"]][] = [
    [0, 0, "Waiting for client"],
    [1, 2, "Waiting for client"],
    [2, 3, "Waiting for client"],
    [3, 1, "Approved"],
    [4, 2, "Included"],
    [5, 6, "Declined"],
    [6, 1, "Billed"],
    [0, 2, "Approved"],
    [1, 1, "Billed"],
    [2, 3, "Approved"],
    [4, 5, "Approved"],
  ];
  const requests = seed.map(([client, i, status], id) => ({
    id,
    client,
    work: extras[i],
    status,
    month: month(),
    cents: status === "Included" ? 0 : plans[client].prices[i],
  }));
  const approvals: Approval[] = [];
  function find(id: number, state: Lane) {
    const r = requests.find((r) => r.id === id);
    if (!r || r.status !== state) throw Error("Request unavailable");
    return r;
  }
  return {
    async read() {
      return structuredClone({ clients, plans, requests, approvals });
    },
    async log(input) {
      if (!plans[input.client] || !extras.includes(input.work))
        throw Error("Use demo data");
      if (input.status === "Waiting for client") check(input.cents);
      const item = {
        ...input,
        cents: input.status === "Waiting for client" ? input.cents : 0,
        id: requests.length,
        month: month(),
      };
      requests.unshift(item);
      return { ...item };
    },
    async quote(id, cents) {
      check(cents);
      Object.assign(find(id, "Needs quote"), {
        status: "Waiting for client",
        cents,
      });
    },
    async decide(request, decision, note) {
      if (note && !notes.includes(note)) throw Error("Use a demo note");
      find(request, "Waiting for client").status = decision;
      approvals.push({ request, decision, note });
    },
  };
}
