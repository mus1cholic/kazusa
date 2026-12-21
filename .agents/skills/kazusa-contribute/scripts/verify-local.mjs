import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Resolve the app's installed Playwright, even if the skill lives in another worktree.
const { chromium, expect } = createRequire(resolve("apps/web/package.json"))(
  "@playwright/test",
);

export async function verifyLocal(
  route,
  exercise,
  { widths = [1440, 390] } = {},
) {
  const base = new URL(
    process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000",
  );
  const url = new URL(route, base);
  assert(
    base.protocol === "http:" &&
      ["127.0.0.1", "localhost", "[::1]"].includes(base.hostname) &&
      url.origin === base.origin &&
      !url.username &&
      !url.password,
    "Use the local Kazusa server and a relative app URL.",
  );
  const response = await fetch(new URL("/kazusa/world", base), {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  assert(response.ok, "Gateway is not ready (HTTP " + response.status + ").");
  const state = await response.json();
  assert(
    state.world && Number.isFinite(state.clock?.speed),
    "Expected a live Kazusa world.",
  );
  console.log("Local server", base.origin, "clock speed", state.clock.speed);
  const dir = await mkdtemp(join(tmpdir(), "kazusa-visual-"));
  console.log("Inspect the screenshots in", dir);
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
  });
  try {
    for (const width of widths) {
      const page = await browser.newPage({
        baseURL: base.origin,
        viewport: { width, height: width < 768 ? 844 : 900 },
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(30000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        const endpoint = new URL(r.url());
        if (endpoint.origin === base.origin && r.status() >= 500)
          errors.push(r.status() + " " + endpoint.pathname);
      });
      let count = 0;
      const capture = async (name) => {
        assert(
          /^[a-z0-9-]+$/i.test(name),
          "Use a short, safe screenshot label.",
        );
        assert.equal(new URL(page.url()).origin, base.origin);
        // Let Next's dev indicator settle after navigation. The gateway's
        // event stream stays open, so network idle is a poor readiness signal.
        await page
          .locator("nextjs-portal")
          .getByText(/^(Rendering|Compiling)/)
          .first()
          .waitFor({ state: "hidden" });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter(
                (img) =>
                  img.getBoundingClientRect().top < innerHeight &&
                  img.clientWidth,
              )
              .map((img) => img.decode()),
          );
        });
        await page.screenshot({
          path: join(dir, width + "-" + ++count + "-" + name + ".png"),
          animations: "disabled",
        });
      };
      try {
        await page.goto(url.href, {
          waitUntil: "domcontentloaded",
          timeout: 90000,
        });
        await exercise({ page, width, expect, capture, state });
        assert(count > 0, "Call capture() in the feature scenario.");
        assert.deepEqual(
          errors,
          [],
          "Browser or local server errors: " + errors.join(", "),
        );
        console.log(
          width,
          "px - interactions passed. Open and inspect the PNGs.",
        );
      } catch (error) {
        if (new URL(page.url()).origin === base.origin)
          await page
            .screenshot({
              path: join(dir, width + "-failure.png"),
              timeout: 5000,
            })
            .catch(() => {});
        throw error;
      } finally {
        await page.context().close();
      }
    }
  } finally {
    await browser.close();
  }
  return dir;
}
