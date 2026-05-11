import { expect, test } from "@playwright/test";

test.describe("Black-box API behavior", () => {
  test("POST /api/code returns a valid preview payload", async ({ request }) => {
    const response = await request.post("/api/code", {
      data: {
        code: "console.log('black-box preview')",
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(["picture", "table"]).toContain(body.type);
    expect(body.content).toEqual(expect.any(String));
    expect(body.content.length).toBeGreaterThan(0);
  });

  test("POST /api/aichat returns parseable JSON when AI is unavailable", async ({
    request,
  }) => {
    const response = await request.post("/api/aichat", {
      data: {
        message: "请总结当前文档",
        fileContext: {
          markdown: "# Title\n\nBody",
          blocks: [{ blockIndex: 1, type: "heading", text: "# Title" }],
        },
        selectedContext: [],
      },
    });

    expect([200, 500, 501]).toContain(response.status());

    const body = await response.json();
    expect(body).toHaveProperty("reply");

    const replyText =
      typeof body.reply === "string"
        ? body.reply
        : `${body.reply?.answer ?? ""} ${JSON.stringify(body.reply)}`;

    expect(replyText).toMatch(/AI|失败|错误|empty|response/i);
  });
});
