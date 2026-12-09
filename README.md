# Unified Test Automation Framework

TypeScript automation for web and native mobile testing. Each runner owns its
platform-specific setup and tests; `shared/` contains only framework-neutral
behavior used by both.

## Start here

1. Install the Node.js version in `.nvmrc`.
2. Run `npm ci` from the repository root.
3. Follow the platform guide for environment setup and test execution:
   - [Web / Playwright](./web/README.md)
   - [Native mobile / WebdriverIO + Appium](./mobile/README.md)

The root `package.json` is the single dependency and command entry point.
GitHub Actions workflows live in `.github/workflows/`. See the platform guides
for what each workflow runs and how to trigger it.

## Repository boundaries

- `web/` — Playwright configuration, page objects, fixtures, test data, and web
  specs.
- `mobile/` — WebdriverIO configuration, native screens, test data, and mobile
  specs.
- `shared/` — framework-neutral configuration and utilities used by both
  runners.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the design principles and complete
decision log. Platform-specific setup and commands belong in the corresponding
folder README rather than here.

## Common checks

```bash
npm run check
npm run typecheck
```

Never commit credentials, app builds, or local `.env` files. Use environment
variables or GitHub Actions secrets for sensitive values.
