import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function pressChoice(page: Page, label: string, role: "radio" | "checkbox" = "radio") {
  const choice = page.getByRole(role, { name: label, exact: true });
  await choice.focus();
  await choice.press("Space");
}

async function pressContinue(page: Page, name = "Continue") {
  const button = page.getByRole("button", { name, exact: true });
  await button.focus();
  await button.press("Enter");
}

async function clearEmergencyCheck(page: Page, keyboardOnly = false) {
  const answers = page.locator('input[name^="emergency-"][value="NO"]');
  for (let index = 0; index < await answers.count(); index += 1) {
    if (keyboardOnly) {
      const name = await answers.nth(index).getAttribute("name");
      const yes = page.locator(`input[name="${name}"][value="YES"]`);
      await yes.focus();
      await yes.press("ArrowRight");
      await expect(answers.nth(index)).toBeChecked();
    } else {
      await answers.nth(index).check();
    }
  }
  await pressContinue(page);
}

async function giveConsent(page: Page) {
  await pressChoice(page, "I agree and want to continue", "checkbox");
  await pressContinue(page);
}

async function selectProfile(page: Page, subject: "Me" | "My child", age: number, sex = "Female", pregnancyAnswer = "No", keyboardOnly = false) {
  await pressChoice(page, subject);
  await pressContinue(page);
  const ageField = page.getByLabel("Age in years");
  await ageField.focus();
  if (keyboardOnly) await page.keyboard.type(String(age));
  else await ageField.fill(String(age));
  await pressContinue(page);
  if (age < 16) {
    await pressChoice(page, "I am the parent or guardian and confirm I can provide this person’s answers.", "checkbox");
    await pressContinue(page);
  }
  await pressChoice(page, sex);
  await pressContinue(page);
  if (sex === "Female" && age >= 10 && age <= 55) {
    await pressChoice(page, pregnancyAnswer);
    await pressContinue(page);
  }
}

async function selectSymptomsAndFinish(page: Page, area: "Abdomen" | "Hip, leg, ankle or foot", subregion: string) {
  const regionButton = page.getByRole("button", { name: area, exact: true });
  await regionButton.focus();
  await regionButton.press("Enter");
  await pressContinue(page);
  await pressChoice(page, subregion);
  await pressContinue(page);
  await pressChoice(page, "Gradual");
  await pressContinue(page);
  await pressChoice(page, "1–3 days");
  await pressContinue(page);
  await pressChoice(page, "5");
  await pressContinue(page);
  await pressChoice(page, "Aching", "checkbox");
  await pressContinue(page);
  await pressChoice(page, "Rest", "checkbox");
  await pressContinue(page);
  await pressChoice(page, "Movement", "checkbox");
  await pressContinue(page);

  const heading = page.getByRole("heading", { level: 1 });
  while (await heading.textContent() === "A few questions about this area") {
    const question = await page.locator("#assessment-step-title + p").textContent();
    if (question?.includes("Can you put weight on the affected leg?")) await pressChoice(page, "Yes");
    else await pressChoice(page, "No");
    await pressContinue(page);
  }

  await pressChoice(page, "No");
  await pressContinue(page);
  await pressContinue(page);
  const safetyQuestions = 14;
  for (let index = 0; index < safetyQuestions; index += 1) {
    await pressChoice(page, "No");
    await pressContinue(page);
  }
  await pressChoice(page, "No");
  await pressContinue(page);
  await pressContinue(page, "Get assessment result");
  await expect(page.getByRole("heading", { name: "Options to discuss with a clinician", exact: true })).toBeVisible({ timeout: 30_000 });
}

test.describe("patient assessment", () => {
  test("the landing navigation links to the assessment on desktop and mobile", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const desktopLink = page.getByRole("link", { name: "Start assessment", exact: true });
    await expect(desktopLink).toBeVisible();
    await expect(desktopLink).toHaveAttribute("href", "/assess");
    await desktopLink.click();
    await expect(page.getByRole("heading", { name: "First, an emergency check" })).toBeVisible();

    await page.goto("/");
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const mobileLink = page.getByRole("link", { name: "Start assessment", exact: true });
    await expect(mobileLink).toBeVisible();
    await mobileLink.click();
    await expect(page.getByRole("heading", { name: "First, an emergency check" })).toBeVisible();
  });

  test("stops immediately for an emergency answer", async ({ page }) => {
    await page.goto("/assess");
    await page.locator('input[name="emergency-worstHeadacheOrLossOfConsciousness"][value="YES"]').click();
    await expect(page.getByText("Call 999 / 112 or go to the nearest emergency department now.", { exact: true })).toBeVisible();
    await expect(page.getByText("No scan is suggested here.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue" })).toHaveCount(0);
  });

  test("shows pregnancy review and holds CT for right lower abdominal symptoms", async ({ page }) => {
    await page.goto("/assess");
    await clearEmergencyCheck(page);
    await giveConsent(page);
    await selectProfile(page, "Me", 28, "Female", "Yes");
    await selectSymptomsAndFinish(page, "Abdomen", "Lower right abdomen");

    await expect(page.getByText("CLINICIAN REVIEW", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ultrasound", exact: true })).toBeVisible();
    await expect(page.getByText(/CT is held from these options while pregnancy status needs clinician review/)).toBeVisible();
  });

  test("keeps a child on the pediatric review path and lists limb options", async ({ page }) => {
    await page.goto("/assess");
    await clearEmergencyCheck(page);
    await giveConsent(page);
    await selectProfile(page, "My child", 8);
    await selectSymptomsAndFinish(page, "Hip, leg, ankle or foot", "Knee");

    await expect(page.getByText("CLINICIAN REVIEW", { exact: true })).toBeVisible();
    await expect(page.getByText("Pediatric clinician review")).toBeVisible();
    await expect(page.getByRole("heading", { name: "X-ray", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ultrasound", exact: true })).toBeVisible();
  });

  test("completes the flow with keyboard input and keyboard submission", async ({ page }) => {
    await page.goto("/assess");
    await clearEmergencyCheck(page, true);
    await giveConsent(page);
    await selectProfile(page, "Me", 28, "Female", "No", true);
    await selectSymptomsAndFinish(page, "Abdomen", "Lower middle abdomen");
    await expect(page.getByRole("heading", { name: "Options to discuss with a clinician" })).toBeVisible();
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
