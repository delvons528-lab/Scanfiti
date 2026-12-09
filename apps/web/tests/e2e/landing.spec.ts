import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { FOOTER_DISCLAIMER, WAITLIST_CONSENT } from "../../src/lib/copy";

test("landing page supports the main waitlist journey and has no serious axe issues at mobile and desktop widths", async ({ page }) => {
  test.setTimeout(90_000);
  const hydrationErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /hydration|hydrated/i.test(message.text())) hydrationErrors.push(message.text());
  });
  page.on("pageerror", (error) => {
    if (/hydration|hydrated/i.test(error.message)) hydrationErrors.push(error.message);
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  await expect(page.getByLabel("Emergency information")).toContainText("call 999 / 112");
  await expect(page.getByRole("link", { name: "Contact Scanfiti: +254 796 856 089" })).toHaveAttribute("href", "tel:+254796856089");
  await expect(page.getByText(FOOTER_DISCLAIMER)).toBeVisible();
  expect(hydrationErrors).toEqual([]);
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/#how-it-works$/);

  await page.getByLabel("Your name").fill("Amina Mwangi");
  await page.getByLabel("Email address").fill("amina@example.com");
  await page.getByLabel(WAITLIST_CONSENT).check();
  const waitlistResponse = page.waitForResponse((response) => response.url().endsWith("/api/waitlist"), { timeout: 30_000 });
  await page.getByRole("button", { name: "Join the waitlist" }).last().click();
  const response = await waitlistResponse;
  expect(response.status()).toBe(200);
  await expect(page.getByRole("region", { name: "Get Scanfiti updates." }).getByRole("status")).toContainText("Thanks — you’re on the list.");

  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const results = await new AxeBuilder({ page }).analyze();
    const seriousViolations = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    const summary = seriousViolations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`).join("\n");
    expect(seriousViolations.length, `Axe violations at ${width}px\n${summary}`).toBe(0);
  }
});

test("scan cards expand on mobile and expose the assessment link without serious axe issues", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const toggle = page.getByRole("button", { name: /MRI/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  const panel = page.getByRole("region", { name: "MRI details" });
  const assessmentLink = panel.getByRole("link", { name: "Start assessment" });
  await expect(assessmentLink).toBeVisible();
  await expect(assessmentLink).toHaveAttribute("href", "/assess");

  const results = await new AxeBuilder({ page }).include("#scans").analyze();
  const seriousViolations = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
  const summary = seriousViolations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`).join("\n");
  expect(seriousViolations.length, `Axe violations in expanded scan cards\n${summary}`).toBe(0);
});

test("landing cards reveal on scroll without changing their layout size", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const group = page.locator(".steps-grid");
  await expect(group).toHaveAttribute("data-revealed", "false");
  const heightBefore = await group.evaluate((element) => element.getBoundingClientRect().height);
  await group.scrollIntoViewIfNeeded();
  await expect(group).toHaveAttribute("data-revealed", "true");
  await expect(group.locator(".step-card").first()).toBeVisible();
  await page.waitForTimeout(500);
  const heightAfter = await group.evaluate((element) => element.getBoundingClientRect().height);
  expect(heightAfter).toBe(heightBefore);

  const card = page.locator(".problem-card").first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  const transform = await card.evaluate((element) => getComputedStyle(element).transform);
  expect(transform).not.toBe("none");
});

test("reduced motion disables landing entrance and hover movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const group = page.locator(".steps-grid");
  const reveal = group.locator(".reveal-item").first();
  await expect(reveal).toBeVisible();
  await expect.poll(() => reveal.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
  await expect.poll(() => reveal.evaluate((element) => getComputedStyle(element).transform)).toBe("none");
  const card = page.locator(".problem-card").first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await expect.poll(() => card.evaluate((element) => getComputedStyle(element).transform)).toBe("none");
  await expect(card).toBeVisible();
});
