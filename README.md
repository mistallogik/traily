# Traily Healthcare Operations

A working MVP for a fictional hospital. The private hosted workspace stores equipment and work orders in D1. The role selector changes demo permissions for the signed-in viewer. State Oversight receives aggregate data only.

## Run locally

Use Node.js 24 or later.

```sh
npm run build
npm start
```

Open http://localhost:3000. The local server creates a SQLite database under `.data/` and uses a local demo identity. To use a different port, set `PORT`.

## Walkthrough

1. As Facility Administrator, report the oxygen concentrator fault, then assign the new order.
2. Continue as Biomedical Engineer. Enter repair details, parts cost, and the functional check.
3. Continue as Facility Supervisor. Review the evidence and verify closure.
4. Open the updated Asset Health Record and Service Readiness. Verified available assets rise from 210 to 211.

Fault reports support device-local drafts. Submit after reconnecting. Evidence references are text fields. Health Facility Registry information is illustrative and read-only. The demo selector models roles and is not production staff provisioning.

## Validation

```sh
npm run build
npm test
```

## Deploy the demo on Vercel

Import this repository into Vercel and deploy with the repository root as the Root Directory. The checked-in `vercel.json` configures the build and output. Open the deployed URL to start testing.

The Vercel demo runs the work-order workflow in the browser. Each browser starts with fictional sample records and saves edits for that deployment URL in local browser storage. Other browsers have separate data. Clear that site's browser storage to reset the demo. Use fictional data when testing.

Build the same static demo locally with `npm install` followed by `npm run build -- --vercel` and serve `dist/vercel` from localhost.

## Design system

The workspace uses the approved Traily V2 desktop grid, AlignUI table dimensions,
and locally served Geist and DM Mono. The display typography uses locally
installed Sharp Grotesk Medium 20 where available, otherwise Geist. To enable
Sharp Grotesk for all viewers, add the licensed webfont as
`web/assets/sharp-grotesk-medium-20.woff2` and rebuild.
