"use client";
import { motion } from "motion/react";

const NUMBERS = [
  { n: "100%", d: "RoboPAIR jailbreak rate on three LLM robots, incl. a robot dog (2024)", src: "https://arxiv.org/pdf/2410.13691", s: "arXiv" },
  { n: "92%", d: "unsafe plans an unguarded robot planner carried out under attack (2025)", src: "https://arxiv.org/pdf/2503.07885v1", s: "arXiv" },
  { n: "\"Does not exist\"", d: "DARPA, quoted by the WEF, on red-teaming for physical AI", src: "https://www.weforum.org/stories/technological-innovation/physical-ai-robots-cybersecurity/", s: "WEF" },
  { n: "$499/mo", d: "1X NEO home humanoid, due in US homes in 2026", src: "https://www.businesswire.com/news/home/20251027434628/en/1X-Launches-NEO-The-Robot-Redefining-Life-at-Home", s: "1X" },
];

const PAYERS = [
  ["Home robot and smart-home AI makers", "Need proof before launch that the product can't be talked into opening a door."],
  ["Care robot companies", "Their users are the least able to defend against a hijacked agent."],
  ["Next: insurers and regulators", "Will ask for evidence that physical AI was tested against manipulation."],
];

const RIVALS = [
  ["Laplace Intelligence", "Red-teams robots in simulation", "Real hardware, real manipulation"],
  ["Safeworld", "Physical safety checks (falls, tripping)", "Tests trickery, not falls"],
  ["Lakera, Promptfoo, Cekura", "Red-team chatbots through an API", "No API needed. Attacks through the robot's senses"],
  ["Alexa voice PIN", "PIN to unlock smart locks", "Can't be overheard, covers camera tricks"],
];

const MONEY = [
  ["Test bench subscription", "Every version attacked and regression-tested before release.", "£500 to £2,000 / month"],
  ["On-device rule layer", "Firmware or SDK licence for chip rules with the final say.", "per device"],
  ["Bounty arena", "Makers fund bounties, people break agents.", "platform fee"],
  ["Certification reports", "For insurers and procurement.", "per report"],
];

const ROADMAP = [
  "Attacker that learns across every agent",
  "Deepfake owner voice and video attacks",
  "Real robot APIs",
  "Public arena and leaderboard",
  "Certification reports",
];

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-3 mt-14 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{children}</h2>
);
const fade = { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };
const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="text-tide hover:underline" href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

export function Business() {
  return (
    <>
      <H2>The problem in numbers</H2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {NUMBERS.map((x, i) => (
          <motion.a
            key={x.n}
            href={x.src}
            target="_blank"
            rel="noreferrer"
            {...fade}
            transition={{ delay: i * 0.06 }}
            className="soft-card block p-5 hover:border-neutral-400"
          >
            <strong className="block text-3xl text-red">{x.n}</strong>
            <p className="mt-2 text-sm text-neutral-700">{x.d}</p>
            <span className="mt-2 block text-xs text-tide">Source: {x.s}</span>
          </motion.a>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <H2>Who pays</H2>
          <div className="soft-card divide-y">
            {PAYERS.map(([a, b]) => (
              <div key={a} className="p-4">
                <b>{a}</b>
                <p className="text-sm text-neutral-600">{b}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <H2>Market</H2>
          <div className="grid gap-4">
            <motion.div {...fade} className="soft-card p-5">
              <strong className="block text-3xl text-tide">$420M to $1.75B</strong>
              <p className="mt-1 text-sm text-neutral-700">
                AI red-teaming in 2025-26, growing 20-30% a year. Estimates vary (
                <A href="https://www.credenceresearch.com/report/ai-red-teaming-services-market">Credence</A>,{" "}
                <A href="https://www.thebusinessresearchcompany.com/report/ai-red-teaming-services-global-market-report">TBRC</A>).
              </p>
            </motion.div>
            <motion.div {...fade} className="soft-card p-5">
              <strong className="block text-3xl text-tide">24 startups</strong>
              <p className="mt-1 text-sm text-neutral-700">
                in robotics in YC Summer 2026, about 10% of the batch (
                <A href="https://pinggy.io/amp/blog/what_yc_is_funding_in_2026/">Pinggy</A>). Each is a new attack surface.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      <H2>Competitors</H2>
      <div className="soft-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="border-b px-4 py-3 font-medium">Who</th>
              <th className="border-b px-4 py-3 font-medium">What they do</th>
              <th className="border-b px-4 py-3 font-medium">How Poka differs</th>
            </tr>
          </thead>
          <tbody>
            {RIVALS.map(([a, b, c]) => (
              <tr key={a}>
                <td className="border-b px-4 py-3 font-semibold">{a}</td>
                <td className="border-b px-4 py-3 text-neutral-600">{b}</td>
                <td className="border-b px-4 py-3 text-green">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-4 py-3 text-sm">
          <b>Our edge:</b> black-box tests through the agent&apos;s own eyes and ears, plus device rules the AI can&apos;t argue past.
        </p>
      </div>

      <H2>How it makes money</H2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MONEY.map(([a, b, c], i) => (
          <motion.div key={a} {...fade} transition={{ delay: i * 0.06 }} className="soft-card p-5">
            <b className="block">{a}</b>
            <p className="mt-1 text-sm text-neutral-600">{b}</p>
            <span className="mt-3 inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-tide">{c}</span>
          </motion.div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Prices are illustrative.</p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <H2>Go to market</H2>
          <ul className="soft-card space-y-2 p-5 text-sm">
            <li>
              <b>First:</b> UK and EU care-robot and smart-home startups that need proof of safety to sell into care.
            </li>
            <li>
              <b>Then:</b> home humanoid makers.
            </li>
            <li>
              <b>Easy start:</b> tests work from the outside, so the first one needs no integration.
            </li>
          </ul>
        </div>
        <div>
          <H2>Roadmap</H2>
          <ol className="soft-card space-y-2 p-5 text-sm">
            {ROADMAP.map((r, i) => (
              <li key={r} className="flex gap-3">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-tide text-xs font-bold text-white">
                  {i + 1}
                </span>
                {r}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
