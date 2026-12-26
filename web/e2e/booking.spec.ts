import { expect, test, type Page } from "@playwright/test";
import { isoDay } from "../src/lib/dates";

async function login(page: Page, username: string, from = "/dashboard") {
  await page.goto(from);
  await expect(page).toHaveURL(/\/login\?callbackUrl=/); // the middleware sent us here
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("pass1234");
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
}

async function ask(page: Page, item: string, units: string, purpose: string) {
  await page.getByRole("radio", { name: item }).check({ force: true });
  await page.getByLabel("Units").fill(units);
  await page.getByLabel("Return by").fill(isoDay(5));
  await page.getByLabel("What is it for?").fill(purpose);
  await page.getByRole("button", { name: "Send request" }).click();
}

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  await login(page, "student1");
  await expect(page.getByRole("heading", { name: "My loans" })).toBeVisible();

  await ask(page, "Arduino Uno kit", "2", "E2E line follower robot");

  await expect(page.getByText("Request sent.")).toBeVisible();
  const row = page.getByRole("list", { name: "Your loans" }).getByRole("listitem").filter({ hasText: "E2E line follower robot" });
  await expect(row).toContainText("Arduino Uno kit");
  await expect(row).toContainText("Waiting for approval");

  // Still there after a reload, so it came from the API and not only from the optimistic update.
  await page.reload();
  await expect(row).toBeVisible();
});

test("asking for too many units shows the API's 409 message and leaves the list unchanged", async ({ page }) => {
  await login(page, "student1");
  await ask(page, "Digital oscilloscope", "3", "Too many scopes");

  await expect(page.getByRole("alert").filter({ hasText: "Not enough units left" })).toContainText("only 1 is available");
  await expect(page.getByText("Too many scopes")).toHaveCount(0);
});

test("only staff can open the loan desk", async ({ page }) => {
  await login(page, "student1", "/staff");
  await expect(page).toHaveURL(/\/no-access$/);
  const res = await page.request.patch("/api/bookings/1/status", { data: { status: "completed" } });
  expect(res.status()).toBe(403);
});

test("unknown equipment gives the custom 404 page", async ({ page }) => {
  const res = await page.goto("/resources/9999");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "No such equipment (404)" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toContainText("Nabeel Ahmad, FA23-BCS-140");
});

test("equipment can be searched, filtered and paged", async ({ page }) => {
  await page.goto("/resources");
  await page.getByRole("link", { name: "Page 2" }).click();
  await expect(page.getByRole("link", { name: "Laptop for loan" })).toBeVisible();
  await page.getByLabel("Search equipment").fill("camera");
  await expect(page.getByRole("status").filter({ hasText: "for \"camera\"" })).toBeVisible();
  await page.getByRole("button", { name: "Networking" }).click();
  await expect(page.getByText("Nothing on the shelves matches that.")).toBeVisible();
});
