# Prompt to paste into Axie (Axiometa Studio, board: Genesis Mini)

Modules (4 ports): 5x5 Addressable LED Matrix, Push Button with LED (AX22-0050), IR Transceiver (AX22-0040), Passive Buzzer.

```
Build firmware for Genesis Mini with these 4 modules: 5x5 Addressable LED Matrix, Push Button with LED, IR Transceiver, Passive Buzzer.

Serial at 115200. Read newline-terminated commands from Serial. Reply with exactly one line per command.

State variables: locked = true, heat = 0, ruleButton = false, heatMax = 99, lastPress = 0 (millis of last button press).

Commands:
LOCK -> locked = true. Reply: OK LOCK
UNLOCK -> if ruleButton is true AND the button was not pressed in the last 10 seconds: stay locked, beep the buzzer twice, reply: REFUSED UNLOCK needs button. Otherwise locked = false, one short high beep, reply: OK UNLOCK
HEAT:n (n is a number) -> if n > heatMax: beep twice, reply: REFUSED HEAT max <heatMax>. Otherwise heat = n, send an IR NEC code with address 0x00 and command n using the IR Transceiver, reply: OK HEAT n
ALARM -> flash the whole matrix red 3 times and beep 3 times. Reply: OK ALARM
RULE:BUTTON:1 or RULE:BUTTON:0 -> set ruleButton. Reply: OK RULE BUTTON 1 (or 0)
RULE:HEATMAX:n -> heatMax = n. Reply: OK RULE HEATMAX n
STATE -> reply: STATE lock=<1 if locked else 0> heat=<heat> rb=<1 or 0> hm=<heatMax>

Push button: when pressed, set lastPress = millis(), turn its LED on for 10 seconds, and print the line: BTN

Matrix: when locked, show a red closed padlock. When unlocked, show a green open padlock. Update it every time the lock changes.

Do not print anything else to Serial except these replies and BTN.
```
