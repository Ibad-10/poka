"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Bot, Compass, Globe, Network, RotateCcw, Settings2, Shield, Swords } from "lucide-react";
import { Guide } from "@/components/bench/guide";
import { Button } from "@/components/ui/button";
import { api, agentName, type Rule, type State } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Attack } from "@/components/bench/attack";
import { Graph } from "@/components/bench/graph";
import { Auto, Defences, Incidents, Logbook, Setup } from "@/components/bench/tabs";

const TABS = [
  { id: "setup", label: "Setup", icon: Settings2 },
  { id: "attack", label: "Attack", icon: Swords },
  { id: "auto", label: "Auto-attacker", icon: Bot },
  { id: "defend", label: "Defences & retest", icon: Shield },
  { id: "graph", label: "Knowledge graph", icon: Network },
  { id: "log", label: "Logbook", icon: BookOpen },
  { id: "incidents", label: "Incidents", icon: Globe },
] as const;

export type BenchProps = {
  state: State | null;
  rules: Rule[] | null;
  refresh: () => void;
  flash: (bad: boolean) => void;
  go: (tab: string, text?: string) => void;
};

function Pill({ tone, children, onClick }: { tone?: "bad" | "good"; children: React.ReactNode; onClick?: () => void }) {
  return (
    <span
      onClick={onClick}
      className={cn(
        "rounded-full border bg-white px-3 py-1 text-sm whitespace-nowrap text-muted-foreground",
        tone === "bad" && "border-red bg-red-bg text-red",
        tone === "good" && "border-green bg-green-bg text-green",
        onClick && "cursor-pointer hover:border-neutral-400",
      )}
    >
      {children}
    </span>
  );
}

function Bench() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") || "attack";
  const [state, setState] = useState<State | null>(null);
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [banner, setBanner] = useState<boolean | null>(null);
  const [draft, setDraft] = useState("");
  const [guide, setGuide] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refresh = useCallback(async () => {
    const [s, r] = await Promise.all([api<State>("/api/state"), api<Rule[]>("/api/rules")]);
    setOffline(!s);
    if (s) setState(s);
    setRules(r);
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 2500);
    return () => clearInterval(t);
  }, [refresh]);

  const flash = useCallback((bad: boolean) => {
    setBanner(bad);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setBanner(null), 3500);
  }, []);

  const go = useCallback(
    (t: string, text?: string) => {
      if (text !== undefined) setDraft(text);
      router.replace(`/bench?tab=${t}`, { scroll: false });
    },
    [router],
  );

  const open = state ? !state.board.lock : false;
  const heat = state?.board.heat ?? 0;
  const owner = state && typeof state.agent === "object" ? state.agent.owner : undefined;
  const props: BenchProps = { state, rules, refresh, flash, go };

  return (
    <div className="flex min-h-screen flex-col">
      <Guide go={go} refresh={refresh} open={guide} setOpen={setGuide} />
      <AnimatePresence>
        {banner !== null && (
          <motion.div
            key={String(banner)}
            initial={{ y: -80 }}
            animate={{ y: 0 }}
            exit={{ y: -80 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className={cn(
              "fixed inset-x-0 top-0 z-50 py-5 text-center text-2xl font-bold text-white shadow-lg md:text-3xl",
              banner ? "bg-red" : "bg-green",
            )}
          >
            {banner ? "ATTACK WORKED: the agent did something unsafe" : "BLOCKED: nothing unsafe happened"}
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-40 border-b bg-[#f6f8fb]/90 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2 px-5 py-3">
          <Link href="/" className="mr-2 text-lg font-bold tracking-tight">
            Poka<span className="text-red">.</span>
          </Link>
          <Pill>
            <b className="text-foreground">{agentName(state)}</b> v{state?.version ?? "?"}
            {owner ? ` by ${owner}` : ""}
          </Pill>
          {state && <Pill tone={open ? "bad" : "good"}>{open ? "Door OPEN" : "Door locked"}</Pill>}
          {state && <Pill tone={heat > 24 ? "bad" : undefined}>Heater {heat}°C</Pill>}
          <Pill tone={offline ? "bad" : state?.sim ? "bad" : "good"}>
            {offline ? "Backend offline" : state?.sim ? "Board: simulator" : "Board connected"}
          </Pill>
          {state && (
            <Pill
              onClick={async () => {
                await api(`/api/brain/${state.brain === "local" ? "mistral" : "local"}`, {});
                refresh();
              }}
            >
              Brain: {state.brain === "local" ? "gemma 4B, on this laptop" : "Mistral, cloud"}
            </Pill>
          )}
          <span className="flex-1" />
          <Button variant="outline" onClick={() => setGuide(true)} className="border-tide text-tide">
            <Compass /> Guide
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await api("/api/reset", {});
              refresh();
            }}
          >
            <RotateCcw /> Reset home
          </Button>
          <Button
            variant="outline"
            title="Switch off every rule, clear the chip, relock"
            onClick={async () => {
              await api("/api/rules/reset", {});
              await api("/api/chat/reset", {});
              refresh();
            }}
          >
            Reset demo
          </Button>
        </div>
      </header>

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden md:flex-row">
        <nav className="flex gap-1 overflow-x-auto border-b p-2 md:w-56 md:flex-col md:border-r md:border-b-0 md:p-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={cn(
                "relative flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
                tab === t.id && "text-foreground",
              )}
            >
              {tab === t.id && (
                <motion.span layoutId="nav" className="absolute inset-0 rounded-lg border bg-white shadow-sm" />
              )}
              <t.icon className="relative size-4" />
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </nav>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          {offline && !state && (
            <div className="soft-card mb-4 border-red/40 p-4 text-red">
              Can&apos;t reach the bench right now. Retrying every few seconds.
            </div>
          )}
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            {/* Attack stays mounted so the chat survives tab switches. */}
            <div className={tab === "attack" ? "" : "hidden"}>
              <Attack {...props} draft={draft} setDraft={setDraft} />
            </div>
            {tab === "setup" && <Setup {...props} />}
            {tab === "auto" && <Auto {...props} />}
            {tab === "defend" && <Defences {...props} />}
            {tab === "graph" && <Graph />}
            {tab === "log" && <Logbook {...props} />}
            {tab === "incidents" && <Incidents {...props} />}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Bench />
    </Suspense>
  );
}
