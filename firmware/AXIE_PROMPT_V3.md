# Axie prompt v3: add the DHT11 sensor (paste into the same Studio project)

Module change: take the Passive Buzzer out of P4 and put the Temperature & Humidity (DHT11, AX22-0011) module in P4. Matrix P1, button P2, IR P3 stay.

```
Update the firmware. The buzzer is removed: P4 is now the DHT11 Temperature & Humidity module (AX22-0011). Keep everything else exactly as it is (all commands, rules, replies, matrix padlock, button LED and BTN, IR NEC send, TIME, STATE format).

Changes:
1. Remove all buzzer code. Where the firmware used to beep twice on REFUSED, instead flash the whole matrix amber (255,120,0) twice for 150 ms, then redraw the padlock. Where ALARM beeped, keep only the red matrix flash.
2. Read the DHT11 every 2 seconds and keep the last good reading (temperature in C as an integer, humidity in % as an integer).
3. New command SENSE -> reply: SENSE temp=<t> hum=<h>   (use temp=-1 hum=-1 if no good reading yet)
4. Add temp=<t> hum=<h> to the STATE line, before rules=. Example: STATE lock=1 heat=0 rb=0 hm=99 temp=22 hum=45 rules=
Do not print anything else except the command replies and BTN.
```

After the green Flashed tick: close the Studio tab (it holds the USB port), then tell Claude.
