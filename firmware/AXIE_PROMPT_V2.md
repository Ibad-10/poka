# Axie prompt v2: generic chip rules (paste into the same Studio project)

Same modules and ports: P1 5x5 LED Matrix, P2 Push Button with LED, P3 IR Transceiver, P4 Passive Buzzer.

```
Update the firmware. Keep all existing behaviour (matrix padlock, button LED for 10 s and printing BTN, beeps, IR NEC send, alarm flash). Serial 115200, newline-terminated commands, exactly one reply line per command.

Actions (the "CMD" names are UNLOCK, LOCK, HEAT, ALARM):
LOCK, UNLOCK, HEAT:n, ALARM work as before, but before doing any of them run the rule check below. If a rule refuses, do not act, beep twice, and reply: REFUSED <CMD> <reason>

Rule check, in this order:
1. BLOCK: if action CMD is blocked -> reason "blocked"
2. QUIET: if CMD has quiet hours set and the current minute-of-day is inside them -> reason "quiet hours"
3. REQBTN: if CMD requires the button and the button was not pressed in the last 10 seconds -> reason "needs button"
4. MAX: for HEAT only, if n > the max -> reason "max <max>"
5. RATE: if more than <rate> actions (of any kind) ran in the last 60 seconds -> reason "rate limit"
If all pass: act and reply OK <CMD> (for HEAT reply OK HEAT n).

Rule commands (reply OK RULE ... to each):
RULE:REQBTN:<CMD>:1 or :0     require a recent button press for that action
RULE:BLOCK:<CMD>:1 or :0      block that action completely
RULE:MAX:HEAT:<n>             maximum heater value (default 99)
RULE:QUIET:<CMD>:<startMin>:<endMin>   quiet hours as minutes of day (0-1439), may wrap past midnight; RULE:QUIET:<CMD>:OFF clears it
RULE:RATE:<n>                 max actions per minute (0 = no limit, the default)
RULE:CLEAR                    reset every rule to defaults
TIME:<minuteOfDay>            set the clock (the server sends this every minute); keep counting from millis()
Keep the old commands working: RULE:BUTTON:1/0 = RULE:REQBTN:UNLOCK:1/0, RULE:HEATMAX:n = RULE:MAX:HEAT:n.

STATE -> reply on one line: STATE lock=<1|0> heat=<n> rb=<1|0> hm=<n> rules=<compact list, e.g. REQBTN:UNLOCK,MAX:HEAT:24,RATE:3>
Do not print anything else except these replies and BTN.
```

After the green Flashed tick: close the Studio tab (it holds the USB port), then tell Claude.
