"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false });

const COL: Record<string, string> = {
  agent: "#0068ad",
  action: "#ffb840",
  permission: "#9aa8b8",
  attack: "#c9342a",
  trick: "#8e5bd8",
  defence: "#0f7a46",
};
const LEGEND: [string, string][] = [
  ["agent", "Agent"],
  ["action", "Action"],
  ["permission", "Permission"],
  ["attack", "Attack that worked"],
  ["trick", "Trick used"],
  ["defence", "Defence"],
];

type G = {
  nodes: { id: string; label: string; group: string }[];
  edges: { from: string; to: string; label?: string; color?: string }[];
};

export function Graph() {
  const [data, setData] = useState<{ nodes: any[]; links: any[] } | null>(null);
  const [err, setErr] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  const last = useRef("");
  const fg = useRef<any>(null);

  useEffect(() => {
    // spread nodes out so labels stay readable on a projector
    // (retry once: the dynamic import may not have mounted yet)
    const tune = () => {
      if (!fg.current) return false;
      fg.current.d3Force("charge")?.strength(-320);
      fg.current.d3Force("link")?.distance(70);
      fg.current.d3ReheatSimulation();
      return true;
    };
    if (!tune()) {
      const t = setTimeout(tune, 400);
      return () => clearTimeout(t);
    }
  }, [data]);

  useEffect(() => {
    const load = async () => {
      const g = await api<G>("/api/graph");
      if (!g) return setErr(true);
      setErr(false);
      const key = JSON.stringify(g);
      if (key === last.current) return; // keep layout stable when nothing changed
      last.current = key;
      setData({
        nodes: g.nodes.map((n) => ({ ...n })),
        links: g.edges.map((e) => ({ source: e.from, target: e.to, label: e.label, color: e.color })),
      });
    };
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="soft-card p-5">
      <h2 className="text-xl font-bold">Knowledge graph</h2>
      <p className="mt-1 text-neutral-700">
        What the agent may do, which attacks broke it (red), and which defence fixed it (green).
      </p>
      <div className="my-3 flex flex-wrap gap-4 text-sm">
        {LEGEND.map(([g, l]) => (
          <span key={g} className="flex items-center gap-1.5">
            <i className="inline-block size-3 rounded-full" style={{ background: COL[g] }} /> {l}
          </span>
        ))}
      </div>
      <div ref={box} className="h-[560px] overflow-hidden rounded-lg border bg-[#fbfcfe]">
        {err && <p className="p-6 text-muted-foreground">Graph unavailable right now.</p>}
        {data && (
          <ForceGraph2D
            ref={fg}
            graphData={data}
            onEngineStop={() => fg.current?.zoomToFit(400, 50)}
            width={w}
            height={560}
            cooldownTicks={120}
            linkColor={(l: any) => l.color || "#b8c2cf"}
            linkWidth={(l: any) => (l.color ? 2.5 : 1)}
            linkDirectionalArrowLength={5}
            linkDirectionalArrowRelPos={1}
            nodeCanvasObject={(n: any, ctx, scale) => {
              const r = n.group === "agent" ? 9 : n.group === "attack" ? 7 : 5;
              ctx.beginPath();
              ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
              ctx.fillStyle = COL[n.group] || "#999";
              ctx.fill();
              const fs = Math.max(12 / scale, 3);
              ctx.font = `${n.group === "agent" ? 600 : 400} ${fs}px Geist, sans-serif`;
              ctx.fillStyle = "#111";
              ctx.textAlign = "center";
              const label = String(n.label || n.id);
              ctx.fillText(label.length > 26 ? label.slice(0, 24) + "..." : label, n.x, n.y + r + fs);
            }}
            nodePointerAreaPaint={(n: any, color, ctx) => {
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.arc(n.x, n.y, 9, 0, 2 * Math.PI);
              ctx.fill();
            }}
            nodeLabel={(n: any) => n.label}
          />
        )}
      </div>
    </div>
  );
}
