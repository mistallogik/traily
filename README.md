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

1. Import this repository into Vercel with the repository root as the Root Directory. The checked-in `vercel.json` defines the build, static output, and API routes.
2. Connect a new Turso database to the project. Configure `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` for the Vercel environment you intend to deploy. The token needs read and write access to this database.
3. Set `TRAILY_DEMO_PASSWORD` as a sensitive Vercel environment variable. Use a randomly generated password of at least 16 characters.
4. Deploy and open the site. Sign in as `traily` with your demo password. The first API request creates the schema and seeds the sample records. Use a separate Turso database for previews if you want preview edits isolated from the production demo.

This setup uses a shared password and a single demo workspace. Everyone with the password shares the same records and role selector. Keep this deployment for fictional demo data. The existing Sites deployment uses its own sign-in and database.

## Design system

The workspace uses the approved Traily V2 desktop grid, AlignUI table dimensions,
and locally served Geist and DM Mono. The display typography uses locally
installed Sharp Grotesk Medium 20 where available, otherwise Geist. To enable
Sharp Grotesk for all viewers, add the licensed webfont as
`web/assets/sharp-grotesk-medium-20.woff2` and rebuild.
