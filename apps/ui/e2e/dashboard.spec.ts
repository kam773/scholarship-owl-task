import {expect, test} from "@playwright/test";
import {DashboardPage} from "./pages/DashboardPage";
import {OnboardingPage} from "./pages/OnboardingPage";
import {ProgramDetailPage} from "./pages/ProgramDetailPage";
import {ProgramsPage} from "./pages/ProgramsPage";

async function goToDashboard(
  page: import("@playwright/test").Page,
  email: string,
) {
  await page.context().clearCookies();

  const onboarding = new OnboardingPage(page);
  await onboarding.goto();
  await onboarding.fillForm({name: "E2E Student", email});
  await onboarding.submit();
  await page.waitForURL("/programs");

  const programs = new ProgramsPage(page);
  await programs.waitForCards();
  await programs.clickProgram("Computer Science");

  const detail = new ProgramDetailPage(page);
  await detail.waitForLoad();
  await detail.selectProgram();

  await page.waitForURL(/\/dashboard\//);
  const dashboard = new DashboardPage(page);
  await dashboard.waitForLoad();
  return dashboard;
}

test.describe("Program detail page", () => {
  test("shows all requirement titles grouped by type", async ({page}) => {
    await page.goto("/programs/prog-cs-msc");
    const detail = new ProgramDetailPage(page);
    await detail.waitForLoad();

    const titles = await detail.getRequirementTitles();
    expect(titles).toHaveLength(5);
    expect(titles).toContain("Official Transcripts");
    expect(titles).toContain("GRE General Test");
    expect(titles).toContain("TOEFL (International)");
  });

  test("shows breadcrumb with link back to Programs", async ({page}) => {
    await page.goto("/programs/prog-cs-msc");
    await new ProgramDetailPage(page).waitForLoad();

    await expect(
      page.locator("nav").getByRole("link", {name: "Programs"}).first(),
    ).toBeVisible();
  });
});

test.describe("Dashboard — checklist & readiness", () => {
  test("shows checklist items after selecting a program", async ({page}) => {
    const dashboard = await goToDashboard(
      page,
      `e2e-items-${Date.now()}@example.com`,
    );

    await dashboard.waitForItemCount(5);
  });

  test("readiness score starts at 0%", async ({page}) => {
    const dashboard = await goToDashboard(
      page,
      `e2e-score-${Date.now()}@example.com`,
    );

    await expect(page.locator("span.text-3xl.font-bold")).toHaveText("0%");
  });

  test('"Still needed" shows all 4 required items on a fresh checklist', async ({
    page,
  }) => {
    const dashboard = await goToDashboard(
      page,
      `e2e-missing-${Date.now()}@example.com`,
    );

    await expect(dashboard.isMissingRequirementsVisible()).toBeVisible();
    expect(await dashboard.getMissingCount()).toBe(4);
  });

  test("toggling a required item increases the readiness score", async ({
    page,
  }) => {
    const dashboard = await goToDashboard(
      page,
      `e2e-toggle-${Date.now()}@example.com`,
    );

    const scoreBefore = await dashboard.getScoreText();
    await dashboard.toggleFirstRequiredItem();
    const scoreAfter = await dashboard.getScoreText();

    expect(scoreAfter).not.toBe(scoreBefore);
    expect(scoreAfter).toBe("25%");
  });

  test("toggling a required item decrements the missing requirements count", async ({
    page,
  }) => {
    const dashboard = await goToDashboard(
      page,
      `e2e-sync-${Date.now()}@example.com`,
    );

    const countBefore = await dashboard.getMissingCount();
    await dashboard.toggleFirstRequiredItem();

    await expect(
      page.getByText(
        new RegExp(`${countBefore - 1} required items? remaining`),
      ),
    ).toBeVisible();
  });

  test("shows the timeline section", async ({page}) => {
    const dashboard = await goToDashboard(
      page,
      `e2e-timeline-${Date.now()}@example.com`,
    );

    await expect(dashboard.timelineHeading).toBeVisible();
  });
});
