# Third-party notices

Fork Pineapple's own source is licensed under the MIT License (see `LICENSE`).
It depends on third-party packages that keep their own licenses. This file
records the ones that need attention when you distribute a built application.

## `@imgly/background-removal` — AGPL-3.0

- **Used by:** the Remove Background node (`src/utils/backgroundRemoval.ts`).
- **Version:** `^1.7.0` (see `package.json` and `package-lock.json`).
- **License:** GNU Affero General Public License, version 3.0.
- **License text:** [`LICENSES/AGPL-3.0.txt`](LICENSES/AGPL-3.0.txt).
- **Upstream:** <https://github.com/imgly/background-removal-js>

This package is linked into the same application as the MIT-licensed code.
Running the app locally for yourself is ordinary use. **If you distribute a
built application** (a desktop installer, a container image, or a hosted
version), that distribution includes AGPL-3.0 code, and AGPL-3.0's source,
notice and network-use requirements apply to the combined work. The MIT license
continues to apply to the MIT-licensed portions; MIT and AGPL-3.0 are
compatible in this direction, but the distributed whole is not "MIT only".

The corresponding source for this application's MIT-licensed code is this
repository. If you publish binaries, point recipients at the exact tag or commit
you built from. The source for `@imgly/background-removal` itself is the upstream
repository above, at the version recorded in `package-lock.json`; include or link
that source as well, because this repository does not contain it.

The first time Remove Background runs, `@imgly/background-removal` downloads its
model and WebAssembly files from `staticimgly.com` (the library's default
`publicPath`). The image being edited is processed locally and is not uploaded.
To remove that third-party download, host the model assets yourself and set the
library's `publicPath` (see `src/utils/backgroundRemoval.ts`).

If you want Fork Pineapple to be MIT-only, remove the Remove Background feature
and the dependency instead of shipping it in binaries.

## Bundled agent CLIs

The Agent feature uses `@anthropic-ai/claude-agent-sdk` (Claude Code) and
`@openai/codex`. The standard desktop installer bundles both packages, and the
binary resolver prefers their bundled binaries before executables on `PATH`; it
does not necessarily use the user's own installation. Those packages are licensed
by their vendors, not by this project. If you distribute installers, review their
terms and include their notices.

## OpenRouter SDKs

- **Used by:** the OpenRouter image provider and the OpenRouter agent harness.
- **Packages:** `@openrouter/agent` and `@openrouter/sdk`.
- **License:** Apache License 2.0 (see each package in `node_modules` and
  `package-lock.json`).
- **Upstream:** <https://github.com/OpenRouterTeam/typescript-sdk>

The app contacts `openrouter.ai` only when the user has configured an
OpenRouter key or selected an OpenRouter model. The key is sent in the
`Authorization` header to OpenRouter and is not sent to any other service.

## Other dependencies

The remaining npm dependencies use their own licenses (MIT, Apache-2.0, BSD,
ISC, MPL and others). They are listed with versions in `package-lock.json`.

To produce a fuller inventory before a release:

```bash
npx license-checker --production --summary
```

This file is a practical notice, not legal advice. Re-check it whenever a
dependency is added, removed or upgraded.
