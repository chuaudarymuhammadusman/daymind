import { test, expect, type Page } from "@playwright/test";
function tap(page: Page) {
  return (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
}
test("launch, local greeting, question, name edit and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/launch.html");
  const press = tap(page);
  await page.getByLabel("Your name (optional)").fill("Ari");
  await press("Save name");
  await press("Assistant");
  await expect(page.getByText("Hey, Ari!")).toBeVisible();
  await expect(page.getByTestId("wave")).toHaveCount(0);
  await press("Ask");
  await expect(page.getByTestId("answer")).toContainText("I can check");
  await page.getByLabel("Ask DayMind").fill("How to set a remider?");
  await press("Ask");
  await expect(page.getByTestId("answer")).toContainText("Background");
  await press("Profile");
  await page.getByLabel("Your name (optional)").fill("Sam");
  await press("Save name");
  await page.reload();
  await press("Assistant");
  await expect(page.getByText("Hey, Sam!")).toBeVisible();
});
