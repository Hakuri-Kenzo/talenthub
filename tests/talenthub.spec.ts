import { expect, test, type Page } from "@playwright/test";
import { checkPages, watchErrors } from "./helpers";

test("pages fit the screen and links work", async ({ page, baseURL }) => {
  const done = watchErrors(page);
  await checkPages(page, ["/", "/jobs/", "/jobs/data-quality-analyst-halden-bank/", "/saved/", "/applications/", "/profile/", "/recruiter/"], baseURL!);
  done();
});

test("search and filters combine, survive a reload and clear", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Job title, skill or company").fill("excel");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("status").filter({ hasText: "3 jobs" })).toBeVisible();
  await page.getByRole("button", { name: /^Filters/ }).click();
  await page.getByLabel("Data", { exact: true }).click();
  await page.getByLabel("Internship").click();
  await page.getByRole("button", { name: "Show 1 job" }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "Data Analyst Intern" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Filters (2)" })).toBeVisible();
  await page.getByLabel("Job title, skill or company").pressSequentially(" zzz", { delay: 20 });
  await page.getByRole("button", { name: "Clear everything" }).click();
  await expect(page.getByText("14 jobs")).toBeVisible();
});

async function fillPerson(page: Page) {
  await page.getByLabel("Full name").fill("Maya Tamang");
  await page.getByLabel("Email").fill("maya@example.com");
  await page.getByLabel("What you do").fill("Data analyst");
  await page.getByLabel("Years working").fill("3");
  await page.getByLabel("Skills", { exact: true }).fill("Excel, sql, Excel, Data quality");
}

test("a profile prefills applications and shows matching skills", async ({ page }) => {
  await page.goto("/profile/");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Say what you do in a few words.")).toBeVisible();
  await fillPerson(page);
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("you have 3 of 5 skills")).toBeVisible();
  await page.goto("/jobs/data-quality-analyst-halden-bank/");
  await page.getByRole("button", { name: "Apply for this job" }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Maya Tamang");
});

test("an application moves from candidate to recruiter and back", async ({ page }) => {
  await page.goto("/jobs/data-quality-analyst-halden-bank/");
  await page.getByRole("button", { name: "Apply for this job" }).click();
  await fillPerson(page);
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByText("Write at least 20 characters.")).toBeVisible();
  await page.getByLabel("Why Halden Bank?").fill("I like finding out why two reports disagree.");
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByRole("heading", { name: "Application saved" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("You applied on")).toBeVisible();

  await page.goto("/recruiter/");
  await page.getByRole("region", { name: "Applied:" }).getByRole("button", { name: /Maya Tamang/ }).click();
  await page.getByLabel("Stage").selectOption("Interview");
  await page.getByLabel("Private note").fill("Call on Friday");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByText("Note saved")).toBeVisible();

  await page.goto("/applications/");
  await expect(page.getByRole("list", { name: "Now at: Interview" })).toBeVisible();
  await expect(page.getByText("Call on Friday")).toBeHidden();
  await page.getByRole("button", { name: "Withdraw", exact: true }).click();
  await page.getByRole("button", { name: "Withdraw application" }).click();
  await expect(page.getByText("Withdrawn on")).toBeVisible();
});

test("the same person cannot apply twice", async ({ page }) => {
  await page.goto("/jobs/frontend-engineer-fernweg/");
  await page.getByRole("button", { name: "Apply for this job" }).click();
  await fillPerson(page);
  await page.getByLabel("Email").fill("noor.rahman@example.com");
  await page.getByLabel("Why Fernweg?").fill("I would like to apply one more time.");
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByText("has already applied")).toBeVisible();
});

test("recruiters can drag, post, close and delete", async ({ page, isMobile }) => {
  // Tall enough to show the whole board, so nothing scrolls between press and drop.
  if (!isMobile) await page.setViewportSize({ width: 1280, height: 1200 });
  await page.goto("/recruiter/");
  if (!isMobile) {
    await page.getByRole("button", { name: /Tomas Vrba/ }).dragTo(page.getByRole("region", { name: "Screening:" }));
    await expect(page.getByRole("region", { name: "Screening:" }).getByRole("button", { name: /Tomas Vrba/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Tomas Vrba/ })).not.toHaveClass(/opacity-40/);
  }
  await page.getByRole("tab", { name: /Jobs/ }).click();
  await page.getByRole("button", { name: "Post a job" }).click();
  await page.getByLabel("Job title").fill("Test Pilot");
  await page.getByLabel("Company", { exact: true }).fill("Skyward");
  await page.getByLabel("Place").fill("Pokhara, Nepal");
  await page.getByLabel("Lowest pay").fill("50000");
  await page.getByLabel("Highest pay").fill("40000");
  await page.getByLabel("The job in one sentence").fill("Fly things before others do.");
  await page.getByLabel("Skills").fill("Flying");
  await page.getByLabel("What they will do").fill("Take off\nLand");
  await page.getByRole("button", { name: "Post job" }).click();
  await expect(page.getByText("Must be the same as or more")).toBeVisible();
  await page.getByLabel("Highest pay").fill("70000");
  await page.getByRole("button", { name: "Post job" }).click();
  await page.getByRole("link", { name: "Test Pilot" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Test Pilot" })).toBeVisible();
  await page.goto("/recruiter/");
  await page.getByRole("tab", { name: /Jobs/ }).click();
  await page.getByLabel("Status of Test Pilot").selectOption("Closed");
  await expect(page.getByText("Test Pilot is now closed")).toBeVisible();
  await page.goto("/jobs/view/?id=test-pilot-skyward");
  await expect(page.getByText("This job has closed.")).toBeVisible();
  await page.goto("/recruiter/");
  await page.getByRole("tab", { name: /Jobs/ }).click();
  await page.getByRole("button", { name: "Delete Test Pilot" }).click();
  await page.getByRole("button", { name: "Delete job" }).click();
  await expect(page.getByRole("link", { name: "Test Pilot" })).toBeHidden();
});

test("saved jobs persist", async ({ page }) => {
  await page.goto("/jobs/qa-engineer-fernweg/");
  await page.getByRole("button", { name: /^Save QA Engineer/ }).click();
  await page.goto("/saved/");
  await expect(page.getByRole("heading", { name: "QA Engineer" })).toBeVisible();
});
