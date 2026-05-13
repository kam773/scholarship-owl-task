import type {Locator, Page} from "@playwright/test";

export class ProgramDetailPage {
  readonly page: Page;
  readonly selectButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.selectButton = page.getByRole("button", {
      name: /Select This Program/i,
    });
  }

  async waitForLoad() {
    await this.selectButton.waitFor({state: "visible"});
  }

  async selectProgram() {
    await this.selectButton.click();
    await this.page.waitForURL(/\/dashboard\//);
  }

  getGroupHeadings(): Locator {
    return this.page.locator(".bg-white h2");
  }

  async getRequirementTitles(): Promise<string[]> {
    return this.page.locator("li p.text-sm.font-medium").allInnerTexts();
  }
}
