import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    return NextResponse.json({
      url: "/img_matplotlib_plotting2.png"
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({
      reply: "请求处理失败，请检查服务器日志获取更多信息。" + (error instanceof Error ? error.message : String(error))
    }, { status: 500 });
  }
}