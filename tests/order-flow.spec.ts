import { expect, test } from "@playwright/test";

test("collect an item, follow its status and update it from the team board", async ({ page }) => {
  const slots = await page.request.get("/api/slots").then((response) => response.json());
  test.skip(!slots.open, "The collection flow can only be checked while the café is open.");

  const before = await page.request.get("/api/counter").then((response) => response.json());
  const previousCount = before.items.find((item: { id: string }) => item.id === "lemon-loaf").left;

  await page.goto("/menu");
  await page.locator(".food-item").filter({ hasText: "Lemon and poppy seed loaf" }).getByRole("button", { name: "Add" }).click();
  await page.goto("/coffee");
  await page.locator(".food-item").filter({ hasText: "Flat white" }).getByRole("button", { name: "Add" }).click();
  await page.getByRole("button", { name: "Soya" }).click();
  await page.getByRole("button", { name: "Add to order" }).click();
  await page.getByRole("button", { name: "Your order, 2 items" }).click();
  await page.getByRole("link", { name: "Check out" }).click();

  await page.getByRole("button", { name: /^\d{2}:\d{2}$/ }).first().click();
  await page.getByLabel("Name").fill("Playwright Guest");
  await page.getByLabel("Mobile number").fill("07123456789");
  await page.getByLabel(/I know the kitchen uses nuts/).check();
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByRole("heading", { name: "Thanks, Playwright Guest." })).toBeVisible();
  const statusUrl = page.url();
  const orderId = statusUrl.split("/").pop();
  expect(orderId).toHaveLength(21);
  const orderNumber = (await page.getByText(/Order number \d+/).textContent())?.match(/\d+/)?.[0];
  const after = await page.request.get("/api/counter").then((response) => response.json());
  expect(after.items.find((item: { id: string }) => item.id === "lemon-loaf").left).toBe(previousCount - 1);

  const staffPage = await page.context().newPage();
  await staffPage.goto("/staff");
  await staffPage.getByLabel("Team PIN").fill("246810");
  await staffPage.getByRole("button", { name: "Sign in" }).click();
  await staffPage.locator(".staff-order").filter({ hasText: `Order ${orderNumber}` }).getByRole("button", { name: "Ready", exact: true }).click();
  await expect(page.locator(".status-steps li").filter({ hasText: "Ready to collect" })).toHaveClass(/current/, { timeout: 20000 });
  await staffPage.close();
});
