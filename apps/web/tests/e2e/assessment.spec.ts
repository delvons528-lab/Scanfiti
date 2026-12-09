import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function choose(page: Page, label: string, role: "radio" | "checkbox" = "radio", keyboardOnly = false) {
  const option = page.getByRole(role, { name: label, exact: true });
  if (keyboardOnly) {
    await option.focus();
    await option.press("Space");
  } else if (role === "radio") {
    await option.locator("xpath=..").click();
  } else {
    await option.check();
  }
}

async function chooseAndWaitForNextQuestion(page: Page, label: string, keyboardOnly = false) {
  const heading = page.getByRole("heading", { level: 1 });
  const currentTitle = await heading.textContent();
  await choose(page, label, "radio", keyboardOnly);
  await expect(heading).not.toHaveText(currentTitle ?? "");
}

async function pressButton(page: Page, label: string, keyboardOnly = false) {
  const button = page.getByRole("button", { name: label, exact: true });
  if (keyboardOnly) {
    await button.focus();
    await button.press("Enter");
  } else {
    await button.click();
  }
}

async function continueStep(page: Page, keyboardOnly = false, label = "Continue") {
  await pressButton(page, label, keyboardOnly);
}

async function clearWarningCheck(page: Page, keyboardOnly = false) {
  await pressButton(page, "None of these", keyboardOnly);
  await choose(page, "No", "radio", keyboardOnly);
  await continueStep(page, keyboardOnly);
}

async function giveConsent(page: Page, keyboardOnly = false) {
  await choose(page, "I agree to continue and have my answers processed for this assessment.", "checkbox", keyboardOnly);
  await continueStep(page, keyboardOnly);
}

async function selectProfile(
  page: Page,
  subject: "Me" | "My child" | "Someone else",
  age: number,
  sex = "Male",
  pregnancyAnswer = "No",
  keyboardOnly = false,
) {
  await choose(page, subject, "radio", keyboardOnly);
  await expect(page.getByRole("heading", { name: "How old are they?", exact: true })).toBeVisible();

  const ageField = page.getByLabel("Age in years");
  await ageField.focus();
  if (keyboardOnly) await page.keyboard.type(String(age));
  else await ageField.fill(String(age));
  await continueStep(page, keyboardOnly);

  if (age < 16) {
    await choose(page, "I am the parent or guardian and confirm I can provide this person’s answers.", "checkbox", keyboardOnly);
    await continueStep(page, keyboardOnly);
  }

  await chooseAndWaitForNextQuestion(page, sex, keyboardOnly);
  if (sex === "Female" && age >= 10 && age <= 55) {
    await expect(page.getByRole("heading", { name: "Could they be pregnant?", exact: true })).toBeVisible();
    await chooseAndWaitForNextQuestion(page, pregnancyAnswer, keyboardOnly);
    await expect(page.getByRole("heading", { name: "Are they breastfeeding?", exact: true })).toBeVisible();
    await chooseAndWaitForNextQuestion(page, "No", keyboardOnly);
  }
}

async function chooseArea(page: Page, area: string, subregion: string, keyboardOnly = false) {
  const areaButton = page.getByRole("button", { name: area, exact: true });
  if (keyboardOnly) {
    await areaButton.focus();
    await areaButton.press("Enter");
  } else {
    await areaButton.click();
  }

  if (subregion) {
    const select = page.getByLabel("Choose a closer area");
    if (keyboardOnly) {
      await select.focus();
      await select.press("Home");
    } else {
      await select.selectOption({ label: subregion });
    }
  }
  if (area === "Hip, leg, ankle or foot") await choose(page, "Left", "radio", keyboardOnly);
  await continueStep(page, keyboardOnly);
}

async function finishRegionQuestions(page: Page, area: string, keyboardOnly = false) {
  const followUps: Record<string, { question: string; answer: string }[]> = {
    "Hip, leg, ankle or foot": [
      { question: "Can you put weight on the affected leg?", answer: "Yes" },
      { question: "Is there a visible change in shape or deformity?", answer: "No" },
    ],
    Head: [
      { question: "Have you had a new change in vision?", answer: "No" },
      { question: "Have you had a seizure now or recently?", answer: "No" },
    ],
    "Back or spine": [
      { question: "Do you have new weakness in either leg?", answer: "No" },
      { question: "Do you have numbness or tingling in either leg?", answer: "No" },
      { question: "Have you lost control of your bladder or bowel, or had a new change in control?", answer: "No" },
    ],
    "Shoulder, arm, wrist or hand": [
      { question: "Is there a visible change in shape or deformity?", answer: "No" },
    ],
  };

  for (const followUp of followUps[area] ?? []) {
    await expect(page.getByRole("heading", { name: followUp.question, exact: true })).toBeVisible();
    await chooseAndWaitForNextQuestion(page, followUp.answer, keyboardOnly);
  }
  if (followUps[area]?.length) {
    await expect(page.getByRole("heading", { name: "Do any of these apply?", exact: true })).toBeVisible();
  }
}

async function finishSafetyAndImaging(page: Page, keyboardOnly = false, previousImaging = "No", previousType?: string, safetySelection?: string) {
  await pressButton(page, safetySelection ?? "None of these", keyboardOnly);
  await continueStep(page, keyboardOnly);
  await choose(page, previousImaging, "radio", keyboardOnly);
  if (previousImaging === "Yes" && previousType) await choose(page, previousType, "radio", keyboardOnly);
  await expect(page.getByRole("heading", { name: "Anything else you want the clinician to know?", exact: true })).toBeVisible();
}

async function completeAssessment(
  page: Page,
  options: {
    subject?: "Me" | "My child" | "Someone else";
    age?: number;
    sex?: string;
    pregnancy?: string;
    area?: string;
    subregion?: string;
    onset?: string;
    safetySelection?: string;
    keyboardOnly?: boolean;
    urgentAtStart?: boolean;
  } = {},
) {
  const keyboardOnly = options.keyboardOnly ?? false;
  if (options.urgentAtStart) {
    await pressButton(page, "Major injury", keyboardOnly);
    await choose(page, "No", "radio", keyboardOnly);
    await continueStep(page, keyboardOnly);
    await expect(page.getByRole("status")).toContainText("Some of your answers need urgent attention.");
  } else {
    await clearWarningCheck(page, keyboardOnly);
  }

  await giveConsent(page, keyboardOnly);
  await selectProfile(page, options.subject ?? "Me", options.age ?? 28, options.sex ?? "Male", options.pregnancy ?? "No", keyboardOnly);
  const area = options.area ?? "Abdomen";
  await chooseArea(page, area, options.subregion ?? "General abdomen", keyboardOnly);

  await choose(page, options.onset ?? "Gradual", "radio", keyboardOnly);
  await choose(page, "Under 3 days", "radio", keyboardOnly);
  const severity = page.getByRole("radio", { name: "5", exact: true });
  if (keyboardOnly) {
    await page.getByRole("radio", { name: "4", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(severity).toBeChecked();
  } else {
    await severity.locator("xpath=..").click();
  }

  await finishRegionQuestions(page, area, keyboardOnly);
  await finishSafetyAndImaging(page, keyboardOnly, "No", undefined, options.safetySelection);
  await continueStep(page, keyboardOnly, "Get guidance");
}

test.describe("patient assessment", () => {
  test("the landing navigation opens the framed assessment on desktop and mobile", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const desktopLink = page.getByRole("link", { name: "Start assessment", exact: true });
    await expect(desktopLink).toBeVisible();
    await expect(desktopLink).toHaveAttribute("href", "/assess");
    await desktopLink.click();
    await page.waitForURL("**/assess", { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Is any of this happening right now?", exact: true })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("link", { name: "← Back to home" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText("Scanfiti provides general educational guidance on imaging options");

    await page.goto("/");
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const mobileLink = page.getByRole("link", { name: "Start assessment", exact: true });
    await expect(mobileLink).toBeVisible();
    await mobileLink.click();
    await expect(page.getByRole("heading", { name: "Is any of this happening right now?", exact: true })).toBeVisible({ timeout: 30_000 });
  });

  test("completes the shorter flow and shows the normal clinician guidance result", async ({ page }) => {
    await page.goto("/assess");
    await completeAssessment(page);
    await expect(page.getByRole("heading", { name: "Abdominal ultrasound", exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Other options", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Book a consultation", exact: true })).toBeVisible();
    await expect(page.getByText("Find a partner center", { exact: false })).toContainText("Available soon");
    await expect(page.getByRole("button", { name: "Download summary", exact: true })).toBeVisible();
  });

  test("keeps the route and urgent banner after a current warning sign, then shows an emergency result", async ({ page }) => {
    await page.goto("/assess");
    const route = page.url();
    await completeAssessment(page, { urgentAtStart: true });
    await expect(page).toHaveURL(route);
    await expect(page.getByRole("heading", { name: "Please get emergency help now.", exact: true })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("No scan options are shown for these answers.", { exact: false }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Call 999", exact: true })).toHaveAttribute("href", "tel:999");
    await expect(page.getByRole("heading", { name: "Imaging the emergency team may use for these symptoms", exact: true })).toBeVisible();
    await expect(page.getByText("For information only", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Book a consultation" })).toHaveCount(0);
    const callPrecedesInfo = await page.locator('a[href="tel:999"]').evaluate((call) => {
      const infoHeading = [...document.querySelectorAll("h2")].find((heading) => heading.textContent?.includes("Imaging the emergency team may use for these symptoms"));
      const info = infoHeading?.closest("section");
      return Boolean(info && (call.compareDocumentPosition(info) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    expect(callPrecedesInfo).toBe(true);
  });

  test("shows pregnancy review for lower-right abdominal symptoms", async ({ page }) => {
    await page.goto("/assess");
    await completeAssessment(page, { sex: "Female", pregnancy: "Yes", area: "Abdomen", subregion: "Lower right abdomen" });
    await expect(page.locator('[data-status="CLINICIAN_REVIEW"]').first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Abdominal ultrasound (lower right area)", exact: true }).first()).toBeVisible();
    const whyNot = page.locator("details").filter({ hasText: "Why not these?" });
    await whyNot.locator("summary").click();
    await expect(whyNot).toContainText("CT is held from these options while pregnancy status needs clinician review.");
  });

  test("keeps a child on the pediatric review path and lists limb options", async ({ page }) => {
    await page.goto("/assess");
    await completeAssessment(page, { subject: "My child", age: 8, area: "Hip, leg, ankle or foot", subregion: "Knee" });
    await expect(page.locator('[data-status="CLINICIAN_REVIEW"]').first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Pediatric clinician review")).toBeVisible();
    await expect(page.getByRole("heading", { name: "X-ray of the left knee (usually 2 views)", exact: true }).first()).toBeVisible();
    await expect(page.getByText("Ultrasound of the left knee", { exact: true })).toBeVisible();
  });

  test("shows the selected examination label for a knee injury", async ({ page }) => {
    await page.goto("/assess");
    await completeAssessment(page, { area: "Hip, leg, ankle or foot", subregion: "Knee", onset: "After an injury" });
    await expect(page.getByRole("heading", { name: "X-ray of the left knee (usually 2 views)", exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Uses ionizing radiation", { exact: true })).toBeVisible();
  });

  test("shows a named examination for sciatica with a pacemaker", async ({ page }) => {
    await page.goto("/assess");
    await completeAssessment(page, { area: "Back or spine", subregion: "Along the spine", safetySelection: "Pacemaker or heart device" });
    await expect(page.getByRole("heading", { name: "X-ray of the spine", exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("MRI is held from the options until the MRI team checks the reported device or metal details.", { exact: true })).toBeVisible();
  });

  test("completes the flow using only the keyboard", async ({ page }) => {
    await page.goto("/assess");
    await completeAssessment(page, { keyboardOnly: true, area: "Head", subregion: "", sex: "Male" });
    await expect(page.getByRole("heading", { name: "CT scan of the head", exact: true }).first()).toBeVisible({ timeout: 30_000 });
  });

  for (const viewport of [{ width: 375, height: 812 }, { width: 1280, height: 900 }]) {
    test(`has no serious axe violations at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/assess");
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
    });
  }
});
