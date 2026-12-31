#!/usr/bin/env python3
"""An agent's scratch-site loop over `rex mcp` (stdio, newline-delimited JSON-RPC).

usage: mcp-scratch-loop.py <plugin dir> <https port>

create a scratch site -> copy a plugin in -> activate it -> see it run -> delete the site.
Prints PASS/FAIL lines; exits 0 only when every step passed.
"""
import json, re, select, subprocess, sys, time, urllib.request, ssl

plugin_dir, port = sys.argv[1], sys.argv[2]
slug = plugin_dir.rstrip("/").split("/")[-1]
fails = 0

def verdict(ok, what, detail=""):
    global fails
    if not ok:
        fails += 1
    print(("PASS  " if ok else "FAIL  ") + what + (f" — {detail}" if detail else ""), flush=True)
    return ok

proc = subprocess.Popen(["rex", "mcp"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1)
next_id = 0

def send(method, params=None, notify=False):
    global next_id
    msg = {"jsonrpc": "2.0", "method": method}
    if params is not None:
        msg["params"] = params
    if not notify:
        next_id += 1
        msg["id"] = next_id
    proc.stdin.write(json.dumps(msg) + "\n"); proc.stdin.flush()
    return None if notify else next_id

def recv(want_id, timeout):
    deadline = time.time() + timeout
    while time.time() < deadline:
        ready, _, _ = select.select([proc.stdout], [], [], 1.0)
        if not ready:
            if proc.poll() is not None:
                raise RuntimeError("rex mcp exited: " + proc.stderr.read()[:600])
            continue
        line = proc.stdout.readline()
        if not line.strip():
            continue
        msg = json.loads(line)
        if msg.get("id") == want_id:
            return msg
    raise TimeoutError(f"no answer to request {want_id} in {timeout}s")

def call(tool, args, timeout=900):
    answer = recv(send("tools/call", {"name": tool, "arguments": args}), timeout)
    if "error" in answer:
        return False, json.dumps(answer["error"])[:500]
    result = answer.get("result", {})
    text = "\n".join(c.get("text", "") for c in result.get("content", []) if c.get("type") == "text")
    return not result.get("isError", False), text

try:
    init = recv(send("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "x86-ci", "version": "1"}}), 60)
    info = init.get("result", {}).get("serverInfo", {})
    verdict("result" in init, "initialize", f"{info.get('name')} {info.get('version')}, protocol {init.get('result', {}).get('protocolVersion')}")
    send("notifications/initialized", notify=True)
    tools = recv(send("tools/list"), 60).get("result", {}).get("tools", [])
    names = {t["name"] for t in tools}
    verdict({"scratch_create_site", "scratch_add_package", "wp_run", "scratch_delete_site"} <= names, "tools/list", f"{len(names)} tools")

    ok, text = call("scratch_create_site", {"name": "x86ci"})
    verdict(ok, "scratch_create_site", text[:300].replace("\n", " "))
    # Issue #36: up to 0.9.10 this reply could say the backend "isn't running" about a serving site.
    print(("INFO  " if "isn't running" not in text else "NOTE  ") + "scratch_create_site's own reading: "
          + ("serving" if "isn't running" not in text else "backend 'isn't running' (issue #36)"), flush=True)
    site_id = domain = None
    try:
        data = json.loads(text)
        site_id = data.get("site_id") or data.get("id")
        domain = data.get("domain")
    except Exception:
        pass
    if not site_id:
        m = re.search(r'"(?:site_id|id)"\s*:\s*"([^"]+)"', text) or re.search(r"\(([0-9a-f-]{8,})\)", text)
        site_id = m.group(1) if m else None
    if not domain:
        m = re.search(r"([a-z0-9-]+\.scratch\.[a-z0-9.-]+)", text)
        domain = m.group(1) if m else None
    print(f"INFO  site_id={site_id} domain={domain}", flush=True)
    if not (site_id and domain):
        raise RuntimeError("could not read the scratch site's id and domain from the answer")

    ok, text = call("scratch_add_package", {"site_id": site_id, "source": plugin_dir})
    verdict(ok, "scratch_add_package", text[:200].replace("\n", " "))
    ok, text = call("wp_run", {"site_id": site_id, "args": ["plugin", "activate", slug]})
    verdict(ok and "activated" in text.lower(), f"wp_run plugin activate {slug}", text[:200].replace("\n", " "))
    ok, text = call("wp_run", {"site_id": site_id, "args": ["plugin", "list", "--status=active", "--field=name"]})
    verdict(ok and slug in text, "wp_run plugin list shows it active", text[:200].replace("\n", " "))

    url = f"https://{domain}:{port}/"
    try:
        with urllib.request.urlopen(url, timeout=60, context=ssl.create_default_context()) as r:
            verdict(r.status == 200 and r.headers.get("X-Hello-X86") == "ran", f"GET {url} — the plugin ran (verified TLS)", f"{r.status}, X-Hello-X86={r.headers.get('X-Hello-X86')}")
    except Exception as e:
        verdict(False, f"GET {url}", repr(e)[:300])

    ok, text = call("scratch_delete_site", {"site_id": site_id})
    verdict(ok, "scratch_delete_site", text[:200].replace("\n", " "))
    ok, text = call("list_sites", {})
    verdict(ok and domain not in text, "list_sites no longer has it", f"{len(text)} bytes")
except Exception as e:
    verdict(False, "the loop", repr(e)[:500])
finally:
    proc.stdin.close()
    try:
        proc.wait(timeout=10)
    except Exception:
        proc.kill()
sys.exit(1 if fails else 0)
