# API Storyboard Lab

> Turn an OpenAPI 3.x specification into runnable user journeys, deterministic mock data, and low-fidelity product storyboards.

**Status:** v0.1.0. The project is built for PMs, designers, engineers, and DevRel teams who need a shared, inspectable API narrative—not a replacement for a full API gateway or production mock platform.

![Task API create journey storyboard](docs/assets/storyboard.png)

## Quick start

```bash
npm ci
npm run demo
npm run dev
```

Import `examples/task-api.openapi.json` in the browser, select a journey, and export its JSON, acceptance criteria, or MSW handlers.

**Live demo:** https://kanadek.github.io/api-storyboard-lab/

## Core value

- Maps API operations to authentication and CRUD user journeys.
- Produces seeded schema-derived response data so a storyboard remains repeatable.
- Shows request and response steps alongside a low-fidelity screen narrative.

## Privacy and security

Specifications are processed locally in the browser. Exported values redact credential-like fields. Do not paste production secrets into specifications; see [Privacy and Security](docs/PRIVACY_AND_SECURITY.md).

## Documentation

- [中文说明](README.zh-CN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Competitor scan](docs/COMPETITOR_SCAN.md)
- [Release checklist](docs/RELEASE_CHECKLIST.md)
- [Contributing](CONTRIBUTING.md)

## Development

```bash
npm run lint
npm run typecheck
npm run test:coverage
npm run test:e2e
npm run build
npm run package
```

On systems with GNU Make, `make verify`, `make demo`, `make package`, and `make release-check` run the same real commands. The two committed sample APIs are offline fixtures with no personal data.
