import { expect, test } from "@playwright/test";

test.describe("home sin JS", () => {
  test.use({ javaScriptEnabled: false });

  test("muestra un único h1 con el nombre", async ({ page }) => {
    await page.goto("/");
    const h1 = page.locator("h1");
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText("Santino Hickethier");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });
});
