import {expect, test} from "@playwright/test";
import {ProgramsPage} from "./pages/ProgramsPage";

test.describe("Programs catalog", () => {
  test("displays program cards on load", async ({page}) => {
    const programs = new ProgramsPage(page);
    await programs.goto();

    const cards = programs.getProgramCards();
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(10);
  });

  test("filters programs by name search", async ({page}) => {
    const programs = new ProgramsPage(page);
    await programs.goto();

    await programs.search("computer science");

    const cards = programs.getProgramCards();
    await expect(cards).toHaveCount(1);
    await expect(page.getByText("Computer Science")).toBeVisible();
  });

  test("shows empty state when search has no matches", async ({page}) => {
    const programs = new ProgramsPage(page);
    await programs.goto();

    await programs.search("zzznomatch");

    await expect(page.getByText(/No programs found/i)).toBeVisible();
  });

  test("filters programs by degree type", async ({page}) => {
    const programs = new ProgramsPage(page);
    await programs.goto();

    await programs.filterByDegree("MBA");

    await expect(programs.getProgramCards()).toHaveCount(3);
  });

  test("filters reset when All is clicked", async ({page}) => {
    const programs = new ProgramsPage(page);
    await programs.goto();
    const totalBefore = await programs.getProgramCards().count();

    await programs.filterByDegree("JD");
    await expect(programs.getProgramCards()).toHaveCount(2);

    await page
      .getByRole("group", {name: "Filter by degree type"})
      .getByRole("button", {name: "All", exact: true})
      .click();
    await page.waitForLoadState("networkidle");

    await expect(programs.getProgramCards()).toHaveCount(totalBefore);
  });

  test("navigates to program detail page on card click", async ({page}) => {
    const programs = new ProgramsPage(page);
    await programs.goto();

    await programs.clickProgram("Computer Science");

    await page.waitForURL(/\/programs\/prog-cs-msc/);
    await expect(
      page.getByRole("heading", {name: "Computer Science"}),
    ).toBeVisible();
  });
});
