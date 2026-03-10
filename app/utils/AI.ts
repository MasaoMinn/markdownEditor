import OpenAI from "openai";

// 全局单例实例
let openaiInstance: OpenAI | null = null;

/**
 * 获取全局单例的 OpenAI 实例
 * 避免重复创建实例，提高性能
 */
export async function getAI(): Promise<OpenAI | null> {
  try {
    // 如果实例已存在，直接返回
    if (openaiInstance) {
      return openaiInstance;
    }

    openaiInstance = new OpenAI({
      apiKey: process.env.DASHSCOPE_API_KEY,
      baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
    });

    console.log("OpenAI 单例实例创建成功");
    return openaiInstance;
  } catch (error) {
    console.error(`创建 OpenAI 实例失败：${error}`);
    console.log("请参考文档：https://help.aliyun.com/model-studio/developer-reference/error-code");
    return null;
  }
}

/**
 * 重置单例实例（用于测试或重新配置）
 */
export function resetAIInstance(): void {
  openaiInstance = null;
  console.log("OpenAI 单例实例已重置");
}

/**
 * 检查单例实例是否已初始化
 */
export function isAIInitialized(): boolean {
  return openaiInstance !== null;
}

export interface AskAIRequest {
  ai: OpenAI
  question: string
  files?: File[]
}
export async function askAI(request: AskAIRequest): Promise<string | null> {
  try {
    const { ai, question } = request;

    if (!question || typeof question !== 'string') {
      throw new Error("问题内容无效");
    }

    const completion = await ai.chat.completions.create({
      model: "qwen-plus",  //模型列表: https://help.aliyun.com/model-studio/getting-started/models
      messages: [
        // { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: question }
      ],
    });

    if (!completion.choices[0]?.message?.content) {
      throw new Error("AI 返回空响应");
    }

    return completion.choices[0].message.content;
  } catch (error) {
    console.error(`AI 处理错误：${error}`);
    console.log("请参考文档：https://help.aliyun.com/model-studio/developer-reference/error-code");

    // 返回错误信息而不是抛出异常，让调用方处理
    return `抱歉，AI 服务暂时不可用。错误信息：${error instanceof Error ? error.message : '未知错误'}`;
  }
}