import OpenAI from "openai";
import type { AIModification, DocumentBlockContext, SelectedBlockContext } from "./editor";
let openaiInstance: OpenAI | null = null;

export async function getAI(): Promise<OpenAI | null> {
  try {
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

export function resetAIInstance(): void {
  openaiInstance = null;
  console.log("OpenAI 单例实例已重置");
}

export function isAIInitialized(): boolean {
  return openaiInstance !== null;
}

export interface AskAIRequest {
  question: string
  fileContext: {
    markdown: string
    blocks: DocumentBlockContext[]
  }
  selectedContext: SelectedBlockContext[]
}
export interface AskAIResponse {
  answer: string// ai生成的自然语言回答
  modify: AIModification[]
}
export async function askAI({ ai, request }: { ai: OpenAI, request: AskAIRequest }): Promise<AskAIResponse | null> {
  try {
    const completion = await ai.chat.completions.create({
      model: "qwen-plus",//模型列表: https://help.aliyun.com/model-studio/getting-started/models
      messages: [
        { role: "system", content: "根据用户的指令与上下文，生成改进的文本。若用户选中了文本，则优先考虑在选中块范围内修改。" },
        { role: "system", content: "用户输入格式是json。fileContext.blocks 是整篇文档的块列表（blockIndex 为 1-based）；selectedContext 也使用 startBlockIndex/endBlockIndex。" },
        { role: "system", content: "返回 modify 时必须按整块修改：使用 startBlockIndex/endBlockIndex 指定替换范围，并提供 text 作为替换后的 markdown 文本。不要返回字符位置。"},
        { role: "user", content: JSON.stringify(request) }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "ask_ai_response",
          schema: {
            type: "object",
            properties: {
              answer: {
                type: "string",
                description: "AI生成的自然语言回答"
              },
              modify: {
                type: "array",
                description: "AI建议修改的文本块（按 blockIndex 范围整块替换）",
                items: {
                  type: "object",
                  properties: {
                    text: {
                      type: "string",
                      description: "替换后的 markdown 文本"
                    },
                    startBlockIndex: {
                      type: "number",
                      description: "修改起始块号（1-based）"
                    },
                    endBlockIndex: {
                      type: "number",
                      description: "修改结束块号（1-based）"
                    }
                  },
                  required: ["text", "startBlockIndex", "endBlockIndex"],
                  additionalProperties: false
                }
              }
            },
            required: ["answer", "modify"],
            additionalProperties: false
          }
        }
      }
    });

    if (!completion.choices[0]?.message?.content) {
      throw new Error("AI 返回空响应");
    }
    return JSON.parse(completion.choices[0].message.content) as AskAIResponse;
  } catch (error) {
    console.error(`AI 处理错误：${error}`);
    console.log("请参考文档：https://help.aliyun.com/model-studio/developer-reference/error-code");

    // 返回错误信息而不是抛出异常，让调用方处理
    return {
      answer: "AI 处理请求失败，请稍后重试。",
      modify: [],
    };
  }
}
