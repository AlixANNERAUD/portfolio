import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, firefox } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:4173";
const output = resolve("artifacts/browser");
mkdirSync(output, { recursive: true });

const targets = [
  "/",
  "/fr/",
  "/projects",
  "/fr/projects",
  "/projects/xila",
  "/fr/projects/xila",
  "/projects/huffman",
  "/fr/projects/huffman",
  "/experiences",
  "/fr/experiences",
  "/about",
  "/fr/about",
];
const widths = [320, 375, 768, 1440];
// Header collapse breakpoint: same value as narrowQuery in SiteHeader.astro.
const headerBreakpoint = 820;
const failures = [];
let checked = 0;

for (const [engineName, engine] of [
  ["chromium", chromium],
  ["firefox", firefox],
]) {
  const browser = await engine.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    for (const path of targets) {
      const url = base + path;
      try {
        // Load each page only once; resizing is enough to test each breakpoint.
        await page.setViewportSize({ width: 1440, height: 900 });
        const response = await page.goto(url, {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        assert.equal(response?.status(), 200, url + " should resolve");
        await page.locator("main").first().waitFor({ timeout: 7000 });

        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForTimeout(60);
          const horizontalOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 2,
          );
          if (
            horizontalOverflow &&
            width === 320 &&
            path.includes("/experiences")
          ) {
            const offenders = await page.evaluate(() =>
              [...document.body.querySelectorAll("*")]
                .filter((node) => {
                  const box = node.getBoundingClientRect();
                  return (
                    box.width > 0 &&
                    (box.right > window.innerWidth + 2 || box.left < -2)
                  );
                })
                .slice(0, 18)
                .map((node) => ({
                  tag: node.tagName.toLowerCase(),
                  id: node.id,
                  className:
                    typeof node.className === "string"
                      ? node.className.slice(0, 90)
                      : "",
                  rect: (() => {
                    const r = node.getBoundingClientRect();
                    return {
                      left: Math.round(r.left),
                      right: Math.round(r.right),
                      width: Math.round(r.width),
                    };
                  })(),
                })),
            );
            console.error(
              engineName +
                " " +
                url +
                " width=320 overflow diagnostics: " +
                JSON.stringify(offenders),
            );
          }
          assert.equal(
            horizontalOverflow,
            false,
            url + " horizontal overflow at " + width,
          );

          if (
            (path === "/" || path === "/fr/" || path.endsWith("/projects")) &&
            (width === 375 || width === 1440)
          ) {
            const name = path.replace(/\W+/g, "-") || "home";
            await page.screenshot({
              path: resolve(
                output,
                engineName + "-" + name + "-" + width + ".png",
              ),
              fullPage: false,
              timeout: 10000,
            });
          }
          checked++;
        }
      } catch (error) {
        failures.push(engineName + " " + path + ": " + error);
      }
    }

    // Area filters: one row of buttons, each count matching the cards it
    // shows, a single pressed button, the live count announced, "All"
    // restoring every card, and no overflow at 390px.
    for (const [path, allName] of [
      ["/projects", "All"],
      ["/fr/projects", "Tous"],
    ]) {
      try {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path, {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        const bar = page.locator(".showcase-filters");
        await bar.waitFor({ state: "visible", timeout: 10000 });
        const buttons = bar.getByRole("button");
        const cards = page.locator(".showcase-card");
        const visibleCards = page.locator(".showcase-card:visible");
        const status = page.locator("[data-catalogue] [role=status]");
        const total = await cards.count();
        assert.ok(total >= 26, path + " should list every project");
        assert.ok((await buttons.count()) >= 5, path + " needs area filters");
        assert.equal(
          await page
            .locator("[data-catalogue] select, [data-catalogue] input")
            .count(),
          0,
          path + " should have no search or sort controls",
        );

        for (let i = (await buttons.count()) - 1; i >= 0; i--) {
          const button = buttons.nth(i);
          await button.click();
          const expected = Number(
            await button.locator(".showcase-filter-count").innerText(),
          );
          assert.equal(
            await visibleCards.count(),
            expected,
            path + " " + (await button.innerText()) + " count",
          );
          assert.equal(await button.getAttribute("aria-pressed"), "true");
          assert.equal(
            await bar.locator('button[aria-pressed="true"]').count(),
            1,
          );
          assert.match(
            await status.textContent(),
            new RegExp("\\b" + expected + "\\b"),
          );
        }
        // The loop ends on the first button, "All".
        assert.match(
          await buttons.first().innerText(),
          new RegExp("^" + allName),
        );
        assert.equal(await visibleCards.count(), total);
        assert.equal(new URL(page.url()).search, "", path + " clean address");

        // Back from a project page returns to the same filtered list.
        const security = bar.locator("button[value=security]");
        await security.click();
        const filtered = await visibleCards.count();
        assert.ok(filtered < total, path + " security is a subset");
        await visibleCards.first().getByRole("link").first().click();
        await page.waitForURL("**/projects/*", {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        await page.goBack({ waitUntil: "domcontentloaded", timeout: 10000 });
        await page
          .locator('button[value=security][aria-pressed="true"]')
          .waitFor({ timeout: 10000 });
        assert.equal(
          await visibleCards.count(),
          filtered,
          path + " Back keeps the filter",
        );
        assert.equal(
          new URL(page.url()).searchParams.get("category"),
          "security",
          path + " the address keeps the filter",
        );
        // A new load, so that the back/forward cache cannot hide an error.
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(base + path + "?category=data", {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        const restored = bar.locator('button[value=data][aria-pressed="true"]');
        await restored.waitFor({ timeout: 10000 });
        const box = await restored.boundingBox();
        assert.ok(
          box && box.x >= 0 && box.x + box.width <= 390,
          path + " the restored filter is on the screen",
        );
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path + "?category=unknown", {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        await bar.waitFor({ state: "visible", timeout: 10000 });
        assert.equal(
          await visibleCards.count(),
          total,
          path + " an unknown category shows every project",
        );

        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(60);
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 2,
          ),
          false,
          path + " catalogue overflows at 390px",
        );
        checked++;
      } catch (error) {
        failures.push(engineName + " " + path + " filters: " + error);
      }
    }

    // Homepage "orbit": the name as the single H1, a field of linked tiles
    // that never covers the copy, then the Now section. With JavaScript the
    // tiles part around the pointer, hovering shows related projects and a
    // decoded caption, and the chips highlight a category.
    for (const path of ["/", "/fr/"]) {
      try {
        for (const [width, height] of [
          [1440, 900],
          [1024, 768],
          [768, 900],
          [375, 812],
          [320, 640],
        ]) {
          await page.setViewportSize({ width, height });
          await page.goto(base + path, {
            waitUntil: "load",
            timeout: 10000,
          });
          const hero = page.locator("section.orbit");
          assert.equal(
            await hero.count(),
            1,
            path + " hero should render once",
          );
          assert.equal(await page.locator("h1").count(), 1, path + " one H1");
          assert.equal(
            (await page.locator("#home-title").innerText())
              .replace(/\s+/g, " ")
              .trim(),
            "Alix ANNERAUD",
            path + " H1 names its owner",
          );
          const tiles = hero.locator(".orbit-tile:visible");
          assert.equal(
            await tiles.count(),
            width >= 960 ? 19 : 13,
            path + " visible tiles at " + width,
          );
          assert.equal(
            await hero.locator(".orbit-chips").isVisible(),
            true,
            path + " chips appear with JavaScript",
          );
          const actions = hero.locator(".orbit-actions a");
          assert.equal(await actions.count(), 2, path + " two direct links");
          for (const action of await actions.all()) {
            const box = await action.boundingBox();
            assert.ok(
              box && box.y + box.height <= height,
              path + " direct links are on the first screen at " + width,
            );
          }
          if (width >= 960) {
            const gap = await page.evaluate(
              () =>
                document.querySelector(".orbit-caption").getBoundingClientRect()
                  .top -
                document.querySelector(".orbit-copy").getBoundingClientRect()
                  .bottom,
            );
            assert.ok(gap >= 0, path + " the caption covers the copy: " + gap);
          }
          // Wait for the entrance, then check that no tile covers the copy.
          await page.waitForTimeout(1300);
          const overlaps = await page.evaluate(() => {
            const copy = [
              ...document.querySelectorAll(
                ".orbit-title-line, .orbit-tagline, .orbit-actions a, .orbit-chips button",
              ),
            ]
              .filter((node) => node.getClientRects().length)
              .map((node) => node.getBoundingClientRect());
            return [...document.querySelectorAll(".orbit-tile")]
              .filter((tile) => tile.getClientRects().length)
              .filter((tile) => {
                const t = tile.getBoundingClientRect();
                return copy.some(
                  (c) =>
                    t.left < c.right &&
                    t.right > c.left &&
                    t.top < c.bottom &&
                    t.bottom > c.top,
                );
              })
              .map((tile) => tile.getAttribute("href"));
          });
          assert.deepEqual(
            overlaps,
            [],
            path + " tiles cover the copy at " + width,
          );
          // No tile covers another, so no logo or link is ever hidden.
          const covered = await page.evaluate(() => {
            const boxes = [...document.querySelectorAll(".orbit-tile")]
              .filter((tile) => tile.getClientRects().length)
              .map((tile) => [
                tile.closest(".orbit-node").dataset.id,
                tile.getBoundingClientRect(),
              ]);
            return boxes.flatMap(([a, r], i) =>
              boxes
                .slice(i + 1)
                .filter(
                  ([, s]) =>
                    Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 &&
                    Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1,
                )
                .map(([b]) => a + "/" + b),
            );
          });
          assert.deepEqual(covered, [], path + " tiles overlap at " + width);
          if (width < 960) {
            const small = await page.evaluate(
              () =>
                [...document.querySelectorAll(".orbit-tile")]
                  .filter((tile) => tile.getClientRects().length)
                  .filter((tile) => {
                    const r = tile.getBoundingClientRect();
                    return r.width < 43.5 || r.height < 43.5;
                  }).length,
            );
            assert.equal(small, 0, path + " touch targets under 44px");
          } else {
            const fill = await page.evaluate(
              () =>
                document.querySelector(".site-header").getBoundingClientRect()
                  .height +
                document.querySelector(".orbit").getBoundingClientRect()
                  .height -
                window.innerHeight,
            );
            assert.ok(
              fill >= -2,
              path + " hero fills the viewport (" + fill + ")",
            );
          }
          assert.equal(
            await page.evaluate(
              () =>
                document.documentElement.scrollWidth > window.innerWidth + 2,
            ),
            false,
            path + " horizontal overflow at " + width,
          );
          checked++;
          if (width === 1440 || width === 375) {
            await page.screenshot({
              path: resolve(
                output,
                engineName +
                  "-" +
                  (path === "/" ? "en" : "fr") +
                  "-orbit-" +
                  width +
                  ".png",
              ),
              timeout: 15000,
            });
          }
        }

        // Pointer: tiles part around the cursor, then settle once it leaves.
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path, { waitUntil: "load", timeout: 10000 });
        await page.waitForTimeout(1300);
        const core = await page
          .locator("[data-id=xila] .orbit-glyph")
          .boundingBox();
        await page.mouse.move(core.x - 90, core.y + 20, { steps: 4 });
        await page.mouse.move(core.x - 40, core.y + 30, { steps: 6 });
        await page.waitForTimeout(150);
        // Headless Firefox reports no fine pointer: the push is then off.
        const fine = await page.evaluate(
          () => matchMedia("(pointer: fine)").matches,
        );
        if (fine) {
          const moved = await page.evaluate(
            () =>
              [...document.querySelectorAll(".orbit-node")].filter((node) => {
                const [x = 0, y = 0] = (node.style.translate || "0px")
                  .split(" ")
                  .map(parseFloat);
                return Math.hypot(x, y) > 1;
              }).length,
          );
          assert.ok(moved > 0, path + " tiles should part around the pointer");
          const largest = await page.evaluate(() =>
            Math.max(
              ...[...document.querySelectorAll(".orbit-node")].map((node) => {
                const [x = 0, y = 0] = (node.style.translate || "0px")
                  .split(" ")
                  .map(parseFloat);
                return Math.hypot(x, y);
              }),
            ),
          );
          assert.ok(
            largest <= 56.5,
            path + " push is capped (" + largest + ")",
          );
        }

        // Hover: related projects light up with connectors, and the
        // caption decodes to the tile's data.
        const tile = page.locator("[data-id=xila] a");
        await page.mouse.move(
          core.x + core.width / 2,
          core.y + core.height / 2,
          {
            steps: 3,
          },
        );
        await page.waitForTimeout(600);
        const related = (
          await page.locator("[data-id=xila]").getAttribute("data-related")
        ).split(" ");
        assert.equal(
          await page.locator(".orbit-links line").count(),
          related.length,
          path + " one connector per related project",
        );
        assert.equal(
          await page.locator(".orbit-caption-text").innerText(),
          await tile.getAttribute("data-caption"),
          path + " caption decodes to the tile caption",
        );
        await page.mouse.move(700, 20, { steps: 4 });
        await page.waitForTimeout(1500);
        const settled = await page.evaluate(() =>
          [...document.querySelectorAll(".orbit-node")].every((node) =>
            /^(0px( 0px)?)?$/.test(node.style.translate),
          ),
        );
        assert.ok(settled, path + " tiles settle once the pointer leaves");
        assert.equal(
          await page.locator(".orbit-links line").count(),
          0,
          path + " connectors clear after hover",
        );

        // Chips: one category highlighted, the others dimmed; "all" resets.
        await page.locator(".orbit-chips button[data-cat=embedded]").click();
        assert.equal(
          await page
            .locator(".orbit-chips button[data-cat=embedded]")
            .getAttribute("aria-pressed"),
          "true",
        );
        assert.equal(
          await page.locator(".orbit-node[data-match]").count(),
          await page.locator(".orbit-node[data-cat=embedded]").count(),
        );
        assert.equal(
          await page.locator('.orbit-node[data-kind="org"][data-dim]').count(),
          5,
          path + " organizations dim under a category",
        );
        await page.locator(".orbit-chips button[data-cat=all]").click();
        assert.equal(await page.locator(".orbit-node[data-dim]").count(), 0);

        // Keyboard: a focused tile rests at its anchor and shows its caption.
        await page.locator("[data-id=nanoexpr] a").focus();
        await page.waitForTimeout(500);
        const rest = await page
          .locator("[data-id=nanoexpr]")
          .evaluate((node) => {
            const [x = 0, y = 0] = (node.style.translate || "0px")
              .split(" ")
              .map(parseFloat);
            return Math.hypot(x, y);
          });
        assert.ok(rest < 0.5, path + " a focused tile rests at its anchor");
        assert.equal(
          await page.locator(".orbit-caption").getAttribute("data-on"),
          "",
          path + " focus shows the caption",
        );

        // The button stops the drift and starts it again.
        const drift = () =>
          page
            .locator(".orbit-drift")
            .first()
            .evaluate((node) => getComputedStyle(node).animationPlayState);
        await page.evaluate(() => document.activeElement.blur());
        await page.waitForTimeout(200);
        const motion = page.locator(".orbit-motion");
        const pauseLabel = await motion.innerText();
        assert.equal(await drift(), "running", path + " the tiles drift");
        await motion.click();
        assert.equal(await drift(), "paused", path + " the button pauses");
        assert.notEqual(await motion.innerText(), pauseLabel);
        await motion.click();
        assert.equal(await drift(), "running", path + " the button resumes");
        assert.equal(await motion.innerText(), pauseLabel);

        // Off screen, the drift pauses.
        await page.setViewportSize({ width: 1440, height: 500 });
        await page.evaluate(() =>
          window.scrollTo(0, document.body.scrollHeight),
        );
        await page.waitForFunction(
          () => document.querySelector(".orbit").hasAttribute("data-paused"),
          null,
          { timeout: 3000 },
        );
        checked++;

        // Reduced motion: nothing moves, the caption still shows instantly.
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(base + path, { waitUntil: "load", timeout: 10000 });
        const reduced = await page
          .locator(".orbit-title-line")
          .first()
          .evaluate((node) => ({
            animation: getComputedStyle(node).animationName,
            opacity: getComputedStyle(node).opacity,
          }));
        assert.equal(reduced.animation, "none", path + " title is static");
        assert.equal(reduced.opacity, "1", path + " title stays readable");
        assert.equal(
          await page
            .locator(".orbit-drift")
            .first()
            .evaluate((node) => getComputedStyle(node).animationName),
          "none",
          path + " no drift under reduced motion",
        );
        assert.equal(
          await page.locator(".orbit-motion").isVisible(),
          false,
          path + " no pause button without motion",
        );
        await page.locator("[data-id=mini-train-store] a").focus();
        assert.equal(
          await page.locator(".orbit-caption-text").innerText(),
          await page
            .locator("[data-id=mini-train-store] a")
            .getAttribute("data-caption"),
          path + " caption is instant under reduced motion",
        );
        checked++;
        await page.emulateMedia({ reducedMotion: "no-preference" });
      } catch (error) {
        failures.push(engineName + " " + path + " orbit hero: " + error);
        await page.emulateMedia({ reducedMotion: "no-preference" });
      }
    }

    // A larger system text size widens the tiles: none may leave the screen.
    for (const width of [360, 390]) {
      const scaled = await browser.newContext({
        viewport: { width, height: 800 },
        hasTouch: true,
      });
      try {
        await scaled.addInitScript(() => {
          document.addEventListener("DOMContentLoaded", () => {
            document.documentElement.style.fontSize = "130%";
          });
        });
        const scaledPage = await scaled.newPage();
        await scaledPage.goto(base + "/", {
          waitUntil: "load",
          timeout: 10000,
        });
        // The orbit script shifts edge tiles back inside once the web fonts
        // are ready: poll for that instead of a fixed wait, which a busy CI
        // runner can outlast.
        const offScreen = () =>
          scaledPage.evaluate(() =>
            [...document.querySelectorAll(".orbit-tile")]
              .map((tile) => [
                tile.textContent.trim(),
                tile.getBoundingClientRect(),
              ])
              .filter(
                ([, r]) =>
                  r.width > 0 &&
                  (r.left < 0 ||
                    r.right > document.documentElement.clientWidth),
              )
              .map(([text]) => text),
          );
        let outside = await offScreen();
        for (let waited = 0; outside.length && waited < 3000; waited += 200) {
          await scaledPage.waitForTimeout(200);
          outside = await offScreen();
        }
        assert.deepEqual(outside, [], width + "px tiles off screen");
        checked++;
      } catch (error) {
        failures.push(engineName + " orbit large text: " + error);
      } finally {
        await scaled.close();
      }
    }

    // Touch screens: every name is visible (nothing depends on hover), the
    // chips are there from the first frame without the mouse hint, and a
    // category's connectors only join tiles that are shown.
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [1024, 768],
    ]) {
      const touch = await browser.newContext({
        viewport: { width, height },
        hasTouch: true,
      });
      try {
        const touchPage = await touch.newPage();
        await touchPage.goto(base + "/", { waitUntil: "load", timeout: 10000 });
        if (
          !(await touchPage.evaluate(() => matchMedia("(hover: none)").matches))
        ) {
          continue; // This engine does not emulate a touch-only screen.
        }
        assert.equal(
          await touchPage.locator(".orbit-tile:visible").count(),
          13,
          width + "px touch tiles",
        );
        const unnamed = await touchPage.evaluate(
          () =>
            [...document.querySelectorAll(".orbit-tile")]
              .filter((tile) => tile.getClientRects().length)
              .filter((tile) => {
                const label = tile.querySelector(".orbit-label");
                return (
                  getComputedStyle(label).clipPath !== "none" ||
                  getComputedStyle(label).position === "absolute"
                );
              }).length,
        );
        assert.equal(unnamed, 0, width + "px touch tiles without a name");
        assert.equal(
          await touchPage.locator(".orbit-hint").isVisible(),
          false,
          width + "px touch hint",
        );
        // A category can have all its projects outside the compact field.
        // Every chip must still lead to a visible link in that category.
        const chips = touchPage.locator(
          ".orbit-chips button:not([data-cat=all])",
        );
        const paths = (links) => links.map((link) => link.pathname);
        for (const chip of await chips.all()) {
          const category = await chip.getAttribute("data-cat");
          await chip.tap();
          const expected = await touchPage
            .locator(`.orbit-node[data-cat="${category}"] a`)
            .evaluateAll(paths);
          const shown = await touchPage
            .locator(
              ".orbit-node[data-match] a:visible, .orbit-results a:visible",
            )
            .evaluateAll(paths);
          assert.ok(
            shown.length && shown.every((href) => expected.includes(href)),
            width + "px touch filter: " + category,
          );
        }
        await touchPage.locator(".orbit-chips button[data-cat=all]").tap();
        assert.equal(
          await touchPage.locator(".orbit-results a:visible").count(),
          0,
        );
        await touchPage.locator(".orbit-chips button[data-cat=systems]").tap();
        await touchPage.waitForTimeout(300);
        const stray = await touchPage.evaluate(() => {
          const stage = document
            .querySelector(".orbit-stage")
            .getBoundingClientRect();
          const tiles = [...document.querySelectorAll(".orbit-tile")]
            .filter((tile) => tile.getClientRects().length)
            .map((tile) => tile.getBoundingClientRect());
          // Each end of a line sits on a shown tile.
          const onTile = (x, y) =>
            tiles.some(
              (r) =>
                x >= r.left - stage.left - 2 &&
                x <= r.right - stage.left + 2 &&
                y >= r.top - stage.top - 2 &&
                y <= r.bottom - stage.top + 2,
            );
          return [...document.querySelectorAll(".orbit-links line")].filter(
            (line) => {
              const [x1, y1, x2, y2] = ["x1", "y1", "x2", "y2"].map((name) =>
                Number(line.getAttribute(name)),
              );
              return !onTile(x1, y1) || !onTile(x2, y2);
            },
          ).length;
        });
        assert.equal(stray, 0, width + "px connectors to hidden tiles");
        checked++;
      } catch (error) {
        failures.push(engineName + " orbit touch: " + error);
      } finally {
        await touch.close();
      }
    }

    // Astro migration must preserve the centered editorial layout on wide screens.
    for (const path of [
      "/experiences",
      "/fr/experiences",
      "/about",
      "/fr/about",
    ]) {
      try {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path, {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        const container = page.locator(".editorial-page").first();
        await container.waitFor();
        const bounds = await container.boundingBox();
        assert.ok(bounds, path + " editorial container missing");
        assert.ok(
          bounds.width <= 1181,
          path + " editorial content is too wide: " + bounds.width,
        );
        assert.ok(
          Math.abs(bounds.x - (1440 - bounds.width) / 2) <= 2,
          path + " editorial content is not centered",
        );
        checked++;
      } catch (error) {
        failures.push(engineName + " " + path + " editorial width: " + error);
      }
    }

    // Each section hides entire older cards by default and has ONE section
    // toggle. All five older cards must show their full descriptions and tags
    // after expansion, with independent state for professional vs education.
    for (const [path, labels] of [
      [
        "/experiences",
        [
          "Show 3 earlier roles",
          "Hide 3 earlier roles",
          "Show 2 earlier milestones",
          "Hide 2 earlier milestones",
        ],
      ],
      [
        "/fr/experiences",
        [
          "Afficher 3 postes précédents",
          "Masquer 3 postes précédents",
          "Afficher 2 étapes précédentes",
          "Masquer 2 étapes précédentes",
        ],
      ],
    ]) {
      try {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path, {
          waitUntil: "domcontentloaded",
          timeout: 10000,
        });
        const groups = [
          {
            id: "professional",
            entries: ["insa-relations", "renault-cleon", "guenola-sahut"],
            show: labels[0],
            hide: labels[1],
          },
          {
            id: "education",
            entries: ["baccalaureat", "cambridge-b1"],
            show: labels[2],
            hide: labels[3],
          },
        ];
        assert.equal(
          await page.locator(".career-earlier-toggle").count(),
          2,
          path + " should have exactly two section-level toggles",
        );
        assert.equal(
          await page.locator(".career-expand-button").count(),
          0,
          path + " should have no per-card toggle buttons",
        );

        for (const group of groups) {
          const list = page.locator("#earlier-" + group.id);
          const revealButton = page.getByRole("button", {
            name: group.show,
            exact: true,
          });
          assert.equal(
            await revealButton.getAttribute("aria-controls"),
            "earlier-" + group.id,
          );
          assert.equal(
            await revealButton.getAttribute("aria-expanded"),
            "false",
          );
          assert.equal(
            await list.isVisible(),
            false,
            path + " " + group.id + " initially visible",
          );
          assert.equal(
            await list.locator(".career-card").count(),
            group.entries.length,
          );

          for (const id of group.entries) {
            const card = list.locator('[aria-labelledby="' + id + '-title"]');
            assert.equal(
              await card.count(),
              1,
              path + " must contain " + id + " in SSR",
            );
            assert.equal(
              await card.isVisible(),
              false,
              id + " initially visible",
            );
          }

          await revealButton.click();
          assert.equal(
            await list.isVisible(),
            true,
            group.id + " must be shown",
          );
          const hideButton = page.getByRole("button", {
            name: group.hide,
            exact: true,
          });
          assert.equal(await hideButton.getAttribute("aria-expanded"), "true");

          for (const id of group.entries) {
            const card = list.locator('[aria-labelledby="' + id + '-title"]');
            assert.equal(
              await card.isVisible(),
              true,
              id + " must be visible after expansion",
            );
            assert.equal(
              await card.locator(".career-summary").isVisible(),
              true,
              id + " must show the complete description",
            );
            assert.ok(
              (await card.locator(".career-highlights li").count()) >= 1,
              id + " should retain full detail bullets",
            );
          }

          // Expanding professional entries must not reveal older education cards.
          const otherId =
            group.id === "professional" ? "education" : "professional";
          assert.equal(
            await page.locator("#earlier-" + otherId).isVisible(),
            false,
            "Expanding " + group.id + " should not reveal " + otherId,
          );

          await hideButton.click();
          assert.equal(
            await hideButton.count(),
            0,
            group.id + " must return to 'show' state",
          );
          assert.equal(
            await list.isVisible(),
            false,
            group.id + " must collapse again",
          );
          checked++;
        }
        await page.screenshot({
          path: resolve(
            output,
            engineName +
              "-" +
              (path.startsWith("/fr/") ? "fr-" : "") +
              "experiences-1440.png",
          ),
          fullPage: true,
          timeout: 15000,
        });
      } catch (error) {
        failures.push(
          engineName + " " + path + " earlier experience groups: " + error,
        );
      }
    }

    // Timeline dates are machine metadata: JetBrains Mono with tabular
    // figures, in the rail at 1440 and inside the card at 390 (where the rail
    // hides). The section overline stays a plain label while the
    // earlier-roles toggle names the count.
    for (const [path, width, selector] of [
      ["/experiences", 1440, ".career-timeline-date"],
      ["/fr/experiences", 390, ".career-period"],
    ]) {
      try {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(base + path, {
          waitUntil: "load",
          timeout: 10000,
        });
        const date = page.locator(selector).first();
        assert.equal(await date.isVisible(), true, selector + " hidden");
        const style = await date.evaluate((node) => {
          const computed = getComputedStyle(node);
          return {
            family: computed.fontFamily,
            numeric: computed.fontVariantNumeric,
          };
        });
        assert.match(style.family, /JetBrains Mono/, selector + " font");
        assert.match(style.numeric, /tabular-nums/, selector + " figures");
        if (path.endsWith("experiences")) {
          // The overline is a plain label ("Experience"); the count lives in
          // the toggle, which names the number of earlier roles.
          const overline = (
            await page.locator("#professional .eyebrow").first().textContent()
          ).replace(/\s+/g, " ");
          assert.doesNotMatch(overline, /\d/, "overline " + overline);
          const toggle = page.locator("#professional .career-earlier-toggle");
          assert.match(await toggle.innerText(), /\d/, "toggle needs a count");
        }
        checked++;
      } catch (error) {
        failures.push(
          engineName + " " + path + " " + width + " mono metadata: " + error,
        );
      }
    }

    // Project cards: the whole card opens the project page through one
    // stretched title link, keyboard focus rings the card, hovering dims the
    // neighbours' art panels (motion allowed only), and numbers are stable
    // ranks.
    for (const [path, filter] of [
      ["/projects", false],
      ["/fr/projects", true],
    ]) {
      try {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.goto(base + path, {
          waitUntil: "load",
          timeout: 10000,
        });
        const cards = page.locator(".showcase-card");
        const [first, second] = [cards.nth(0), cards.nth(1)];
        // Only the art panel dims: the neighbours' text keeps its contrast.
        const opacity = (card) =>
          card
            .locator(".showcase-art")
            .evaluate((node) => Number(getComputedStyle(node).opacity));
        await first.scrollIntoViewIfNeeded();
        // Let the homepage entry animation finish first.
        await page.waitForTimeout(1000);
        await first.hover();
        await page.waitForTimeout(450);
        // Dimming is reserved to hover-capable pointers (headless Firefox
        // reports none): elsewhere every card keeps full opacity.
        const canHover = await page.evaluate(
          () => matchMedia("(hover: hover)").matches,
        );
        assert.equal(await opacity(first), 1, path + " hovered card dimmed");
        if (canHover) {
          assert.ok(
            (await opacity(second)) < 0.8,
            path + " neighbours should dim while a card is hovered",
          );
        } else {
          assert.equal(
            await opacity(second),
            1,
            path + " dimmed without hover",
          );
        }

        const link = first.locator(".showcase-card-link");
        await link.focus();
        assert.notEqual(
          await first.evaluate((node) => getComputedStyle(node).outlineStyle),
          "none",
          path + " focusing the card link should ring the card",
        );

        if (filter) {
          const target = cards.filter({ hasText: "nanoexpr" });
          const rank = () =>
            target.locator(".showcase-art-position").innerText();
          const before = await rank();
          const area = await target.getAttribute("data-category");
          await page
            .locator(`.showcase-filters button[value="${area}"]`)
            .click();
          assert.equal(
            await rank(),
            before,
            path + " card numbers must not change when filtering",
          );
        }

        // A click anywhere on a visible card opens its project page.
        const clicked = cards.filter({ visible: true }).first();
        const href = await clicked
          .locator(".showcase-card-link")
          .getAttribute("href");
        await clicked.click();
        await page.waitForURL((url) => url.pathname === href, {
          timeout: 5000,
        });

        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(base + path, { waitUntil: "load", timeout: 10000 });
        await first.hover();
        await page.waitForTimeout(300);
        assert.equal(
          await opacity(second),
          1,
          path + " reduced motion: neighbours must not dim",
        );
        assert.equal(
          await first.evaluate((node) => getComputedStyle(node).transform),
          "none",
          path + " reduced motion: hovered card must not move",
        );
        checked++;
      } catch (error) {
        failures.push(engineName + " " + path + " project cards: " + error);
      }
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }

    // Motion audit: with reduced motion requested, nothing animates, and
    // hovered cards, tiles, buttons and their arrows do not move.
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of [
      "/",
      "/fr/",
      "/projects",
      "/projects/xila",
      "/experiences",
      "/about",
    ]) {
      try {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path, { waitUntil: "load", timeout: 10000 });
        const animated = await page.evaluate(() =>
          [...document.querySelectorAll("*")]
            .filter((node) => getComputedStyle(node).animationName !== "none")
            .map((node) => node.tagName.toLowerCase() + "." + node.className)
            .slice(0, 5),
        );
        assert.deepEqual(animated, [], path + " animates under reduced motion");
        if (path === "/" || path === "/fr/") {
          assert.equal(
            await page
              .locator(".orbit-title-line")
              .first()
              .evaluate((node) => getComputedStyle(node).animationName),
            "none",
            path + " hero lines must not animate",
          );
        }
        for (const selector of [
          ".showcase-card",
          ".orbit-tile",
          ".home-doors a",
          ".editorial-next a",
          ".resume-link",
        ]) {
          const target = page.locator(selector).filter({ visible: true });
          if ((await target.count()) === 0) continue;
          await target.first().scrollIntoViewIfNeeded();
          await target.first().hover();
          await page.waitForTimeout(80);
          const moved = await target.first().evaluate((node) =>
            [node, ...node.querySelectorAll("*")]
              .filter((el) => {
                const style = getComputedStyle(el);
                return (
                  style.transform !== "none" ||
                  (style.translate !== "none" && style.translate !== "")
                );
              })
              .map((el) => el.tagName.toLowerCase() + "." + el.className),
          );
          assert.deepEqual(
            moved,
            [],
            path + " " + selector + " moves on hover under reduced motion",
          );
        }
        checked++;
      } catch (error) {
        failures.push(engineName + " " + path + " reduced motion: " + error);
      }
    }
    await page.emulateMedia({ reducedMotion: "no-preference" });

    // Adaptive pointer (site/Cursor): with a fine pointer, the dot replaces
    // the system pointer, turns into the highlight over a nav link and into
    // a text bar over prose. It frames a large link or a whole project card,
    // from whichever side the pointer enters, and only the hovered line of a
    // wrapped link. With reduced motion, nothing is created and the system
    // pointer stays. Headless Chromium has no fine pointer: it is
    // emulated through CDP. Firefox checks the dot only when its headless
    // pointer already reports as fine.
    {
      const cursorContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      const cursorPage = await cursorContext.newPage();
      const cdp =
        engineName === "chromium"
          ? await cursorContext.newCDPSession(cursorPage)
          : null;
      const emulate = async (reducedMotion) => {
        await cursorPage.emulateMedia({ reducedMotion });
        await cdp?.send("Emulation.setEmulatedMedia", {
          features: [
            { name: "hover", value: "hover" },
            { name: "pointer", value: "fine" },
            { name: "prefers-reduced-motion", value: reducedMotion },
          ],
        });
      };
      const probe = () =>
        cursorPage.evaluate(() => {
          const cursor = document.querySelector(".site-cursor");
          return {
            fine: matchMedia("(hover: hover) and (pointer: fine)").matches,
            cursors: [document.body, document.querySelector("main p")].map(
              (node) => getComputedStyle(node).cursor,
            ),
            mode: cursor?.dataset.mode ?? null,
            opacity: cursor ? +getComputedStyle(cursor).opacity : null,
          };
        });
      const visit = async () => {
        await cursorPage.goto(base + "/about", { waitUntil: "load" });
        await cursorPage.mouse.move(5, 600);
        const box = await cursorPage
          .locator(".site-main-nav a")
          .first()
          .boundingBox();
        await cursorPage.mouse.move(
          box.x + box.width / 2,
          box.y + box.height / 2,
          { steps: 4 },
        );
        await cursorPage.waitForTimeout(400);
        const nav = await probe();
        // A point on the first line of plain text (not a link) in the intro.
        const point = await cursorPage.evaluate(() => {
          const walker = document.createTreeWalker(
            document.querySelector("main p"),
            NodeFilter.SHOW_TEXT,
          );
          let node;
          while ((node = walker.nextNode())) {
            if (node.textContent.trim() && !node.parentElement.closest("a")) {
              break;
            }
          }
          const range = document.createRange();
          range.selectNodeContents(node);
          const rect = range.getClientRects()[0];
          return {
            x: rect.left + Math.min(20, rect.width / 2),
            y: rect.top + rect.height / 2,
          };
        });
        await cursorPage.mouse.move(point.x, point.y, { steps: 4 });
        await cursorPage.waitForTimeout(400);
        return { nav, text: await probe() };
      };
      // Move the pointer over points of an element (shares of its box). Give
      // the mode, how far the highlight is from the element (or from the
      // hovered line of a wrapped link), and how far the dot of a frame is
      // from the pointer.
      const hover = async (path, selector, points, prepare) => {
        await cursorPage.goto(base + path, { waitUntil: "load" });
        if (prepare) await cursorPage.evaluate(prepare);
        const node = cursorPage.locator(selector).first();
        await node.evaluate((element) =>
          element.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await cursorPage.mouse.move(2, 450);
        let point;
        for (const share of points) {
          point = await node.evaluate((element, [shareX, shareY]) => {
            const box = element.getBoundingClientRect();
            return {
              x: box.left + box.width * shareX,
              y: box.top + box.height * shareY,
            };
          }, share);
          await cursorPage.mouse.move(point.x, point.y, { steps: 3 });
        }
        await cursorPage.waitForTimeout(700);
        return node.evaluate(
          (element, { point, wrapped }) => {
            const cursor = document.querySelector(".site-cursor");
            const shape = cursor.getBoundingClientRect();
            const box = wrapped
              ? [...element.getClientRects()].find(
                  (rect) => point.y >= rect.top && point.y <= rect.bottom,
                )
              : element.getBoundingClientRect();
            const [dotX, dotY = 0] = getComputedStyle(cursor, "::after")
              .translate.split(" ")
              .map(parseFloat);
            return {
              mode: cursor.dataset.mode,
              gap: Math.max(
                ...["left", "top", "right", "bottom"].map((side) =>
                  Math.abs(shape[side] - box[side]),
                ),
              ),
              dotGap: Math.max(
                Math.abs(shape.left + 1 + dotX - point.x),
                Math.abs(shape.top + 1 + dotY - point.y),
              ),
            };
          },
          { point, wrapped: selector === "#wrapped-link" },
        );
      };
      try {
        await emulate("no-preference");
        const shown = await visit();
        if (shown.nav.fine) {
          assert.ok(
            shown.nav.cursors.every((cursor) => cursor === "none"),
            "the system pointer shows beside the dot: " + shown.nav.cursors,
          );
          assert.equal(
            shown.nav.mode,
            "snap",
            "hovered nav link: no highlight",
          );
          assert.ok(shown.nav.opacity > 0.9, "hovered nav link: dot hidden");
          assert.equal(shown.text.mode, "bar", "text: no text bar");
          const card = ".showcase-card:has(.showcase-card-link)";
          const middle = [[0.5, 0.5]];
          for (const [name, mode, path, selector, points, prepare] of [
            ["home doorway", "frame", "/", ".home-doors a", middle],
            ["card, from its art", "frame", "/projects", card, [[0.5, 0.1]]],
            [
              "card, from its art to its title",
              "frame",
              "/projects",
              card,
              [
                [0.5, 0.1],
                [0.15, 0.6],
              ],
            ],
            // Its hidden text splits the line into two boxes.
            [
              "link with hidden text",
              "snap",
              "/about",
              "#split-link",
              [[0.5, 0.5]],
              () => {
                const text = document.createElement("p");
                text.innerHTML =
                  '<a id="split-link" href="/">Text before<span class="visually-hidden">hidden</span> and text after</a>';
                document.querySelector("main p").after(text);
              },
            ],
            [
              "wrapped link",
              "snap",
              "/about",
              "#wrapped-link",
              [[0.1, 0.9]],
              () => {
                const text = document.createElement("p");
                text.style.width = "8rem";
                text.innerHTML =
                  'Text <a id="wrapped-link" href="/">a link that wraps on several lines</a>';
                document.querySelector("main p").after(text);
              },
            ],
          ]) {
            const result = await hover(path, selector, points, prepare);
            assert.equal(result.mode, mode, name + ": wrong mode");
            // The padding, plus some parallax off the center of the line.
            const limit = selector === "#wrapped-link" ? 14 : 9;
            assert.ok(result.gap <= limit, name + ": off by " + result.gap);
            if (mode === "frame") {
              assert.ok(
                result.dotGap <= 1,
                name + ": dot off the pointer by " + result.dotGap,
              );
            }
          }
          // One move off the card, then a still mouse: the frame must be gone.
          await hover("/projects", card, [[0.5, 0.5]]);
          await cursorPage.mouse.move(2, 450);
          await cursorPage.waitForTimeout(300);
          const left = await cursorPage.evaluate(() => {
            const cursor = document.querySelector(".site-cursor");
            const { width, height } = cursor.getBoundingClientRect();
            return { mode: cursor.dataset.mode, width, height };
          });
          assert.deepEqual(
            left,
            { mode: "dot", width: 18, height: 18 },
            "the frame stays after the pointer leaves the card",
          );
          // A filter can hide the hovered card: the animation loop must not
          // start a second time.
          await hover("/projects", card, [[0.5, 0.5]]);
          const callbacks = await cursorPage.evaluate(async () => {
            const nextFrame = () => new Promise((resolve) => native(resolve));
            const native = window.requestAnimationFrame.bind(window);
            const cards = document.querySelectorAll(".showcase-card");
            for (const hidden of [true, false, true, false]) {
              cards[0].style.display = hidden ? "none" : "";
              for (let i = 0; i < 4; i++) await nextFrame();
            }
            let calls = 0;
            window.requestAnimationFrame = (callback) => {
              calls++;
              return native(callback);
            };
            for (let i = 0; i < 10; i++) await nextFrame();
            window.requestAnimationFrame = native;
            return calls;
          });
          assert.ok(
            callbacks <= 12,
            "the animation loop runs more than once: " + callbacks,
          );
        }
        await emulate("reduce");
        const reduced = await visit();
        assert.equal(
          reduced.nav.opacity,
          null,
          "reduced motion still creates the dot",
        );
        assert.ok(
          !reduced.nav.cursors.includes("none"),
          "reduced motion hides the system pointer: " + reduced.nav.cursors,
        );
        checked++;
      } catch (error) {
        failures.push(engineName + " adaptive pointer: " + error);
      }
      await cursorContext.close();
    }

    // Experience holds the resume: both PDF links sit in the hero, in view
    // without scrolling on a wide screen, and stay 44px targets on a phone.
    // About repeats them in its contact block.
    for (const [path, scope, inView] of [
      ["/experiences", ".editorial-hero", true],
      ["/fr/experiences", ".editorial-hero", true],
      ["/about", "#contact", false],
      ["/fr/about", "#contact", false],
    ]) {
      try {
        for (const [width, height] of [
          [1440, 900],
          [390, 844],
        ]) {
          await page.setViewportSize({ width, height });
          await page.goto(base + path, {
            waitUntil: "domcontentloaded",
            timeout: 10000,
          });
          const links = page.locator(scope + " .resume-link");
          assert.equal(await links.count(), 2, path + " resume links");
          for (const link of await links.all()) {
            assert.equal(await link.isVisible(), true, path + " link hidden");
            const box = await link.boundingBox();
            assert.ok(box && box.height >= 44, path + " link under 44px");
            assert.ok(
              box.x >= 0 && box.x + box.width <= width,
              path + " resume link overflows at " + width + "px",
            );
            if (inView && width === 1440) {
              assert.ok(
                box.y + box.height <= height,
                path + " resume link below the fold",
              );
            }
          }
        }
        checked++;
      } catch (error) {
        failures.push(engineName + " " + path + " resume links: " + error);
      }
    }

    // Former pages redirect to their new home (static meta refresh).
    for (const [from, to] of [
      ["/skills", "/about"],
      ["/fr/skills", "/fr/about"],
      ["/resume", "/experiences"],
      ["/fr/resume", "/fr/experiences"],
    ]) {
      try {
        await page.goto(base + from, { waitUntil: "commit", timeout: 10000 });
        await page.waitForURL(
          (url) => url.pathname.replace(/\.html$/, "") === to,
          { timeout: 7000 },
        );
        await page.locator("main h1").first().waitFor({ timeout: 7000 });
        checked++;
      } catch (error) {
        failures.push(engineName + " " + from + " redirect: " + error);
      }
    }

    await context.close();

    // Without JavaScript every card stays visible and the navigation works:
    // filters and the earlier-roles toggle are progressive enhancements.
    // Mobile (390px) checks that the main navigation needs no menu script.
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const staticContext = await browser.newContext({
        viewport: { width, height },
        javaScriptEnabled: false,
      });
      const staticPage = await staticContext.newPage();
      for (const [path, cardSelector, minimum] of [
        ["/", ".orbit-node:not([data-extra]) .orbit-tile", 13],
        ["/fr/", ".home-doors a", 3],
        ["/projects", ".showcase-card", 26],
        ["/fr/projects", ".showcase-card", 26],
        ["/experiences", ".career-card", 11],
        ["/fr/experiences", ".career-card", 11],
        ["/about", ".skills-domain-card", 6],
        ["/fr/about", ".about-fact", 4],
      ]) {
        try {
          // Wait for the load event so styles apply before checking visibility.
          // A revisited page may be revalidated with 304 Not Modified.
          const response = await staticPage.goto(base + path, {
            waitUntil: "load",
            timeout: 10000,
          });
          assert.ok(
            [200, 304].includes(response?.status() ?? 0),
            path + " should resolve",
          );
          const cards = staticPage.locator(cardSelector);
          const total = await cards.count();
          assert.ok(
            total >= minimum,
            path +
              " without JS: expected at least " +
              minimum +
              " " +
              cardSelector +
              ", found " +
              total,
          );
          assert.equal(
            await staticPage.locator(cardSelector + ":visible").count(),
            total,
            path + " without JS: every " + cardSelector + " must be visible",
          );
          if (path === "/") {
            // The chips and the hint need the script: hidden without it.
            assert.equal(
              await staticPage.locator(".orbit-chips, .orbit-hint").count(),
              2,
            );
            assert.equal(
              await staticPage
                .locator(".orbit-chips:visible, .orbit-hint:visible")
                .count(),
              0,
              path + " without JS: the chips and the hint stay hidden",
            );
          }
          const navLinks = staticPage.locator(".site-main-nav a[href]");
          assert.ok(
            (await navLinks.count()) >= 3,
            path + " without JS: main navigation links missing",
          );
          for (const link of await navLinks.all()) {
            assert.equal(
              await link.isVisible(),
              true,
              path + " nav link hidden",
            );
          }
          checked++;
        } catch (error) {
          failures.push(
            engineName +
              " " +
              path +
              " at " +
              width +
              "px without JavaScript: " +
              error,
          );
        }
      }
      await staticContext.close();
    }

    // Theme menu: one icon button in the header row opens a menu of auto,
    // light and dark radio items, by mouse or keyboard. Each choice survives
    // a reload, auto follows the emulated system scheme live, and the choice
    // reaches the other open tabs.
    const themeNames = {
      en: { label: "Theme: ", auto: "Auto", light: "Light", dark: "Dark" },
      fr: {
        label: "Thème : ",
        auto: "Auto",
        light: "Clair",
        dark: "Sombre",
      },
    };
    const themeState = (page) =>
      page.evaluate(() => {
        const root = document.documentElement;
        const menu = document.querySelector(
          ".site-header-tools [data-theme-menu]",
        );
        const button = menu?.querySelector("button[aria-haspopup]");
        const list = menu?.querySelector('[role="menu"]');
        const icon = [...(button?.querySelectorAll("[data-theme-icon]") ?? [])]
          .filter((node) => getComputedStyle(node).display !== "none")
          .map((node) => node.dataset.themeIcon);
        return {
          checked: [...(list?.querySelectorAll('[aria-checked="true"]') ?? [])]
            .map((item) => item.dataset.themeChoice)
            .join(),
          name: button?.getAttribute("aria-label"),
          icon: icon.join(),
          expanded: button?.getAttribute("aria-expanded"),
          open: Boolean(list && !list.hidden && list.offsetParent !== null),
          focused: document.activeElement?.dataset?.themeChoice ?? null,
          buttonFocused: document.activeElement === button,
          stored: localStorage.getItem("portfolio-theme"),
          scheme: getComputedStyle(root).colorScheme,
          dark: matchMedia("(prefers-color-scheme: dark)").matches,
          // Theme classes only: html.js (scripts ran) is not a theme choice.
          classes: [...root.classList]
            .filter((name) => name === "light" || name === "dark")
            .join(" "),
          scripted: root.classList.contains("js"),
          // Schemes of the theme-color metas the browser would apply.
          meta: [...document.querySelectorAll("meta[data-theme-color]")]
            .filter((meta) => matchMedia(meta.media || "all").matches)
            .map((meta) => meta.dataset.themeColor),
        };
      });

    for (const systemScheme of ["light", "dark"]) {
      const themeContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        colorScheme: systemScheme,
      });
      const themePage = await themeContext.newPage();
      const path = systemScheme === "light" ? "/" : "/fr/projects";
      const names = themeNames[path.startsWith("/fr") ? "fr" : "en"];
      try {
        await themePage.goto(base + path, { waitUntil: "load" });
        const menu = themePage.locator(".site-header-tools [data-theme-menu]");
        const button = menu.locator("button[aria-haspopup]");
        const item = (choice) =>
          menu.locator('[data-theme-choice="' + choice + '"]');
        await button.waitFor({ state: "visible", timeout: 5000 });
        const state = () => themeState(themePage);
        const expectScheme = (actual, scheme, label) => {
          assert.equal(actual.scheme, scheme, path + " " + label);
          const expected =
            scheme === "light dark" ? (actual.dark ? "dark" : "light") : scheme;
          assert.deepEqual(
            actual.meta,
            [expected],
            path + " " + label + ": active theme-color",
          );
        };
        const expectChoice = (actual, choice, label) => {
          assert.equal(actual.checked, choice, path + " " + label + " checked");
          // The button shows the scheme on screen: with Auto, the system's.
          const shown =
            choice === "auto" ? (actual.dark ? "dark" : "light") : choice;
          assert.equal(actual.icon, shown, path + " " + label + " icon");
          assert.equal(
            actual.name,
            names.label + names[choice],
            path + " " + label + " button name",
          );
        };

        // Same 44px target as the other header controls.
        const buttonBox = await button.boundingBox();
        assert.ok(
          buttonBox &&
            Math.round(buttonBox.height) >= 44 &&
            Math.round(buttonBox.width) >= 44,
          path +
            " theme button is " +
            buttonBox?.width +
            "x" +
            buttonBox?.height,
        );

        let current = await state();
        expectChoice(current, "auto", "default");
        assert.equal(current.expanded, "false");
        assert.equal(current.open, false, path + " menu starts closed");
        assert.equal(current.stored, null);
        assert.equal(current.classes, "", path + " auto adds no class");
        assert.ok(current.scripted, path + " html.js is set before paint");
        expectScheme(current, "light dark", "auto by default");

        // Mouse: open, check the anchoring, pick, reload.
        for (const choice of ["light", "dark", "auto"]) {
          await button.click();
          current = await state();
          assert.equal(current.expanded, "true", path + " click opens");
          assert.equal(current.open, true, path + " menu visible");
          const listBox = await menu.locator('[role="menu"]').boundingBox();
          const box = await button.boundingBox();
          assert.ok(
            listBox &&
              listBox.y >= box.y + box.height - 1 &&
              Math.abs(listBox.x + listBox.width - (box.x + box.width)) <= 1,
            path + " menu must hang right-aligned under the button",
          );
          for (const option of await menu
            .locator('[role="menuitemradio"]')
            .all()) {
            const optionBox = await option.boundingBox();
            assert.ok(
              optionBox && Math.round(optionBox.height) >= 44,
              path + " theme item is " + optionBox?.height + "px high",
            );
          }
          await item(choice).click();
          current = await state();
          assert.equal(current.open, false, path + " picking closes");
          assert.equal(current.expanded, "false");
          assert.equal(current.stored, choice, path + " stores " + choice);
          expectChoice(current, choice, choice + " picked");
          const scheme = choice === "auto" ? "light dark" : choice;
          expectScheme(current, scheme, choice + " applies");
          await themePage.reload({ waitUntil: "load" });
          await button.waitFor({ state: "visible", timeout: 5000 });
          current = await state();
          expectChoice(current, choice, choice + " after reload");
          expectScheme(current, scheme, choice + " survives a reload");
        }

        // A click outside closes the menu without choosing.
        await button.click();
        await themePage.mouse.click(20, 600);
        current = await state();
        assert.equal(current.open, false, path + " outside click closes");
        assert.equal(current.expanded, "false");
        assert.equal(current.checked, "auto");

        // Auto follows the system scheme live, without a reload.
        const background = () =>
          themePage.evaluate(
            () => getComputedStyle(document.body).backgroundColor,
          );
        await themePage.emulateMedia({ colorScheme: "light" });
        const lightBackground = await background();
        await themePage.emulateMedia({ colorScheme: "dark" });
        const darkBackground = await background();
        assert.notEqual(
          lightBackground,
          darkBackground,
          path + " auto must follow the system scheme",
        );
        current = await state();
        expectScheme(current, "light dark", "auto with a dark system");
        // An explicit choice ignores the system scheme.
        await button.click();
        await item("light").click();
        assert.equal(await background(), lightBackground, path + " light");
        await themePage.emulateMedia({ colorScheme: "light" });
        assert.equal(await background(), lightBackground);

        // Keyboard: Enter opens on the current item, arrows, Home and End
        // move the focus (wrapping), Space picks and returns to the button.
        await button.focus();
        await themePage.keyboard.press("Enter");
        current = await state();
        assert.equal(current.open, true, path + " Enter opens");
        assert.equal(current.focused, "light", path + " focus on current item");
        await themePage.keyboard.press("ArrowDown");
        assert.equal((await state()).focused, "dark", path + " ArrowDown");
        await themePage.keyboard.press("ArrowDown");
        assert.equal((await state()).focused, "auto", path + " Down wraps");
        await themePage.keyboard.press("ArrowUp");
        assert.equal((await state()).focused, "dark", path + " Up wraps");
        await themePage.keyboard.press("Home");
        assert.equal((await state()).focused, "auto", path + " Home");
        await themePage.keyboard.press("End");
        assert.equal((await state()).focused, "dark", path + " End");
        const focusRing = await themePage.evaluate(
          () => getComputedStyle(document.activeElement).outlineStyle,
        );
        assert.notEqual(focusRing, "none", path + " focused item ring");
        await themePage.keyboard.press("Space");
        current = await state();
        assert.equal(current.open, false, path + " Space picks and closes");
        assert.equal(current.buttonFocused, true, path + " focus back");
        expectChoice(current, "dark", "Space");
        assert.equal(current.stored, "dark");
        assert.equal(await background(), darkBackground, path + " dark");
        // Space on the button opens too; Enter on an item picks it.
        await themePage.keyboard.press("Space");
        assert.equal((await state()).focused, "dark", path + " Space opens");
        await themePage.keyboard.press("Home");
        await themePage.keyboard.press("Enter");
        current = await state();
        assert.equal(current.open, false, path + " Enter picks and closes");
        assert.equal(current.buttonFocused, true);
        expectChoice(current, "auto", "Enter");
        // Escape closes without choosing and returns the focus.
        await themePage.keyboard.press("ArrowDown");
        assert.equal((await state()).open, true, path + " ArrowDown opens");
        await themePage.keyboard.press("End");
        await themePage.keyboard.press("Escape");
        current = await state();
        assert.equal(current.open, false, path + " Escape closes");
        assert.equal(current.expanded, "false");
        assert.equal(current.buttonFocused, true, path + " Escape focus");
        assert.equal(current.checked, "auto", path + " Escape keeps choice");
        // Tab leaves the menu and closes it.
        await themePage.keyboard.press("Enter");
        await themePage.keyboard.press("Tab");
        current = await state();
        assert.equal(current.open, false, path + " Tab closes");
        assert.equal(current.expanded, "false");

        // Another tab of the same site picks up the choice.
        const otherPage = await themeContext.newPage();
        await otherPage.goto(base + path, { waitUntil: "load" });
        const otherMenu = otherPage.locator(
          ".site-header-tools [data-theme-menu]",
        );
        await otherMenu.locator("button[aria-haspopup]").click();
        await otherMenu.locator('[data-theme-choice="dark"]').click();
        await themePage.waitForFunction(() =>
          document.documentElement.classList.contains("dark"),
        );
        expectChoice(await state(), "dark", "other tab");
        await otherPage.close();
        checked++;
      } catch (error) {
        failures.push(
          engineName + " " + path + " theme (" + systemScheme + "): " + error,
        );
      }
      await themeContext.close();
    }

    // Mobile header: one row with a menu button that opens and closes with
    // the keyboard, returns focus on Escape and exposes 44px nav targets.
    // The theme button stays in that row; its menu fits the viewport.
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileContext.newPage();
    for (const path of ["/", "/fr/projects", "/projects/xila"]) {
      try {
        await mobilePage.goto(base + path, {
          waitUntil: "load",
          timeout: 10000,
        });
        const menuButton = mobilePage.locator(".site-menu-button");
        await menuButton.waitFor({ state: "visible", timeout: 5000 });
        const controls = await menuButton.getAttribute("aria-controls");
        assert.ok(controls, path + " menu button needs aria-controls");
        const nav = mobilePage.locator("#" + controls);
        const navLinks = nav.locator("a[href]");
        assert.equal(await menuButton.getAttribute("aria-expanded"), "false");
        assert.equal(
          await navLinks.first().isVisible(),
          false,
          path + " nav links must be hidden while the menu is closed",
        );
        const themeMenu = mobilePage.locator(
          ".site-header-tools [data-theme-menu]",
        );
        const themeButton = themeMenu.locator("button[aria-haspopup]");
        const header = await mobilePage.locator(".site-header").boundingBox();
        const button = await menuButton.boundingBox();
        const themeBox = await themeButton.boundingBox();
        assert.ok(
          header && button && button.y + button.height <= header.y + 80,
          path + " brand, locale, theme and menu must share one row",
        );
        assert.ok(
          themeBox &&
            (await themeButton.isVisible()) &&
            Math.abs(themeBox.y - button.y) <= 1 &&
            Math.round(themeBox.width) >= 44 &&
            Math.round(themeBox.height) >= 44,
          path + " the theme button must sit in the header row at 390px",
        );

        await menuButton.focus();
        await mobilePage.keyboard.press("Enter");
        assert.equal(await menuButton.getAttribute("aria-expanded"), "true");
        assert.ok((await navLinks.count()) >= 3, path + " nav links missing");
        for (const link of await navLinks.all()) {
          assert.equal(await link.isVisible(), true, path + " nav link hidden");
          const box = await link.boundingBox();
          assert.ok(
            box && Math.round(box.height) >= 44,
            path + " nav link target is " + box?.height + "px high",
          );
        }
        assert.equal(
          await nav.locator("[data-theme-menu]").count(),
          0,
          path + " the menu panel must not repeat the theme menu",
        );
        // Tab from the open button lands on the first link it revealed,
        // and the menu stays open (WCAG 2.4.3).
        await mobilePage.keyboard.press("Tab");
        assert.equal(
          await navLinks
            .first()
            .evaluate((node) => node === document.activeElement),
          true,
          path + " Tab from the open menu button must reach the first link",
        );
        assert.equal(await menuButton.getAttribute("aria-expanded"), "true");
        await mobilePage.keyboard.press("Escape");
        assert.equal(await menuButton.getAttribute("aria-expanded"), "false");
        assert.equal(
          await menuButton.evaluate((node) => node === document.activeElement),
          true,
          path + " Escape must return focus to the menu button",
        );
        assert.equal(await navLinks.first().isVisible(), false);
        await mobilePage.keyboard.press("Space");
        assert.equal(await menuButton.getAttribute("aria-expanded"), "true");
        await mobilePage.keyboard.press("Space");
        assert.equal(await menuButton.getAttribute("aria-expanded"), "false");

        // Opening the theme menu closes the navigation panel; its items
        // stay inside the 390px viewport.
        await menuButton.click();
        await themeButton.click();
        assert.equal(
          await menuButton.getAttribute("aria-expanded"),
          "false",
          path + " the theme menu must close the navigation panel",
        );
        const list = themeMenu.locator('[role="menu"]');
        await list.waitFor({ state: "visible", timeout: 5000 });
        const listBox = await list.boundingBox();
        assert.ok(
          listBox && listBox.x >= 0 && listBox.x + listBox.width <= 390,
          path + " the theme menu must fit the 390px viewport",
        );
        assert.equal(
          await mobilePage.evaluate(
            () =>
              document.documentElement.scrollWidth <=
              document.documentElement.clientWidth,
          ),
          true,
          path + " the open theme menu overflows horizontally at 390px",
        );
        await themeMenu.locator('[data-theme-choice="dark"]').click();
        assert.equal(
          await mobilePage.evaluate(() =>
            document.documentElement.classList.contains("dark"),
          ),
          true,
          path + " dark from the 390px theme menu",
        );
        await mobilePage.evaluate(() =>
          localStorage.removeItem("portfolio-theme"),
        );
        checked++;
      } catch (error) {
        failures.push(
          engineName + " " + path + " at 390px mobile header: " + error,
        );
      }
    }
    await mobileContext.close();

    // Either side of the header breakpoint, in both locales: one row that
    // fits, with the menu button only when narrow.
    for (const path of ["/projects", "/fr/projects"]) {
      for (const width of [headerBreakpoint + 1, headerBreakpoint]) {
        const edgeContext = await browser.newContext({
          viewport: { width, height: 700 },
        });
        const edgePage = await edgeContext.newPage();
        try {
          await edgePage.goto(base + path, { waitUntil: "load" });
          await edgePage
            .locator("[data-theme-menu][data-ready]")
            .waitFor({ state: "attached", timeout: 5000 });
          const layout = await edgePage.evaluate(() => {
            const header = document.querySelector(".site-header");
            const inner = header.querySelector(".site-header-inner");
            return {
              overflow:
                document.documentElement.scrollWidth >
                  document.documentElement.clientWidth ||
                inner.scrollWidth > inner.clientWidth,
              height: header.getBoundingClientRect().height,
              menu:
                getComputedStyle(header.querySelector(".site-menu-button"))
                  .display !== "none",
            };
          });
          assert.equal(layout.overflow, false, width + "px header overflows");
          assert.ok(layout.height <= 80, width + "px header wraps");
          assert.equal(
            layout.menu,
            width <= headerBreakpoint,
            width + "px menu button",
          );
          checked++;
        } catch (error) {
          failures.push(
            engineName + " " + path + " header at " + width + "px: " + error,
          );
        }
        await edgeContext.close();
      }
    }
  } finally {
    await browser.close();
  }
}

console.log(
  "Validated " + checked + " browser scenarios in Chromium and Firefox.",
);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
