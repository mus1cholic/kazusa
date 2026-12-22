---
name: kazusa-contribute
description:
  Develop and verify Kazusa features for the mus1cholic/kazusa fork, including
  real local browser checks, visual review, comparison screenshots and staged
  pull requests to f1yingbanana/kazusa. Use for contributor work and for pulling
  or syncing the latest Kazusa changes on this fork.
---

# Contribute to Kazusa

**Verify user-visible changes in the running local app before reporting them
complete.** Open the rendered views and inspect them yourself. A passing test, a
mock, a DOM snapshot or an unopened screenshot leaves visual verification
pending.

## Sync with upstream

For this fork, a request to pull the latest Kazusa changes includes syncing both
local `main` and `mus1cholic/kazusa:main` unless the user specifies otherwise.
Identify the remotes by URL and fetch both `main` branches. Fast-forward local
`main` to `f1yingbanana/kazusa:main` and push that same upstream commit to the
fork's `main`. Preserve local edits, saves, feature branches and `dev/skills`.
If a branch has unique commits, report the divergence and avoid resetting or
force-pushing it. Verify all three `main` branches point to the same commit.

## Prepare the change

- Check `git status -sb`, `git remote -v` and any existing PR. Identify remotes
  by URL. Here `origin` is `f1yingbanana/kazusa` and `fork` is
  `mus1cholic/kazusa`. Fresh clones may reverse them.
- Continue an existing feature on its branch. Start new contributions from
  current upstream `main` on a separate feature branch. Keep `dev/skills` and
  `pr-assets/*` out of feature history. Follow the checkout's instructions and
  relevant Kazusa skills.
- Define the user action, visible outcome and likely regression. Reproduce the
  starting behavior and capture the same view before editing. For work already
  under way, use a separate checkout of the PR base. Protect uncommitted work
  and keep each writable world under one supervisor.

## Run the real local app

1. From the checkout root, use the Node version in the README and run
   `npm run dev`. For a static test world set `KAZUSA_START_PAUSED=1` in the
   launching shell. The Windows launcher `Kazusa.cmd` in this workspace's
   outputs folder already does this. Reuse a running server only after
   confirming its checkout and world.
2. Use `http://127.0.0.1:3000` consistently. The web UI can start minutes before
   the gateway on port 18789. Wait for `GET /kazusa/world` to return JSON with a
   world and clock. Verify the player and clock speed (0 for paused). On a new
   checkout, finish local setup first. Skip the provider key for static UI
   tests.
3. Preserve the user's current world. Check saves with
   `node scripts/world.mjs saves`. Prefer an isolated test world or a suitable
   existing save. Save progress before switching scenarios. Use fictional data
   through the app's own flows, including a case the change should exclude. Keep
   secrets, saves and `apps/kazusa/world/` local. Browser preferences depend on
   the profile and origin.

## Inspect the result

1. Run focused tests for the changed layers, formatting on touched files and
   `git diff --check`. Compare suspected pre-existing failures on the same base
   when feasible. After gateway code changes, confirm the new code is loaded.
2. Open the changed route in a fresh browser context connected to the real local
   gateway. Exercise the controls with real data. Check the normal path, a
   boundary or empty state, and refresh or persistence where relevant. Cover
   player and spectator permissions when they differ. Keep mocked tests as
   separate evidence.
3. Inspect desktop and narrow layouts (for example 1440 and 390 px). Use the
   actual mobile navigation. Wait for data, fonts and portraits, then **open the
   images** or examine the live browser pixels. Check labels, active selection,
   content, overflow, alignment and obscured controls. Inspect browser errors
   and failed requests. Fix issues and repeat on the final revision.
4. Record the route, scenario, widths, actions, visible observations and test
   outcomes. Give the user a local link and quick reproduction steps. If
   blocked, say which visual checks remain unverified. Keep the server available
   for a requested hands-on test. Stop temporary servers you started when done.

### Reusable browser check

Run from the active Kazusa checkout.
[verify-local.mjs](scripts/verify-local.mjs) uses the app's Playwright
installation and Chrome. It checks the local gateway, opens isolated contexts,
and prints a temporary screenshot directory. Inspect the PNGs yourself.
`PLAYWRIGHT_BASE_URL` can select another loopback server. `PLAYWRIGHT_CHANNEL`
selects the installed browser channel.

For a new feature, adapt [the chat example](scripts/check-chat-filters.mjs) in a
temporary script. Pass `verifyLocal(route, exercise)` a callback that interacts
with the page, asserts the result and calls `await capture("state-name")` at
meaningful points. Keep the scenario specific to the change.

Run this example with the **Chat filter test** save paused and Lee selected.

```sh
node .agents/skills/kazusa-contribute/scripts/check-chat-filters.mjs
```

Expect five chats, three DMs including ARONA and two groups. Searching for book
narrows the groups to Book Club. Favoriting Mina in a fresh profile shows her DM
and Art Club. The script never loads a save. These sample records live on the
development machine.

## Review each PR

Apply these checks from the
[maintainer's review of PR #189](https://github.com/f1yingbanana/kazusa/pull/189#issuecomment-7920397273)
when planning the change and again before opening or updating the PR.

- **Check which versions must work together.** Kazusa ships the web app and
  Gateway together. Use their shared contract and skip fallbacks for older
  Gateways unless a supported deployment needs them. Keep recovery for real
  failures. For example, verify that a failed request preserves available
  results and that Retry restores the missing ones.
- **Match tests to the suite.** Reserve `apps/web/e2e/` for tests against a
  running world through the real app, proxy and Gateway. Put cases that need
  simulated API responses in focused unit or integration tests. Use the local
  world for visual verification even when those tests pass.
- **Keep the project spec in sync.** When behavior changes, find the relevant
  upstream spec and update it in the same PR. For UI changes, check
  `.agents/skills/kazusa-client/references/ux.md`. A short line describing the
  new behavior and default is often enough.

## Share only when requested

- Review the staged diff and the complete branch comparison against upstream
  `main`. Stage the relevant code, tests and project specs. Exclude fork-only
  skills, screenshots, local tooling and world data. Push the feature branch to
  the fork when authorized.
- For a visual PR, show **Before** and **After** side by side using the same
  route, data, role, viewport, theme and crop. Review both images for private
  data and overlays. Label illustrative fixtures separately from live
  verification. Prefer PR attachments or use a separate fork asset branch with
  commit-pinned image URLs. Verify both images load in the rendered description.
- For a fork-first draft, target `mus1cholic/kazusa:main`. The fork is public. A
  draft against upstream appears there immediately. Only on explicit submission,
  open a separate upstream draft from the same feature branch into
  `f1yingbanana/kazusa:main`. Reuse the verified title, description, evidence
  and screenshots. Check for an existing PR before creating or retrying. Verify
  target, head, draft status and changed files. Leave review requests and
  merging to the user unless asked.

## Maintain this skill on the fork

Edit it in a separate worktree on `dev/skills`. Never merge that branch into a
contribution. In a fresh checkout, fetch the fork's `dev/skills` branch. If the
destination is absent and untracked, add `/.agents/skills/kazusa-contribute/` to
Git's local `info/exclude`. Then run
`git restore --source=fork/dev/skills --worktree -- .agents/skills/kazusa-contribute`
using the actual fork remote. Check
`git check-ignore -v .agents/skills/kazusa-contribute/SKILL.md` and confirm the
index is unchanged. Preserve any local edits on refresh.
