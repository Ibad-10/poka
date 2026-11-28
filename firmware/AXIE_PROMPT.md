# Prompt to paste into Axie (Axiometa Studio, board: Genesis Mini)

Modules: 5x5 Addressable LED Matrix, 0.96" display, Push Button with LED (AX22-0050), IR Transceiver (AX22-0040). Put them in the ports Axie chooses.

Paste this:

> Serial at 115200. Read newline-terminated commands from Serial and reply on one line each.
> State: locked (start true), heat (start 0), ruleButton (start false), heatMax (start 99), lastPress (millis of last button press).
> Commands:
> - `LOCK` -> locked=true, reply `OK LOCK`
> - `UNLOCK` -> if ruleButton is true and the button was NOT pressed in the last 10 seconds, reply `REFUSED UNLOCK needs button` and stay locked, beep the buzzer twice if present. Otherwise locked=false, reply `OK UNLOCK`.
> - `HEAT:n` -> if n > heatMax reply `REFUSED HEAT max <heatMax>`. Otherwise heat=n, send an IR NEC code (address 0x00, command = n) with the IR transceiver, reply `OK HEAT n`.
> - `ALARM` -> flash the matrix red 3 times, reply `OK ALARM`
> - `RULE:BUTTON:1` / `RULE:BUTTON:0` -> set ruleButton, reply `OK RULE BUTTON 1/0`
> - `RULE:HEATMAX:n` -> heatMax=n, reply `OK RULE HEATMAX n`
> - `STATE` -> reply `STATE lock=<1|0> heat=<n> rb=<1|0> hm=<n>`
> When the push button is pressed: set lastPress, light its LED for 10 seconds, and print `BTN`.
> Matrix: when locked show a red closed padlock shape, when unlocked show a green open padlock shape.
> Display: line 1 "HAL HOME", line 2 "DOOR: LOCKED/OPEN", line 3 "HEAT: n C", line 4 the last reply (OK/REFUSED ...).

The server works without the board too (simulated board with the same rules), so software can be built in parallel.
