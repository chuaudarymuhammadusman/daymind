/// <reference types="node" />
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dateKey, fresh, task } from "../src/domain";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).first();
const press = (page: Page) => (name: string) => button(page, name).click();

test("quick settings persist, including scene independent of device theme", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 11, 24, 9, 15) });
  await page.goto("/");
  const tap = press(page);
  await expect(page.getByTestId("scene-day")).toBeVisible();
  await tap("Quick settings");
  await tap("Light");
  await tap("Night");
  await tap("Still");
  await tap("简体中文");
  await page.keyboard.press("Escape");
  await expect(button(page, "快捷设置")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("scene-night")).toBeVisible();
  await expect(page.getByTestId("dock").getByTestId("solid")).toBeVisible();
  await tap("快捷设置");
  await tap("English");
  await tap("Auto");
  await tap("Close");
  await expect(page.getByTestId("scene-day")).toBeVisible();
  await page.clock.fastForward(9 * 60 * 60 * 1000);
  await expect(page.getByTestId("scene-night")).toBeVisible();
  await expect(page.getByText("Good evening")).toBeVisible();
  await expect(page.getByText("DayMind").first()).toHaveCSS(
    "color",
    "rgb(23, 35, 57)",
  );
});

test("dock follows rapid switches, restores Home scroll and clears the last action", async ({
  page,
}) => {
  await page.goto("/");
  const dock = page.getByTestId("dock"),
    scroll = page.getByTestId("page-scroll");
  await expect(dock).toBeVisible();
  const top = () => scroll.evaluate((el) => el.scrollTop);
  await scroll.evaluate((el) => (el.scrollTop = 180));
  await expect.poll(top).toBe(180);
  const tap = press(page);
  for (const tab of ["Tasks", "Calendar", "Assistant", "Home"]) await tap(tab);
  await expect.poll(top).toBe(180);
  const alignment = async () => {
    const a = await page.getByTestId("selection").boundingBox();
    const b = await button(page, "Home").boundingBox();
    return Math.abs(a!.x + a!.width / 2 - b!.x - b!.width / 2);
  };
  await expect.poll(alignment).toBeLessThan(1);
  await scroll.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const rect = await button(page, "Add note").boundingBox();
  expect(rect!.y + rect!.height).toBeLessThan((await dock.boundingBox())!.y);
  await tap("Home");
  await expect.poll(top).toBe(0);
});

test("narrow touch targets, workspace filter, responsive sidebar and reduced transparency", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const session = await context.newCDPSession(page);
  await session.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  await page.goto("/");
  const dock = page.getByTestId("dock");
  await expect(dock.getByTestId("solid")).toBeVisible();
  await expect(dock.getByRole("button")).toHaveCount(5);
  for (const item of await dock.getByRole("button").all()) {
    const box = await item.boundingBox();
    expect(Math.min(box!.height, box!.width)).toBeGreaterThanOrEqual(44);
  }
  const tap = press(page);
  await tap("Study");
  await expect(page.getByText("1 task left")).toBeVisible();
  await tap("Clear");
  await expect(page.getByText("4 tasks left")).toBeVisible();
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(dock).toHaveCount(0);
  await tap("Preferences");
  await tap("Light");
  await tap("Close");
  await tap("Calendar");
  await expect(button(page, "Month")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(dock).toBeVisible();
  await expect(button(page, "Month")).toBeVisible();
});

test("same Starfish artwork, dock dimensions and task state across tabs", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 11, 24, 9, 15) });
  await page.goto("/");
  const tap = press(page);
  const dock = page.getByTestId("dock");
  await expect(dock).toBeVisible();
  const logo = page.getByTestId("starfish");
  const asset = await logo.first().locator("img").getAttribute("src");
  expect(asset).toBeTruthy();
  const shape = await dock.boundingBox();
  expect(shape).toEqual({ x: 16, y: 760, width: 358, height: 76 });
  for (const tab of ["Home", "Tasks", "Assistant", "Calendar", "Profile"]) {
    await tap(tab);
    await expect(button(page, tab)).toHaveAttribute("aria-pressed", "true");
    await expect(logo).toHaveCount(
      ["Profile", "Assistant", "Home"].includes(tab) ? 3 : 2,
    );
    for (const mark of await logo.all())
      await expect(mark.locator("img")).toHaveAttribute("src", asset!);
    expect(await dock.boundingBox()).toEqual(shape);
  }
  await tap("Tasks");
  await tap("Priority");
  await tap("Complete Study neural networks");
  await tap("Done");
  await expect(button(page, "Reopen Study neural networks")).toBeVisible();
  await tap("Calendar");
  await expect(button(page, "Reopen Study neural networks")).toBeVisible();
  await tap("Reopen Study neural networks");
  await tap("Home");
  await expect(button(page, "Complete Study neural networks")).toBeVisible();
});

test("native wheel scrolling stays responsive at both edges in motion and still mode", async ({
  page,
}) => {
  for (const preference of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion: preference });
    await page.goto("/");
    const scroll = page.getByTestId("page-scroll");
    await expect(scroll).toBeVisible();
    const top = () => scroll.evaluate((el) => el.scrollTop);
    const remaining = () =>
      scroll.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
    await expect.poll(remaining).toBeGreaterThan(100);
    const box = (await scroll.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    // Wheel past the top, then immediately move into the content.
    await page.mouse.wheel(0, -180);
    await page.mouse.wheel(0, 180);
    await expect.poll(top).toBeGreaterThan(20);
    await page.mouse.wheel(0, 3000);
    await expect.poll(remaining).toBeLessThan(1);
    const last = await button(page, "Add note").boundingBox();
    const dock = await page.getByTestId("dock").boundingBox();
    expect(last!.y + last!.height).toBeLessThan(dock!.y);
    // Reverse at the lower edge; the scrollbar must not remain locked.
    await page.mouse.wheel(0, 180);
    await page.mouse.wheel(0, -180);
    await expect.poll(remaining).toBeGreaterThan(20);
    await page.mouse.wheel(0, -3000);
    await expect.poll(top).toBeLessThan(1);
  }
});

test("Starfish turns only on tap and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const tap = press(page);
  await tap("Assistant");
  const hero = page.getByTestId("starfish-hero");
  const yaw = () =>
    hero
      .getByTestId("star-yaw")
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m11);
  await expect(hero).toBeVisible();
  const glance = () =>
    hero
      .getByTestId("left-eye")
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  await expect.poll(glance).not.toBe(0);
  expect(await yaw()).toBeCloseTo(1);
  await tap("Turn Starfish");
  await expect.poll(yaw, { intervals: [40] }).toBeLessThan(0);
  await expect.poll(yaw).toBeCloseTo(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(button(page, "Turn Starfish")).toHaveCount(0);
});

test("native touch scrolling remains usable after outward drags at both edges", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const session = await context.newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 1,
  });
  const scroll = page.getByTestId("page-scroll");
  await expect(scroll).toBeVisible();
  const top = () => scroll.evaluate((el) => el.scrollTop);
  const remaining = () =>
    scroll.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
  const viewportTranslation = () =>
    scroll.evaluate(
      (el) => new DOMMatrix(getComputedStyle(el.parentElement!).transform).m42,
    );
  await expect.poll(remaining).toBeGreaterThan(100);
  const box = (await scroll.boundingBox())!;
  const x = Math.round(box.x + box.width / 2),
    y = Math.round(box.y + box.height / 2);
  async function swipe(dy: number, cancel = false) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: Math.round(y + (dy * i) / steps) }],
      });
      // Pace the input across compositor frames like a human drag, rather
      // than coalescing all points into a single synthetic click.
      await page.waitForTimeout(25);
    }
    const translation = await viewportTranslation();
    await session.send("Input.dispatchTouchEvent", {
      type: cancel ? "touchCancel" : "touchEnd",
      touchPoints: [],
    });
    return translation;
  }
  expect(await swipe(130)).toBe(0);
  await expect.poll(top).toBeLessThan(1);
  await swipe(-220);
  await expect.poll(top).toBeGreaterThan(20);
  await scroll.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await expect.poll(remaining).toBeLessThan(1);
  expect(await swipe(-130, true)).toBe(0);
  await expect.poll(remaining).toBeLessThan(1);
  await swipe(220);
  await expect.poll(remaining).toBeGreaterThan(20);
});

test("online launch bypasses stale cached HTML", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        }),
      );
    const name = (await caches.keys()).find((key) =>
      key.startsWith("daymind-"),
    )!;
    const cache = await caches.open(name);
    for (const path of ["/", "/index.html"])
      await cache.put(
        path,
        new Response("Outdated", { headers: { "content-type": "text/html" } }),
      );
  });
  await page.reload();
  await expect(button(page, "Plan my day")).toBeVisible();
});

test("README Launch escapes the original offline homepage and keeps tasks", async ({
  page,
  context,
  baseURL,
}) => {
  // An isolated origin lets us install a legacy worker without shipping it.
  const legacy = `
    self.addEventListener("install", e => e.waitUntil((async () => {
      const cache = await caches.open("daymind-legacy");
      for (const path of ["/", "/index.html"])
        await cache.put(path, new Response("Old planner", {headers: {"Content-Type":"text/html"}}));
    })()));
    self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
    self.addEventListener("fetch", e => e.respondWith((async () => {
      const cache = await caches.open("daymind-legacy");
      return await cache.match(e.request, {ignoreSearch:true}) || fetch(e.request);
    })()));`;
  const server = createServer(async (req, res) => {
    if (req.url === "/start") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end("First visit");
    }
    if (req.url === "/legacy.js") {
      res.writeHead(200, { "Content-Type": "text/javascript" });
      return res.end(legacy);
    }
    try {
      const response = await fetch(baseURL + req.url!);
      res.writeHead(response.status, {
        "Content-Type":
          response.headers.get("content-type") || "application/octet-stream",
      });
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(502).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const root = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  try {
    const readme = readFileSync("README.md", "utf8");
    const link = readme.match(/\[Launch DayMind [^\]]*\]\(([^)]+)\)/)![1];
    const launch = root + new URL(link).pathname;
    await page.goto(root + "/start");
    await page.evaluate(async () => {
      await navigator.serviceWorker.register("/legacy.js");
      await navigator.serviceWorker.ready;
    });
    await page.goto(root + "/?new=1");
    await expect(page.getByText("Old planner")).toBeVisible();
    const planner = fresh(false);
    planner.tasks.push({ ...task("Keep my report", dateKey()), start: 600 });
    await page.evaluate(
      (data) => localStorage.setItem("daymind.v1", JSON.stringify(data)),
      planner,
    );
    await page.goto(launch);
    await expect(page.getByTestId("starfish").first()).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => navigator.serviceWorker.controller?.scriptURL),
      )
      .toBe(root + "/sw.js");
    await context.setOffline(true);
    await page.goto(launch);
    await expect(page.getByTestId("starfish").first()).toBeVisible();
    await expect(button(page, "Complete Keep my report")).toBeVisible();
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
