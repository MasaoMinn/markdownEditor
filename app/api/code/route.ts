import { NextRequest, NextResponse } from "next/server";

export interface CodeResponse {
  type: 'picture' | 'table' | 'fallback',
  content: string,
}
/*
picture   ->是图片 URL
table     ->是 HTML
fallback  ->是纯文本错误信息
*/
export async function POST(req: NextRequest) {
  try {
    const rand = Math.random()
    if (rand < 0.5) {
      return NextResponse.json<CodeResponse>({
        type: 'table',
        content: `<table>
    <thead>
      <!-- 表头行（第1行） -->
      <tr>
        <th>列1</th>
        <th>列2</th>
        <th>列3</th>
      </tr>
    </thead>
    <tbody>
      <!-- 数据行1（第2行） -->
      <tr>
        <td>数据1-1</td>
        <td>数据1-2</td>
        <td>数据1-3</td>
      </tr>
      <!-- 数据行2（第3行） -->
      <tr>
        <td>数据2-1</td>
        <td>数据2-2</td>
        <td>数据2-3</td>
      </tr>
    </tbody>
  </table>
  `
      }, { status: 200 });
    }
    return NextResponse.json<CodeResponse>({
      type: 'picture',
      content: "/img_matplotlib_plotting2.png"
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json<CodeResponse>({
      type: 'fallback',
      content: "请求处理失败，请检查服务器日志获取更多信息。" + (error instanceof Error ? error.message : String(error))
    }, { status: 500 });
  }
}