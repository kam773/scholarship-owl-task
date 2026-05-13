import type {Locator, Page} from "@playwright/test";
import {expect} from "@playwright/test";

export class DashboardPage {
  readonly page: Page;
  readonly readinessHeading: Locator;
  readonly timelineHeading: Locator;
  readonly checklistColumn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.readinessHeading = page.getByText("Readiness Score", {exact: true});
    this.timelineHeading = page.getByRole("heading", {name: /Timeline/i});
    this.checklistColumn = page.locator(".lg\\:col-span-2");
  }

  toggleButtons(): Locator {
    return this.checklistColumn.getByRole("button", {name: /^Toggle /i});
  }

  async waitForLoad() {
    await this.page
      .getByRole("status")
      .waitFor({state: "hidden"})
      .catch(() => {});
    await this.toggleButtons().first().waitFor({state: "visible"});
  }

  async waitForItemCount(count: number) {
    await expect(this.toggleButtons()).toHaveCount(count);
  }

  async getScoreText(): Promise<string> {
    return this.page.locator("span.text-3xl.font-bold").innerText();
  }

  async getMissingCount(): Promise<number> {
    const el = this.page.getByText(/required items? remaining/i);
    const text = await el.innerText();
    const match = text.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
  }

  async toggleFirstRequiredItem() {
    await this.toggleButtons().first().click();
    await this.page.waitForResponse(
      (r) => r.url().includes("/api/checklist/readiness") && r.status() === 200,
    );
  }

  isMissingRequirementsVisible(): Locator {
    return this.page.getByRole("heading", {name: /Still needed/i});
  }
}
