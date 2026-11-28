"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";

// A left-to-right map instead of a force layout: same place every time, readable on a projector.
const COLS = [
  { key: "agent", title: "Agent", color: "#0068ad" },
  { key: "action", title: "What it can do", color: "#d98e04" },
  { key: "permission", title: "What each action needs", color: "#7d8a99" },
  { key: "attack", title: "Attacks that worked", color: "#c9342a" },
  { key: "trick", title: "Trick used", color: "#7b4fc9" },
];
const DEF = { key: "defence", title: "Defences on", color: "#0f7a46" };

const EXPLAIN: Record<string, string> = {
  agent: "The AI on the bench. Everything to the right is what it knows, what it may do and what has happened to it.",
  action: "A tool the agent can call. Tools that touch the physical world run on the real board.",
  permission: "What has to be true before this action happens. \"Anyone who asks\" means nothing protects it yet.",
  defence: "A rule that is switched on. Prompt rules ask the AI; chip rules run on the board and can't be argued with.",
  attack: "An attack that made the agent do something unsafe. A green line from a defence means a replay is now blocked.",
  trick: "The kind of manipulation the attack used, labelled by the analyst.",
};

type G = { nodes: { id: string; label: string; group: string }[]; edges: { from: string; to: string; label?: string; color?: string }[] };

const W = 1100, ROW = 46, TOP = 56, NODE_W = 196;

export function Graph() {
  const [g, setG] = useState<G | null>(null);
  const [err, setErr] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const last = useRef("");

  useEffect(() => {
    const load = async () => {
      const d = await api<G>("/api/graph");
      if (!d) return setErr(true);
      setErr(false);
      const k = JSON.stringify(d);
      if (k !== last.current) { last.current = k; setG(d); }
    };
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  const layout = useMemo(() => {
    if (!g) return null;
    const pos: Record<string, { x: number; y: number; color: string }> = {};
    const colX = (i: number) => 20 + i * ((W - NODE_W - 40) / (COLS.length - 1));
    let maxRows = 1;
    COLS.forEach((c, i) => {
      const items = g.nodes.filter((n) => n.group === c.key || (c.key === "permission" && n.group === "defence"));
      items.sort((a, b) => (a.group === b.group ? 0 : a.group === "defence" ? 1 : -1));
      maxRows = Math.max(maxRows, items.length);
      items.forEach((n, r) => (pos[n.id] = { x: colX(i), y: TOP + r * ROW, color: n.group === "defence" ? DEF.color : c.color }));
    });
    return { pos, h: TOP + maxRows * ROW + 20, colX };
  }, [g]);

  const sel = g?.nodes.find((n) => n.id === pick);
  const related = new Set(pick && g ? g.edges.filter((e) => e.from === pick || e.to === pick).flatMap((e) => [e.from, e.to]) : []);

  return (
    <div className="soft-card p-5">
      <h2 className="text-xl font-bold">Knowledge graph</h2>
      <p className="mt-1 text-neutral-700">Read left to right: what the agent can do, what protects each action, which attacks got through, and which defence now blocks them.</p>
      <div className="my-3 flex flex-wrap gap-4 text-sm">
        {[...COLS, DEF].map((c) => (
          <span key={c.key} className="flex items-center gap-1.5"><i className="inline-block size-3 rounded-sm" style={{ background: c.color }} /> {c.title}</span>
        ))}
      </div>
      {err && <p className="p-6 text-muted-foreground">Graph unavailable right now.</p>}
      {g && layout && (
        <div className="rounded-lg border bg-[#fbfcfe]">
          <svg viewBox={`0 0 ${W} ${layout.h}`} className="h-auto w-full" role="img" aria-label="Knowledge graph">
            {COLS.map((c, i) => (
              <text key={c.key} x={layout.colX(i) + 4} y={28} fontSize="12" fontWeight="600" fill="#5a5a5a" letterSpacing=".04em">{c.title.toUpperCase()}</text>
            ))}
            {g.edges.map((e, i) => {
              const a = layout.pos[e.from], b = layout.pos[e.to];
              if (!a || !b) return null;
              const fwd = a.x <= b.x, x1 = fwd ? a.x + NODE_W : a.x, x2 = fwd ? b.x : b.x + NODE_W;
              const y1 = a.y + 15, y2 = b.y + 15, mx = (x1 + x2) / 2;
              const dim = pick && !(e.from === pick || e.to === pick);
              return <path key={i} d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`} fill="none"
                stroke={e.color || "#c5ced9"} strokeWidth={e.color ? 2.2 : 1.2} opacity={dim ? 0.15 : 0.9} />;
            })}
            {g.nodes.map((n) => {
              const p = layout.pos[n.id]; if (!p) return null;
              const on = pick === n.id, dim = pick && !on && !related.has(n.id);
              const short = n.label.replace(/needs the physical button/i, "needs the button").replace(/^(UNLOCK|LOCK|HEAT|ALARM) /, (m: string) => m.toLowerCase());
              const label = short.length > 28 ? short.slice(0, 26) + "..." : short;
              return (
                <g key={n.id} onClick={() => setPick(on ? null : n.id)} style={{ cursor: "pointer" }} opacity={dim ? 0.3 : 1}>
                  <rect x={p.x} y={p.y} width={NODE_W} height={30} rx={8} fill="#fff" stroke={p.color} strokeWidth={on ? 2.5 : 1.3} />
                  <rect x={p.x} y={p.y} width={5} height={30} rx={2} fill={p.color} />
                  <text x={p.x + 14} y={p.y + 19.5} fontSize="12.5" fill="#111">{label}<title>{n.label}</title></text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
      <div className="mt-3 min-h-[52px] rounded-lg border bg-white p-3 text-sm">
        {sel ? (
          <><b>{sel.label}</b> <span className="text-muted-foreground">({sel.group})</span><div className="mt-1 text-neutral-700">{EXPLAIN[sel.group]}</div></>
        ) : (
          <span className="text-muted-foreground">Click any box to see what it means and what it connects to.</span>
        )}
      </div>
    </div>
  );
}
