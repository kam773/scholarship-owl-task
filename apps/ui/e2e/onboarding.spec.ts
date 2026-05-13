import {expect, test} from "@playwright/test";
import {OnboardingPage} from "./pages/OnboardingPage";

test.describe("Onboarding — profile creation", () => {
  test.beforeEach(async ({page, context}) => {
    await context.clearCookies();
  });

  test("shows the profile creation form", async ({page}) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.goto();

    await expect(
      page.getByRole("heading", {name: "Create Your Profile"}),
    ).toBeVisible();
    await expect(onboarding.nameInput).toBeVisible();
    await expect(onboarding.emailInput).toBeVisible();
    await expect(onboarding.submitButton).toBeVisible();
  });

  test("shows field errors when submitting empty name", async ({page}) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.goto();

    await onboarding.emailInput.fill("valid@example.com");
    await onboarding.submit();

    await expect(
      page.getByText("Name must be at least 2 characters"),
    ).toBeVisible();
  });

  test("shows email validation error for invalid email", async ({page}) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.goto();

    await onboarding.nameInput.fill("Jane Doe");
    await onboarding.emailInput.fill("not-an-email");
    await onboarding.submit();

    await expect(page.getByText("Invalid email address")).toBeVisible();
  });

  test("shows GPA error when value exceeds 4.0", async ({page}) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.goto();

    await onboarding.nameInput.fill("Jane Doe");
    await onboarding.emailInput.fill("valid@example.com");
    await onboarding.gpaInput.fill("5");
    await onboarding.submit();

    await expect(page.getByText("GPA cannot exceed 4.0")).toBeVisible();
  });

  test("creates profile and redirects to /programs on valid submission", async ({
    page,
  }) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.goto();

    await onboarding.fillForm({
      name: "E2E Tester",
      email: `e2e-onboarding-${Date.now()}@example.com`,
      educationLevel: "bachelors",
      gpa: "3.5",
    });

    await onboarding.submit();

    await page.waitForURL("/programs");
    await expect(
      page.getByRole("heading", {name: "Program Catalog"}),
    ).toBeVisible();
  });
});
