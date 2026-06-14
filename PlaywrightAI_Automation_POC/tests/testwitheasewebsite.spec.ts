import { test, expect, Page } from '@playwright/test';
import testData from '../testwitheasetestdata.json';
import secrets from '../secrets.json';

const BASE_URL = 'https://qamatters.github.io/demoautomationWebSite';

type TextFieldScenario = {
  fullName: string;
  email: string;
  searchText: string;
};

type RadioCheckboxScenario = {
  browserChoice: string;
  tools: string[];
};

type DropdownScenario = {
  basicOption: string;
  multiSelect: string[];
  dynamicSearch: string;
};

type NavigationScenario = {
  linkName: string;
  expectedUrlPart: string;
};

class TestWithEasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async gotoHome() {
    await this.page.goto(`${BASE_URL}/index.html`);
    await expect(this.page).toHaveTitle(/Automation PlayGround/);
    await expect(this.page.getByRole('heading', { name: 'Welcome to Automation PlayGround' })).toBeVisible({ timeout: 10000 });
  }

  async navigateToFields() {
    await this.page.getByRole('link', { name: 'Fields' }).click();
    await this.page.waitForURL(/fields\.html/, { timeout: 10000 });
    await expect(this.page.getByRole('heading', { name: 'Fields Playground' })).toBeVisible({ timeout: 10000 });
  }

  async navigateToTextFieldPage() {
    await this.navigateToFields();
    await this.page.getByRole('link', { name: 'Text Field' }).click();
    await this.page.waitForURL(/textfield\.html/, { timeout: 10000 });
    await expect(this.page.getByRole('heading', { name: 'TextField Playground' })).toBeVisible({ timeout: 10000 });
  }

  async navigateToRadioCheckboxPage() {
    await this.navigateToFields();
    await this.page.getByRole('link', { name: 'Radio Field' }).click();
    await this.page.waitForURL(/RadioCheckBoxFields\.html/, { timeout: 10000 });
    await expect(this.page.getByRole('heading', { name: 'Form Automation Scenarios' })).toBeVisible({ timeout: 10000 });
  }

  async navigateToDropdownPage() {
    await this.navigateToFields();
    await this.page.getByRole('link', { name: 'Dropdown Field' }).click();
    await this.page.waitForURL(/dropdown\.html/, { timeout: 10000 });
    await expect(this.page.getByRole('heading', { name: 'Dropdown Automation Playgroundo' })).toBeVisible({ timeout: 10000 });
  }

  async fillTextFieldScenario(scenario: TextFieldScenario) {
    await this.page.getByRole('textbox', { name: 'Full Name' }).fill(scenario.fullName);
    await this.page.getByRole('textbox', { name: 'Email (required)' }).fill(scenario.email);
    await this.page.getByRole('textbox', { name: 'Type something...' }).fill(scenario.searchText);

    await expect(this.page.getByRole('textbox', { name: 'Full Name' })).toHaveValue(scenario.fullName, { timeout: 5000 });
    await expect(this.page.getByRole('textbox', { name: 'Email (required)' })).toHaveValue(scenario.email, { timeout: 5000 });
    await expect(this.page.getByRole('textbox', { name: 'Type something...' })).toHaveValue(scenario.searchText, { timeout: 5000 });
  }

  async chooseBrowser(browserChoice: string) {
    const browserRadio = this.page.getByRole('radio', { name: browserChoice });
    await browserRadio.check();
    await expect(browserRadio).toBeChecked({ timeout: 5000 });
  }

  async chooseTools(tools: string[]) {
    for (const tool of tools) {
      const checkbox = this.page.getByRole('checkbox', { name: tool });
      await checkbox.check();
      await expect(checkbox).toBeChecked({ timeout: 5000 });
    }
  }

  async verifyCheckboxNotChecked(tool: string) {
    await expect(this.page.getByRole('checkbox', { name: tool })).not.toBeChecked({ timeout: 5000 });
  }

  async selectBasicDropdownOption(optionText: string) {
    const dropdown = this.page.getByRole('combobox', { name: 'Basic Dropdown' });
    await dropdown.selectOption({ label: optionText });
    await expect(dropdown).toHaveValue(optionText, { timeout: 5000 });
  }

  async selectMultiDropdownOptions(options: string[]) {
    const listBox = this.page.getByRole('listbox', { name: 'Multi-Select Dropdown' });
    await listBox.selectOption(options.map(value => ({ label: value })));
    for (const optionText of options) {
      await expect(listBox.getByRole('option', { name: optionText })).toBeSelected({ timeout: 5000 });
    }
  }

  async typeDynamicSearch(term: string) {
    const input = this.page.getByRole('textbox', { name: 'Search to search...' }) || this.page.locator('input[placeholder="Type to search..."]');
    await input.fill(term);
    await expect(input).toHaveValue(term, { timeout: 5000 });
  }
}

const data = testData as {
  textFieldScenarios: TextFieldScenario[];
  radioCheckboxScenarios: RadioCheckboxScenario[];
  dropdownScenarios: DropdownScenario[];
  navigationScenarios: NavigationScenario[];
};

test.describe('TestWithEase Automation Playground', () => {
  test('loads secrets from secrets.json and verifies structure', async () => {
    expect(secrets).toHaveProperty('demoUser');
    expect(secrets).toHaveProperty('demoApiKey');
    expect(secrets.demoUser).toBe('automation_user');
  });

  test('navigates playground main sections using roles', async ({ page }) => {
    const pageObject = new TestWithEasePage(page);
    await pageObject.gotoHome();

    for (const scenario of data.navigationScenarios) {
      await page.getByRole('link', { name: scenario.linkName }).click();
      await expect(page).toHaveURL(new RegExp(scenario.expectedUrlPart), { timeout: 10000 });
      await page.goto(`${BASE_URL}/index.html`);
      await pageObject.gotoHome();
    }
  });

  for (const scenario of data.textFieldScenarios) {
    test(`fills text fields and live preview for ${scenario.fullName}`, async ({ page }) => {
      const pageObject = new TestWithEasePage(page);
      await pageObject.navigateToTextFieldPage();
      await pageObject.fillTextFieldScenario(scenario);
    });
  }

  for (const scenario of data.radioCheckboxScenarios) {
    test(`selects browser ${scenario.browserChoice} and tools ${scenario.tools.join(', ')}`, async ({ page }) => {
      const pageObject = new TestWithEasePage(page);
      await pageObject.navigateToRadioCheckboxPage();
      await pageObject.chooseBrowser(scenario.browserChoice);
      await pageObject.chooseTools(scenario.tools);
      await pageObject.verifyCheckboxNotChecked('Disabled Tool');
    });
  }

  for (const scenario of data.dropdownScenarios) {
    test(`selects dropdown values for ${scenario.basicOption}`, async ({ page }) => {
      const pageObject = new TestWithEasePage(page);
      await pageObject.navigateToDropdownPage();
      await pageObject.selectBasicDropdownOption(scenario.basicOption);
      await pageObject.selectMultiDropdownOptions(scenario.multiSelect);
      await pageObject.typeDynamicSearch(scenario.dynamicSearch);
    });
  }
});
