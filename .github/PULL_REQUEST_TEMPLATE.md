<!-- Keep the what short; the diff already shows it. Spend the words on why. -->

## What changed

<!-- One or two paragraphs. -->

## Why

<!-- The problem, the decision, and anything you deliberately did not do. -->

## Verification

- [ ] `npm run typecheck`
- [ ] `npm run test:run`
- [ ] `cd site && npm run build` (if `site/` changed)
- [ ] Manual check / screenshots (if UI changed)

## Fork checklist

- [ ] No secrets, `.env` files, personal paths, session logs, or unreviewed generated media
      (regenerated icons from `npm run icons` are allowed)
- [ ] New persistence uses `FORK_PINEAPPLE_*`, `fork-pineapple-*`, or `~/.fork-pineapple`
- [ ] No upstream settings, credentials, library metadata, or edit files are read or written
- [ ] New third-party or licence-relevant code updates `THIRD_PARTY_NOTICES.md`
- [ ] No unrelated commits

## Notes for the reviewer

<!-- Optional: risk, follow-ups, anything CodeRabbit should ignore. -->
