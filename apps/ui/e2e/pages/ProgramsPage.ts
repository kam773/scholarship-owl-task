import type {Locator, Page} from "@playwright/test";

export class ProgramsPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByLabel("Search programs");
    this.heading = page.getByRole("heading", {name: "Program Catalog"});
  }

  async goto() {
    await this.page.goto("/programs");
    await this.heading.waitFor();
    await this.waitForCards();
  }

  async waitForCards() {
    await this.page.locator("article").first().waitFor({state: "visible"});
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.page.waitForLoadState("networkidle");
  }

  async clearSearch() {
    await this.searchInput.clear();
    await this.page.waitForLoadState("networkidle");
  }

  async filterByDegree(degree: string) {
    await this.page
      .getByRole("group", {name: "Filter by degree type"})
      .getByRole("button", {name: degree, exact: true})
      .click();
    await this.page.waitForLoadState("networkidle");
  }

  getProgramCards(): Locator {
    return this.page.locator("article");
  }

  async clickProgram(name: string) {
    const card = this.page.locator("article").filter({
      has: this.page.locator("h3", {hasText: name}),
    });
    await card.getByRole("link", {name: "View Details"}).click();
  }
}
