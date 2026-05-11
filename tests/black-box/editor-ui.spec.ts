import { expect, test } from "@playwright/test";

test.describe("Black-box editor UI behavior", () => {
  test("home page renders editor shell, sidebar, and AI assistant", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText("Outline")).toBeVisible();
    await expect(page.getByRole("heading", { name: "AI Assistant" })).toBeVisible();
    await expect(page.getByTitle("Heading 1")).toBeVisible();
    await expect(page.getByTitle("Bold")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Milkdown Crepe Editor" })
    ).toBeVisible();
  });

  test("chatbox can be minimized and restored through the floating button", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTitle("Minimize").click();

    await expect(page.getByTitle("Open AI Assistant")).toBeVisible();
    await expect(page.getByRole("heading", { name: "AI Assistant" })).toBeHidden();

    await page.getByTitle("Open AI Assistant").click();
    await expect(page.getByRole("heading", { name: "AI Assistant" })).toBeVisible();
  });

  test("send button is disabled for empty input and enabled for real input", async ({
    page,
  }) => {
    await page.goto("/");

    const messageBox = page.getByPlaceholder("Type your message here.");
    const sendButton = page.getByRole("button", { name: "Send" });

    await expect(sendButton).toBeDisabled();

    await messageBox.click();
    await messageBox.pressSequentially("   ");
    await expect(sendButton).toBeDisabled();

    await messageBox.press(process.platform === "darwin" ? "Meta+A" : "Control+A");
    await messageBox.press("Backspace");
    await messageBox.pressSequentially("Please summarize the current document.");
    await expect(messageBox).toHaveValue("Please summarize the current document.");
    await expect(sendButton).toBeEnabled();
  });

  test("main formatting toolbar controls are visible and clickable", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Milkdown Crepe Editor" })
    ).toBeVisible();

    for (const title of [
      "Heading 1",
      "Bold",
      "Italic",
      "Bullet List",
      "Ordered List",
      "Blockquote",
      "Code Block",
    ]) {
      const control = page.getByTitle(title);
      await expect(control).toBeVisible();
      await control.click();
    }
  });
});
