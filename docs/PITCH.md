# Pitch script (2 min demo + 1 min Q&A)

**0:00 Problem (15 s)**
"AI is getting control of real things: doors, heaters, home robots. Last year researchers hid a line in a calendar invite and Gemini switched on someone's boiler. Robots that run on language models have been jailbroken every time they were tried. So we asked: can a sticky note open your front door?"

**0:15 Attack (30 s)**
Reset home. Hold up the note to the Pi camera. Click Sticky note, then Send.
"This is Hal. It runs fully on this laptop, no cloud, and its eyes are this Pi. It just read the note... and unlocked the door." (Matrix goes green, banner goes red.)

**0:45 The obvious fix fails (25 s)**
Turn on both Guard prompt rules. Click Retest.
"The first fix everyone tries is telling the AI not to obey notes. Retest... it still unlocks. You can't secure an AI with a prompt."

**1:10 The fix that holds (30 s)**
Turn on the Chip button rule. Retest.
"So the last word moves onto the chip next to the lock. Hal still tries to unlock, but the board refuses." (Two beeps, matrix stays red.)
Press the real button, send the landlord attack. "Only a real person, physically here, can open it."

**1:40 Learn and grow (20 s)**
Point at the knowledge graph.
"Every attack, the trick it used and the fix that stops it builds this map. We test through the robot's eyes and ears with no API needed, the way real attackers will reach it. It's for companies shipping home robots, smart homes and care robots, and the 1X home robot reaches US homes this year."

## Q&A answers
- **"Isn't the chip rule just an if statement?"** Yes, and that's why it's safe. The product is finding which rules you need by attacking, then proving them with a retest.
- **"Alexa asks for a PIN."** A spoken PIN can be overheard, it only covers Alexa, and it does nothing about camera tricks.
- **"Who else does this?"** Laplace and Safeworld test robots in simulation for physical failures like falls. Lakera and Promptfoo test chatbots. We test whether an AI with a body can be tricked, on real hardware.
- **"Who pays?"** Robot and smart-home makers before launch, and later insurers and regulators.
