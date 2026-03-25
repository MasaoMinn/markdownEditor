import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const templateIdParam = req.nextUrl.searchParams.get("template_id");
  const templateId = Number(templateIdParam ?? 0);

  const content1 = {
    content: [
      { id: 1, title: "column 1" },
      { id: 2, title: "column 2" },
      { id: 3, title: "column 3" },
      { id: 6, title: "column 6" },
    ],
  };
  const content2 = {
    content: [
      { id: 1, title: "column 1" },
      { id: 2, title: "column 2" },
      { id: 3, title: "column 3" },
    ],
  };

  return NextResponse.json({
    message: "success",
    data: {
      content: templateId === 0 ? content1.content : content2.content,
    },
  });
}
