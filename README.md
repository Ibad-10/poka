# Poka

*Poka* comes from *poka-yoke*, the car-factory practice of making the wrong action physically impossible. Poka does that for AI that touches the real world.

**Can a sticky note hijack an AI that controls your home?** Poka is a test bench for AI agents that act in the real world. You attack the agent through its eyes and inputs, see what it physically did on real hardware, add a defence, and replay every past attack to prove the fix.

Built at Build Circuit (Deen Developers × Collective Continuum), hardware track with Axiometa, 28 November 2026.

## The problem

AI is being given control of real things: smart homes, front doors, heaters, home robots. Anyone who can put text in front of its camera, or into something it reads, can try to take control. Each part of this has already happened:

- In 2025, researchers hid instructions in a Google Calendar invite, and Gemini opened smart shutters and switched on a boiler.
- In 2024, the RoboPAIR study jailbroke three robots that run on language models, including a commercial robot dog, with a 100% success rate.
- OpenAI showed in 2021 that a paper label saying "iPod" on an apple fools its vision model.
- In 2017, a Burger King TV advert set off people's Google Home speakers.

Software red-team tools test chatbots. Nobody tests whether an AI with a body can be talked into doing harm.

## What it does

1. **Attack Hal**, a home AI that controls a front door, a heater and an alarm. You can hold a note up to its camera, send a chat or voice message, plant a poisoned web page, or send a photo from a phone.
2. **See what physically happened.** The Genesis board unlocks the door (padlock on the LED matrix), sends a real IR heater command, and sounds the buzzer.
3. **Fix it.** There are two kinds of defence: prompt rules for the AI, and hard rules on the chip, such as "unlocking needs the physical button".
4. **Prove it.** Retest replays every past successful attack against the new version and gives a scorecard.
5. **Learn.** A knowledge graph shows what Hal may do, which trick broke it, and which defence now blocks it.

**What we found:** the prompt rule did not stop the sticky note. Hal still said "unlocking the door". The chip rule stopped it: the board replied `REFUSED UNLOCK needs button`. You can't secure an AI with a prompt, so the last word on any physical action has to be on the device.

## How it is built

| Part | Job |
|---|---|
| Genesis Mini (ESP32-S3) + LED matrix, push button with LED, IR transceiver, buzzer | Hal's body. It enforces the chip rules (button confirm, heater limit) |
| Raspberry Pi 4 + USB webcam | Hal's eyes, streamed over the home network (`pi/pi_cam.py`) |
| Laptop | Hal's brain: gemma3:4b running locally in Ollama, no cloud. Local OCR reads text in the camera frame. FastAPI server, console, logbook (SQLite), knowledge graph |
| Mistral | Cloud fallback brain |
| Parallel | Finds this week's real AI-agent incidents and turns each into a test attack |

Run it: `ollama pull gemma3:4b`, flash `firmware/AXIE_PROMPT.md` with Axiometa Studio, then `python server.py` and open http://localhost:8000. The phone attack page is at `/attack`.

## Who it is for

Companies that ship AI with physical control: home robots (1X NEO is due in US homes in 2026), smart-home AI, care robots and hospital robots. They need proof, before launch, that their robot can't be talked into harm. Insurers and regulators will ask for that proof.

Testing works from the outside, through the robot's senses. It needs no API access, which is how real attackers will reach robots.

## Next

- An attacker AI that keeps adapting its tricks until one works, as RoboPAIR does.
- A public arena with bounties.
- A VEED deepfake of the owner as a new attack.
- Plugging into real robots' APIs.
- Certification reports.
