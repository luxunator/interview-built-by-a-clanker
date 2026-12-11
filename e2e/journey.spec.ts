import { test, expect } from "@playwright/test";

const API = "http://localhost:3001";

test("main user journey", async ({ page }) => {
  const rand = Math.random().toString(36).slice(2, 8);
  const username = `jny${rand}`;
  const email = `jny-${Date.now()}-${rand}@example.test`;
  const password = "Passw0rd!test";
  const bar = page.locator("nav, header").first();
  const heart = page.locator("button:has(svg path[d^='M4.318'])");

  await test.step("1 sign up", async () => {
    await page.goto("/register");
    await page.getByPlaceholder("Your username").fill(username);
    await page.getByPlaceholder("you@example.com").fill(email);
    await page.getByPlaceholder("Min 6 characters").fill(password);
    await page.getByRole("button", { name: "Create Account" }).click();
    await expect(page.getByText(username, { exact: true })).toBeVisible();
    await expect(page.getByText("Sign out")).toBeVisible();
  });

  await test.step("2 browse", async () => {
    await page.goto("/");
    const cards = page.locator('a[href^="/personas/"] h3');
    await expect(cards).toHaveCount(15);
    const search = page.getByPlaceholder(/Search personas/);
    await search.fill("zzzzqq");
    await expect(cards).toHaveCount(0);
    await search.fill("");
    await expect(cards).toHaveCount(15);
    const rex = page.locator('a[href^="/personas/"]', { hasText: "Refactor Rex" });
    await expect(rex).toContainText("$49.99");
    await expect(rex).not.toContainText("$4999.00");
  });

  await test.step("3 add to cart", async () => {
    await page.goto("/personas/p-001");
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await expect(page.locator("a[href='/cart'] span")).toHaveText("1");
  });

  await test.step("4 favorites", async () => {
    await heart.click();
    await page.goto("/favorites");
    await expect(page.getByRole("heading", { name: "Refactor Rex" })).toBeVisible();
    await page.getByTitle("Remove from favorites").first().click();
    await expect(page.getByRole("heading", { name: "Refactor Rex" })).toHaveCount(0);
  });

  await test.step("5 cart", async () => {
    await page.goto("/personas/p-009");
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await expect(page.locator("a[href='/cart'] span")).toHaveText("2");
    await page.goto("/cart");
    const removes = page.getByRole("button", { name: "Remove" });
    await expect(removes).toHaveCount(2);
    const minus = page.getByRole("button", { name: "-", exact: true });
    await expect(minus.first()).toBeDisabled();
    // remove p-009 (second item) then test +
    await removes.nth(1).click();
    await expect(removes).toHaveCount(1);
    await page.getByRole("button", { name: "+", exact: true }).first().click();
    await expect(page.getByText("$99.98").first()).toBeVisible();
    await expect(page.getByText("Total").locator("xpath=following-sibling::*").first()).toHaveText("$99.98");
  });

  await test.step("6 checkout", async () => {
    await page.goto("/checkout");
    await page.getByPlaceholder("Jane Doe").fill("Jane Doe");
    await page.getByPlaceholder("jane@example.com").fill("jane@example.com");
    const posts: number[] = [];
    page.on("response", (r) => {
      if (r.url() === `${API}/checkout` && r.request().method() === "POST") posts.push(r.status());
    });
    await page.getByRole("button", { name: "Place Order" }).dblclick();
    await expect(page.getByText("Order Confirmed!")).toBeVisible();
    await page.waitForTimeout(500);
    expect(posts).toEqual([201]);
    await page.reload();
    await expect(page.getByText("Order Confirmed!")).toBeVisible();
    await expect(page.locator("a[href='/cart'] span")).toHaveCount(0);
    await page.goto("/cart");
    await expect(page.getByText("Your cart is empty")).toBeVisible();
    await expect(page.locator("a[href='/cart'] span")).toHaveCount(0);
  });

  await test.step("7 sign out", async () => {
    await page.getByText("Sign out").click();
    await page.reload();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("auth_token"))).toBeNull();
  });
});
