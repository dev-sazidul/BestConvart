# Network Security, Cloudflare Origin Lockdown & SSRF Hardening

## 1. Application-Layer SSRF Protections (`html-to-pdf`)
1. **Single-Resolution IP Pinning (`backend/app/services/convert/html_policy.py`):**
   - `resolve_public_url()` validates scheme (`http`/`https`), rejects embedded credentials, blocked hostnames (`localhost`, `.local`, `.internal`, `metadata.google.internal`, etc.), and resolves DNS once in Python.
   - Every resolved IP is checked against loopback, private (`RFC 1918`), link-local (`169.254.0.0/16` / `fe80::/10`), CGNAT (`100.64.0.0/10`), multicast, reserved, and IPv4-mapped IPv6 ranges.
   - `fetch_pinned_public_url()` connects directly to the validated IP over `socket.create_connection((pinned_ip, port))` (with TLS SNI + certificate verification for HTTPS) instead of letting the HTTP client or Chromium re-resolve DNS.
   - Automatic HTTP redirect following is disabled; every `3xx` `Location` target is re-validated through `resolve_public_url()` up to 5 hops.
2. **Chromium Lock (`backend/app/services/convert/html_to_pdf.py`):**
   - Chromium is launched with `--host-resolver-rules=MAP * ~NOTFOUND` so Chromium's own network stack cannot perform independent DNS lookups.
   - All `http://` and `https://` requests are intercepted via `page.route("**/*")` and fulfilled through `fetch_pinned_public_url()`.
   - Service workers (`service_workers="block"`), WebSockets, `file://`, and uploaded-HTML scripts/network access are disabled.

## 2. Required Host Firewall Rules (`DOCKER-USER` + `INPUT` on `br-bc-egress`)
Application-level pinning cannot replace kernel-level isolation. Note two Netfilter requirements on the Docker host:
- **`DOCKER-USER` (`FORWARD` chain)** filters packets routed from `br-bc-egress` to external/internal subnets.
- **`INPUT` chain** filters packets sent from `br-bc-egress` directly to the **VPS host's own IP addresses** (including the host's public IP or Docker bridge gateway IP, which bypass `FORWARD` / `DOCKER-USER`).

Run and persist (`netfilter-persistent save` / `iptables-save`) on the production VPS:

```bash
# 1. Prevent containers on br-bc-egress from initiating connections to the VPS host itself
iptables -I INPUT -i br-bc-egress -j DROP
iptables -I INPUT -i br-bc-egress -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT

# 2. Block routed backend egress to metadata, loopback, link-local, CGNAT, RFC1918, multicast & reserved ranges
iptables -I DOCKER-USER -i br-bc-egress -d 0.0.0.0/8 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 127.0.0.0/8 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 10.0.0.0/8 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 172.16.0.0/12 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 192.168.0.0/16 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 100.64.0.0/10 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 169.254.0.0/16 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 198.18.0.0/15 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 224.0.0.0/4 -j DROP
iptables -I DOCKER-USER -i br-bc-egress -d 240.0.0.0/4 -j DROP

# 3. IPv6 equivalents (if IPv6 is enabled on Docker)
ip6tables -I INPUT -i br-bc-egress -j DROP
ip6tables -I INPUT -i br-bc-egress -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
ip6tables -I DOCKER-USER -i br-bc-egress -d ::1/128 -j DROP
ip6tables -I DOCKER-USER -i br-bc-egress -d fe80::/10 -j DROP
ip6tables -I DOCKER-USER -i br-bc-egress -d fc00::/7 -j DROP
ip6tables -I DOCKER-USER -i br-bc-egress -d ff00::/8 -j DROP
```

Alternatively, if `html-to-pdf` URL mode is not required, set `egress_net` to `internal: true` in `docker-compose.yml` to disable all outbound internet access from the backend container.

## 3. Cloudflare Origin Lockdown & Trusted Proxy IP Detection
- Because `html-to-pdf` URL mode fetches user-supplied public URLs from the VPS, target servers can observe the VPS egress IP. Always restrict inbound TCP `80`/`443` on the VPS firewall (UFW / `iptables` / cloud security group) strictly to **Cloudflare's published IPv4 and IPv6 ranges** (and enable Cloudflare **Authenticated Origin Pulls** on Nginx) so external clients cannot bypass Cloudflare Proxy to hit Nginx directly.
- Next.js rate limiters (`frontend/src/lib/rate-limit.ts`, shared by `/api/v1/tools/[tool]`, `/api/v1/tools/preview`, and `/api/v1/contact`) verify the connecting proxy hop against `TRUSTED_PROXY_CIDRS` (Cloudflare IPv4/IPv6 CIDRs by default) using `node:net.BlockList` before trusting `CF-Connecting-IP` or stripping Cloudflare hops from `X-Forwarded-For`. Ensure host Nginx passes the connecting socket IP (`proxy_set_header X-Real-IP $remote_addr;` and `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`).
