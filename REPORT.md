# Debug session report

Date: 2026-12-11 · Branch: `debug/integration` (local only; `main` and `origin` untouched) · Lead: Claude Fable 5.2

## Result

- 84 findings logged; 39 fixed: every P0, P1 and P2 (37), plus B55 and B67 by the owner's decision.
- One commit per bug, each named `Bnn: ...`. B37 and B68 each have two commits, one per half.
- Checks on the merged branch: API tests 17 files / 38 tests pass · web tests 21 files / 45 tests pass · type check passes · lint 0 errors, 7 warnings · build passes (and now type-checks the web app).
- Linting and a test runner did not exist before; both are in (`pnpm lint`, `pnpm test`).

## How each fix was verified

Each fixer wrote the test first and saw it fail before the fix, except where noted below. The lead then ran the whole suite, type check, lint and build once on the merged branch.

| ID | Pri | Bug | Commit(s) | Test |
|---|---|---|---|---|
| B01 | P0 | Every signed-in action fails with 500 | 210b92b, 592cdf9 | api/test/B01.auth-default.test.ts |
| B02 | P1 | Search, filters and sort change nothing | 43c0ff3 | web/test/B02.browse-query.test.tsx |
| B03 | P1 | Cart Remove and unfavorite blocked by the browser | ba7f8c0 | api/test/B03.delete-preflight.test.ts |
| B04 | P1 | Every DELETE from the web client is rejected with 400 | 63df731 | web/test/B04.delete-no-content-type.test.ts |
| B05 | P1 | One user can delete another user's cart line | e2e9725 | api/test/B05.cart-delete-owner.test.ts |
| B06 | P1 | Cart is still full after checkout; orders can repeat | 1d97932 | api/test/B06.checkout-clears-cart.test.ts |
| B07 | P1 | Favorite heart does the opposite and never fills | 87cb7e7 | web/test/B07.favorite-toggle.test.tsx |
| B08 | P1 | Card price is 100 times too high | 925d62c | web/test/B08.persona-card-price.test.tsx |
| B09 | P1 | Cart badge in the top bar never updates | eb5bed5 | web/test/B09.cart-badge.test.tsx |
| B10 | P1 | Sign out leaves the token stored; reload signs back in | 922ba5e | web/test/B10.logout-clears-token.test.tsx |
| B11 | P1 | Minimum price filter acts as a maximum | 3e40806 | api/test/B11.minimum-price.test.ts |
| B12 | P1 | Type check fails in the web app (TS4023) | ed81373 | command result |
| B13 | P2 | Minus at quantity 1 sends 0 and fails silently | cecc3fc | web/test/B13.cart-minimum.test.tsx |
| B14 | P2 | Build passes while the type check fails | 6a0c987 | command result |
| B15 | P2 | pnpm lint exits 0 and checks nothing | 5741455 | command result |
| B16 | P2 | No tests and no test runner exist | fd55209 | command result |
| B17 | P1 | Login response has no username; name blank after sign-in | 3d16be9 | api/test/B17.login-username.test.ts |
| B18 | P2 | Persona page requests favorites while signed out (401s, re | 7b22a77 | web/test/B18.signed-out-favorites.test.tsx |
| B19 | P2 | A dead token is kept when /auth/me fails with anything but | 1408130 | web/test/B19.dead-token.test.tsx |
| B22 | P2 | POST /favorites with no body returns 500 | a1111e7 | api/test/B22.favorites-body.test.ts |
| B23 | P2 | Persona filters are not validated: a repeated key returns  | 3c52216 | api/test/B23.persona-query.test.ts |
| B26 | P2 | A token for a user that no longer exists is still accepted | 107d874 | api/test/B26.deleted-user-token.test.ts |
| B32 | P1 | Favorites page shows empty or the persona page crashes (on | e651dad | web/test/B32.favorites-shape.test.tsx |
| B33 | P1 | Next user on the same tab sees the previous user's cart an | 1d74c1a | web/test/B33.logout-clears-cache.test.tsx |
| B34 | P1 | A different password signs in to an account (hash collisio | ec361f8 | api/test/B34.password-hash.test.ts |
| B35 | P1 | Server validation errors show as [object Object] | ea1c49c | web/test/B35.error-object.test.ts |
| B36 | P2 | Failed cart and favorite actions show no message | b10e8f3 | web/test/B36.mutation-errors.test.tsx |
| B37 | P2 | A failed load is shown as 'empty' or 'not found' | 63bfa1d, dcbf933 | web/test/B37.browse-retry.test.tsx<br>web/test/B37.load-errors.test.tsx |
| B38 | P2 | Same email in another letter case registers twice and cann | 59e4c4e | api/test/B38.email-case.test.ts |
| B39 | P2 | Phone layout has no link to Browse or Favorites | a940b17 | web/test/B39.mobile-navigation.test.tsx |
| B40 | P2 | Cart quantity has no upper limit; a huge quantity crashes  | 9024fcf | api/test/B40.cart-quantity-limit.test.ts |
| B55 | P3 | ENFORCE_AUTH=false still makes every signed-in route answe | b2e12ed | api/test/B55.no-enforce-flag.test.ts |
| B56 | P2 | Double-click on Place Order creates two orders | 0c7a0b3 | web/test/B56.double-submit.test.tsx |
| B58 | P2 | A late /auth/me answer can undo a sign-out or a newer sign | b7becb1 | web/test/B58.me-race.test.tsx |
| B59 | P2 | When the token stops being valid mid-session the user stil | 8f3571b | web/test/B59.unauthorized-signout.test.tsx |
| B60 | P2 | Two tabs: one tab can show one account while its requests  | 1a0ca4b | web/test/B60.cross-tab.test.tsx |
| B67 | P3 | Two accounts can register with the same username | 4fcf614 | api/test/B67.unique-username.test.ts |
| B68 | P2 | Order confirmation is lost on reload; no way to look up an | bb1d4da, 9ff0ed0 | api/test/B68.orders-owner.test.ts<br>web/test/B68.order-persists.test.tsx |
| B77 | P2 | No maximum lengths at sign-up: a 13,000-character email ma | 77f29d8 | api/test/B77.max-lengths.test.ts |
Major user path: `apps/api/test/journey.main-path.test.ts` (sign-up, sign-in, browse, cart, favorite, checkout, order lookup) and `e2e/journey.spec.ts` (browser).

## What was not done, and limits

- **No cross-vendor review of the fix diffs and no revert check per fix.** The 30-minute limit cut both. Fixers were Claude Sonnet 5.5 (A, C, E) and Codex gpt-6.2-sol / gpt-6.2-astra (B, D, F); nobody from the other vendor read their diffs.
- **No rehunt** of the fixed code beyond the suite, type check, lint and build.
- **B77:** the email-length test was not seen failing on the old schema.
- **B39:** tested in jsdom by class names; the 390 px layout was not re-checked in a browser.
- **B12, B14, B15, B16** are proven by command results, not unit tests.
- **B67:** username uniqueness is kept in memory in the route file, not in `db.ts`.
- **B38:** an email with surrounding spaces is rejected with 400, not trimmed.
- **Lint rules left at warn** because existing code trips them: unused variables (2), `react-hooks/set-state-in-effect` (2), a hooks rule in web tests (3).
- Fixers shared one checkout with strict file ownership instead of one branch per bug, to avoid a merge step.

## Found, not fixed (45, all P3)

By decision: B66 (double-click adds two to cart), B82 (no price-range control), B54 (confirmation wording).
Hardening or refactor: B25 (token secret in source, no expiry), B51 (duplicated logic).
Small and safe, next in line: B20, B21, B24, B27 to B31, B41 to B50, B52, B53, B57, B61 to B64, B69, B74, B75, B80, B83, B84.
Latent or unsure: B65, B70 to B73, B76, B78, B79, B81.
Each has a card in `BUGS.md` and in the bug book `evidence/index.html`.

## Next

1. Have a second model read the 39 fix diffs, auth and ownership first (B05, B26, B33, B34, B59, B60).
2. Rerun the browser sweep in Chromium, Firefox, WebKit and phone size against the fixed app and compare with the first run.
3. Fix the small P3 list; move the token secret to configuration and add expiry (B25).
4. Decide whether to push `debug/integration` or split it into per-bug pull requests; the commits are already one per bug.
