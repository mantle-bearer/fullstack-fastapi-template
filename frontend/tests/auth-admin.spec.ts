import { expect, test } from "@playwright/test";

test("admin can sign in and see admin users", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox").first().fill("admin@example.com");
  await page.getByRole("textbox").nth(1).fill("ChangeMe123!");
  const loginResponse = page.waitForResponse((response) =>
    response.url().includes("/api/v1/auth/login")
  );
  await page.getByRole("button", { name: "Log In" }).click();
  await expect((await loginResponse).status()).toBe(200);
  await expect(page.getByRole("heading", { name: /Hi,/ })).toBeVisible({
    timeout: 15000
  });
  await page.getByRole("link", { name: "Admin" }).click();
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
});

test("normal user sees items but not admin", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("textbox").first().fill("user@example.com");
  await page.getByRole("textbox").nth(1).fill("ChangeMe123!");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page.getByRole("heading", { name: /Hi,/ })).toBeVisible({
    timeout: 15000
  });
  await expect(page.getByRole("link", { name: "Items" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
});

test("user can create and delete an item", async ({ page }) => {
  const title = `Playwright item ${Date.now()}`;
  await page.goto("/login");
  await page.getByRole("textbox").first().fill("user@example.com");
  await page.getByRole("textbox").nth(1).fill("ChangeMe123!");
  await page.getByRole("button", { name: "Log In" }).click();
  await page.getByRole("link", { name: "Items" }).click();
  await page.getByRole("button", { name: "Add Item" }).click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Description").fill("Created by browser test");
  await page.getByRole("button", { name: "Create item" }).click();
  const row = page.getByRole("row").filter({ hasText: title });
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Actions" }).click();
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});

test("password recovery screen returns safe response", async ({ page }) => {
  await page.goto("/recover-password");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByRole("button", { name: "Recover Password" }).click();
  await expect(page.getByText("If that email is registered")).toBeVisible();
});
