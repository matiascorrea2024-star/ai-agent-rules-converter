# Node.js 20+ HTTP Security, SSRF Protection & Bounded Streams

## Non-Negotiable Network & SSRF Guardrails
- Never pass user-supplied URLs directly to `fetch()` with `redirect: "follow"`. Always use `redirect: "manual"` and validate every hop (max 5 redirects).
- Resolve target hostnames with `dns.lookup(host, { all: true })` before connecting and block all IPv4 private/reserved ranges (`0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, `>= 224.0.0.0`) and IPv6 loopback/ULA/link-local/multicast/IPv4-mapped hex ranges (`::1`, `fc00::/7`, `fe80::/10`, `ff00::/8`, `::ffff:*`).
- Keep `AbortController` timers active across BOTH headers (`fetch()`) AND streaming body reads (`reader.read()`), clearing the timer only inside `finally {}`.
- Always cancel unused redirect response bodies (`await resp.body?.cancel().catch(() => {})`) to prevent socket/memory leaks.
- Enforce strict byte caps (`<= 2 MB`) on untrusted response streams before UTF-8 decoding.

## Input Validation & Error Hygiene
- Reject non-`http:` / non-`https:` schemes (`file:`, `ftp:`, `javascript:`, `data:`) explicitly.
- Never interpolate untrusted inputs into shell commands (`child_process.exec`); use `execFile` with explicit argument arrays.
- Strip secrets, API tokens, and internal stack traces from API responses returned to clients.
