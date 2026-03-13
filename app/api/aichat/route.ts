import { askAI, getAI } from "@/app/utils/AI";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message, fileContext, selectedContext } = await req.json();
    console.log("request body:", { message, fileContext, selectedContext }); // 打印请求体

    const ai = await getAI();
    if (!ai) {
      return NextResponse.json({
        reply: "AI 初始化失败，请检查服务器日志获取更多信息。"
      }, { status: 501 });
    }

    const response = await askAI({
      ai,
      request: {
        question: message,
        fileContext: fileContext,
        selectedContext: selectedContext,
      }
    });

    if (!response) {
      return NextResponse.json({
        reply: "AI 服务返回空响应，请稍后重试。"
      }, { status: 500 });
    }

    return NextResponse.json({
      reply: response
    }, { status: 200 });

  } catch (error) {
    console.error("AI聊天API错误:", error);

    const errorMessage = error instanceof Error
      ? error.message
      : "未知错误";

    return NextResponse.json({
      reply: `AI 处理请求失败：${errorMessage}`
    }, { status: 500 });
  }
}