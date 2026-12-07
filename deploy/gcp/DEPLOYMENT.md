# Active demo deployment

Published December 7, 2026. Public page access, protected staff routes, image loading and browser error checks passed. A short hosted Lucía conversation delivered live audio and video and was explicitly closed; this used one daily voice reservation.

- Demo: https://ai-kiosk.136.115.147.162.sslip.io/platform
- Alex: https://ai-kiosk.136.115.147.162.sslip.io/kiosk
- Juliana: https://ai-kiosk.136.115.147.162.sslip.io/juliana
- Lucía: https://ai-kiosk.136.115.147.162.sslip.io/lucia
- GCP project: `ai-kiosk-demo-20261118`
- VM: `ai-kiosk-demo`, `us-central1-a`, `e2-standard-2`
- Static address: `136.115.147.162`
- Billing account: user-selected account ending `C314BE`
- Running application source: `32a1d0e0613b`
- One app container and one Caddy proxy; persistent data under `/opt/ai-kiosk/data`

Visitors need no credentials. Staff pages retain the existing gateway password and privileged APIs require staff/admin tokens. Internal credentials remain in ignored local files and must not be distributed to guests. The shared daily voice allowance is 12 starts of at most five minutes, resetting at midnight UTC. One voice call may run at a time.

The new counter portraits are published. Live custom faces are not activated: the original three jobs are still tuning, and creation of counter versions returned HTTP 402 Payment required. Existing working live faces remain configured.

Use the [operations guide](README.md) for updates, backups, rollback and stopping/starting the VM. The demo remains available while the Mac is off. Hosting incurs ongoing VM, disk, IP and network charges; Tavus minutes are separate. This initial demo uses a generated sslip.io hostname; replace it with an organization-owned domain when desired.
