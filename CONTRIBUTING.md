# Contributing

This is a personal, experimental fork of Node Banana. It is public so the code
and the decisions can be read. It is not a project with a public issue queue or
an open PR queue.

## Current policy

- **Issues are disabled.**
- **Pull requests are limited to collaborators.** Anyone can read the repository
  and comment, but only invited collaborators can open a pull request.
- **Unsolicited PRs are not part of the workflow.** If you want to be considered
  as a collaborator, contact me through my GitHub profile with a short note
  about what you want to work on and a link to a branch or patch.
- **Security reports** follow [SECURITY.md](SECURITY.md), not a public issue.

The request queue may open up later; for now this keeps the project readable
without promising triage for every drive-by PR.

## If you are a collaborator

- Branch from `develop` and open PRs into `develop`.
- `master` is the release branch. It moves only by a PR from `develop`.
- Keep one logical change per PR and use the PR template.
- Keep each PR under CodeRabbit's 100-file review limit. Split larger work by
  area instead of hiding files with a broad path filter.
- Run `npm run typecheck`, `npm run test:run`, and `cd site && npm run build`
  when `site/` changes.
- Keep persistent state namespaced: `FORK_PINEAPPLE_*` environment variables,
  `fork-pineapple-*` storage keys, and `~/.fork-pineapple` on disk.
- Do not import or overwrite the original Node Banana app's state. Changes that
  affect saved data need an explicit, deliberate migration.
- Upstream fixes belong upstream:
  [shrimbly/node-banana](https://github.com/shrimbly/node-banana).
