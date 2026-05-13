import type {Locator, Page} from "@playwright/test";

export interface ProfileData {
  name: string;
  email: string;
  educationLevel?: "high_school" | "bachelors" | "masters";
  gpa?: string;
}

export class OnboardingPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly gpaInput: Locator;
  readonly educationSelect: Locator;
  readonly targetTermSelect: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByLabel("Full Name");
    this.emailInput = page.getByLabel("Email Address");
    this.gpaInput = page.getByLabel(/GPA/);
    this.educationSelect = page.getByLabel("Education Level");
    this.targetTermSelect = page.getByLabel("Target Term");
    this.submitButton = page.getByRole("button", {name: /Create Profile/i});
  }

  async goto() {
    await this.page.goto("/");
    await this.submitButton.waitFor({state: "visible"});
  }

  async fillForm(data: ProfileData) {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);

    if (data.educationLevel) {
      await this.educationSelect.selectOption(data.educationLevel);
    }

    if (data.gpa !== undefined) {
      await this.gpaInput.fill(data.gpa);
    }

    await this.targetTermSelect.selectOption({index: 1});
  }

  async submit() {
    await this.submitButton.click();
  }
}
