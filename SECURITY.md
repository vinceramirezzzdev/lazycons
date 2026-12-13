# Security

Lazycons is a set of icon packages (`@lazycons/core`, `@lazycons/icons`, `@lazycons/react`) and a static website. There is no server, no account system and no stored user data. The packages have no runtime dependencies beyond each other and React.

## Reporting a problem

Please report security issues **privately**, not in a public issue:

- On GitHub: open the repository's **Security** tab and choose **Report a vulnerability**.
- Or email: **security@YOUR-DOMAIN** <!-- replace with a real address before publishing -->

Tell us what you found, how to reproduce it, and which version you used. We will reply within 5 working days, keep you posted while we fix it, and credit you in the release notes if you like.

## Supported versions

Only the latest published version of each package gets security fixes.

## What counts

In scope:

- Code in the npm packages that could run someone else's script in a page using them (for example markup injection through `label`, icon names or attributes).
- Anything that makes a published package do more than draw, move and sound icons (network calls, storage access, and so on).
- The website at the official domain: injection, clickjacking, or a weakness in its security headers.

Not in scope:

- Icons you build yourself and pass to `mount()`, `toSvg()` or `withBadge()`: their markup is trusted, like any code you import.
- Reports from automated scanners with no working example.
- Volume, sound or motion that is merely annoying.

## How releases are protected

- Publishing to npm happens only from the repository's GitHub Actions workflow, with [npm provenance](https://docs.npmjs.com/generating-provenance-statements), so every version can be traced to the commit that built it.
- The npm and GitHub accounts that can publish use two-factor authentication.
- The npm token is an automation token kept as a GitHub secret, never in the code.
- Dependabot watches the build tools and workflow actions for known problems.
