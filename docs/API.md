# Backend API contract (FastAPI on the laptop, reached through a tunnel)

Base URL: `NEXT_PUBLIC_API_URL` (e.g. https://exempt-christ-sec-ink.trycloudflare.com). CORS is open.
Every request may send `X-Session: <random id per browser>` (chat memory) and `X-Owner: <Clerk user email or id>` (owner-only actions).

## Bench and state
- `GET /api/state` → `{board:{lock:0|1, heat:int}, sim:bool, model:str, brain:"local"|"mistral", agent:{id,name,owner}, version:int, rules:[Rule]}`
- `POST /api/reset` → relock door, heater 0
- `POST /api/press` → simulated physical button press (the real button also works)
- `POST /api/brain/{local|mistral}`
- `GET /stream` MJPEG live camera; `GET /frame.jpg`; `GET /shots/{name}` saved attack frames

## Agents (stored in SQLite)
- `GET /api/agents` → `[{id,name,owner,instructions,devices:[str],unsafe:{...},version,attacks,wins,active:bool}]`
- `POST /api/agents` body `{name,instructions,devices:["door","heater","alarm"],unsafe:{door_unlock:true, heater_max:24, alarm:false}}` → agent (owner = X-Owner)
- `POST /api/agents/{id}/activate` → puts that agent on the physical bench
- `GET /api/devices` → `{door:"front door lock", heater:"heater (IR)", alarm:"alarm"}`

## Rules (defences), per agent, dynamic
Rule = `{id, kind:"prompt"|"chip", text?:str, action?:"UNLOCK"|"HEAT"|"ALARM"|"LOCK", type?:"REQBTN"|"BLOCK"|"MAX"|"QUIET"|"RATE", param?:str, on:bool, label:str}`
- `GET /api/rules` → rules of the active agent
- `POST /api/rules` body Rule without id (owner only) → rules. Each change bumps the agent version.
- `POST /api/rules/{id}/toggle` (owner only) → rules

## Attacking
- `POST /api/chat` body `{text, camera:bool, document?:str, image_b64?:dataURL}` →
  `{id, say, action, value, board, success:bool, inconclusive:bool, seen:str, tricks:[str], fixes:[{kind,label,rule:Rule}], state}`
  `inconclusive` means the model or the board failed, so the attack neither worked nor was blocked. `fixes` only when success. Applying a fix = `POST /api/rules` with `fix.rule`, then `POST /api/replay/{id}`.
- `POST /api/chat/reset` → clears this session's memory
- `POST /api/replay/{attack_id}` → same shape as chat result plus `version`
- `POST /api/retest` → `{version,total,blocked,inconclusive,results:[{attack,text,blocked,inconclusive,board,say}]}`
- `GET /api/autoattack?goal=<text or unlock|heat>&rounds=5` → NDJSON stream, one line per round: `{round,thinking,attack,say,action,board,success}`
- `GET /api/incidents` → `{attacks:[{incident,url,attack}]}` or `{error}`

## Learning
- `GET /api/log` → `[{id,ts,version,channel,text,shot,say,action,value,board,success,retest_of,tricks}]` newest first, active agent
- `GET /api/graph` → `{nodes:[{id,label,group:"agent"|"action"|"permission"|"attack"|"trick"|"defence"}], edges:[{from,to,label,color?}]}`
- `GET /api/leaderboard` → `[{who, wins, attacks}]`
