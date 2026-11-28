# Poka: business case

## The problem in numbers

| Figure | Source |
|---|---|
| **100%**: the jailbreak success rate RoboPAIR reached on three robots run by language models, including a commercial robot dog (2024) | [RoboPAIR, arXiv 2410.13691](https://arxiv.org/pdf/2410.13691) |
| **92%**: unsafe plans an unguarded robot planner went ahead with under attack, cut to under 2.5% by a research guardrail (2025) | [RoboGuard, arXiv 2503.07885](https://arxiv.org/pdf/2503.07885v1) |
| **2025**: a poisoned Google Calendar invite got Gemini to switch on a boiler and open smart shutters in a real home | Reported research demonstration |
| **"Does not exist"**: DARPA, as quoted by the WEF, on operational red-teaming for physical AI | [WEF](https://www.weforum.org/stories/technological-innovation/physical-ai-robots-cybersecurity/) |
| **$20,000 or $499 a month**: the price of 1X NEO, a home humanoid due in US homes in 2026 | [1X launch](https://www.businesswire.com/news/home/20251027434628/en/1X-Launches-NEO-The-Robot-Redefining-Life-at-Home) |

## Who pays

- **Home robot and smart-home AI makers.** They have to show that their product can't be talked into opening a door or overheating a room, and they need that before launch, not after the first incident.
- **Care robot and assistive tech companies.** Their users are the least able to defend themselves against a hijacked agent.
- **Next: insurers and regulators.** They will ask for evidence that physical AI has been tested against manipulation.

## Market

- AI red-teaming is estimated at **$420M to $1.75B in 2025-26, growing 20-30% a year**. Estimates vary widely between analysts ([Credence](https://www.credenceresearch.com/report/ai-red-teaming-services-market), [The Business Research Company](https://www.thebusinessresearchcompany.com/report/ai-red-teaming-services-global-market-report)).
- **Physical AI is booming.** 24 robotics startups were in YC's Summer 2026 batch, about 10% of the cohort ([Pinggy analysis](https://pinggy.io/amp/blog/what_yc_is_funding_in_2026/)). Each robot that runs on a language model is a new attack surface.

## Competitors

| Who | What they do | How Poka differs |
|---|---|---|
| Laplace Intelligence | Red-teams robots and self-driving cars in simulation | Poka tests manipulation (notes, voice, poisoned pages) on real hardware |
| Safeworld | Third-party safety validation of robots (falls, tripping) | Physical failures, not trickery |
| Lakera, Promptfoo, Cekura | Red-team software chatbots and voice agents | They need API access and stop at the text. Poka attacks through the robot's senses and records what it physically did |
| Alexa voice PIN | A PIN to unlock smart locks | It can be overheard, covers only Alexa, and does nothing about camera tricks |

**Poka's edge:** black-box testing through the agent's own eyes and ears, as a real attacker would do it, with no API needed. It pairs the tests with on-device rules that the AI cannot argue its way past.

## How it makes money (prices are illustrative)

1. **Test bench subscription.** Each agent version gets attacked by our attack library and auto-attacker, and every past attack is replayed as a regression suite before release. Around £500 to £2,000 a month per product line.
2. **On-device rule layer (firmware or SDK) licence.** A per-device fee for the chip-level rules that have the final say on physical actions.
3. **Bounty arena.** Makers fund public bounties; people break agents; Poka takes a platform fee.
4. **Certification reports** for insurers and procurement.

## Go to market

Start with UK and EU care-robot and smart-home startups, which need proof of safety to sell into care settings. Then move up to home humanoid makers. Testing works from the outside, so the first test needs no integration.

## Roadmap

- An adaptive attacker that learns across every agent tested.
- Deepfake owner video and voice attacks (VEED, ElevenLabs).
- Plugging into real robot APIs.
- A public arena and leaderboard.
- Certification reports.
