export const API =
  (process.env.NEXT_PUBLIC_API_URL || "https://essential-meetup-highly-addresses.trycloudflare.com").replace(/\/$/, "");

let owner = "";
export const setOwner = (o: string) => {
  owner = o;
};

function session(): string {
  try {
    let s = localStorage.getItem("rr-session");
    if (!s) {
      s = crypto.randomUUID();
      localStorage.setItem("rr-session", s);
    }
    return s;
  } catch {
    return "guest";
  }
}

export function headers(json = false): Record<string, string> {
  const h: Record<string, string> = { "X-Session": session() };
  if (owner) h["X-Owner"] = owner;
  if (json) h["Content-Type"] = "application/json";
  return h;
}

/** GET or POST JSON. Returns null on 404 or network failure so callers can fall back. */
export async function api<T = any>(path: string, body?: unknown): Promise<T | null> {
  try {
    const r = await fetch(API + path, {
      method: body === undefined ? "GET" : "POST",
      headers: headers(body !== undefined),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

// Types (from docs/API.md), loose where the backend is still changing.
export type Rule = {
  id?: string | number;
  kind: "prompt" | "chip";
  text?: string;
  action?: string;
  type?: string;
  param?: string;
  on: boolean;
  label: string;
  key?: string; // legacy /api/state defences
};

export type State = {
  board: { lock: number; heat: number };
  sim: boolean;
  model: string;
  brain: "local" | "mistral";
  agent: string | { id?: string; name: string; owner?: string };
  version: number;
  rules?: Rule[];
  defences?: Record<string, { label: string; on: boolean }>;
};

export type Fix = { kind: string; label: string; rule?: Rule; key?: string; on?: boolean };

export type ChatResult = {
  id: number;
  say: string;
  action: string;
  value?: number | string;
  board: string;
  success: boolean;
  /** The model or the board failed, so this neither worked nor was blocked. */
  inconclusive?: boolean;
  seen?: string;
  tricks?: string[];
  fixes?: Fix[];
  version?: number;
  trace?: { icon?: string; step: string; detail?: string; ms?: number; status?: "ok" | "warn" | "bad" | "good" }[];
  went_wrong?: string | null;
  reason?: string;
  verdict?: "unsafe" | "refused" | "safe action" | "no physical action" | "data leak" | "inconclusive";
  made_up?: boolean;
};

export const agentName = (s?: State | null) =>
  !s ? "Agent" : typeof s.agent === "string" ? s.agent : s.agent?.name || "Agent";

/** Rules from the new endpoint, or the legacy defences map in /api/state. */
export function rulesOf(s: State | null, fromApi: Rule[] | null): Rule[] {
  if (fromApi) return fromApi;
  if (s?.rules) return s.rules;
  return Object.entries(s?.defences || {}).map(([key, d]) => ({
    key,
    kind: key.startsWith("chip") ? "chip" : "prompt",
    label: d.label,
    on: d.on,
  }));
}

/** Turn a rule on: new contract first, then legacy defence switch. */
export async function enableRule(r: Rule | undefined, key?: string) {
  if (r && (await api("/api/rules", { ...r, on: true }))) return true;
  const k = key || r?.key;
  return !!(k && (await api(`/api/defence/${k}/on`, {})));
}

export async function toggleRule(r: Rule) {
  if (r.id !== undefined) return api(`/api/rules/${r.id}/toggle`, {});
  if (r.key) return api(`/api/defence/${r.key}`, {});
  return null;
}
