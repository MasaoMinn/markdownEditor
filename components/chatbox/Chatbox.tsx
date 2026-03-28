import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useEffect, useRef, useState } from "react";
import { Minus } from "lucide-react";
import Message from "./Message";
import { useSelectedTextStore } from "@/app/store/selectedTextStore";
import { useDocumentStore } from "@/app/store/documentStore";
import { useViewStore } from "@/app/store/viewStore";
import {
  applyAIModifications,
  getDocumentBlocks,
  type AIReviewItem,
  type ApplyAIModificationsResult,
  type SelectedBlockContext,
  undoAIModifications,
} from "@/app/utils/editor";

type ChatMessage =
  | {
    type: "text"
    role: "user" | "ai"
    content: string
  }
  | {
    type: "review"
    role: "ai"
    content: string
    reviews: AIReviewItem[]
    beforeDoc: ApplyAIModificationsResult["beforeDoc"]
    afterDoc: ApplyAIModificationsResult["afterDoc"]
    isApplied: boolean
  }

interface ChatboxProps {
  onMinimize?: () => void
}

export default function Chatbox({ onMinimize }: ChatboxProps) {
  const { userSelection, removeSelection, clearInteraction } = useSelectedTextStore();
  const { content } = useDocumentStore();
  const { view, markdownParser } = useViewStore();
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([

  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!textareaRef.current) return;
    const maxInputHeight = Math.min(320, Math.floor(window.innerHeight * 0.35));
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, maxInputHeight)}px`;
  }, [input]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMessage: ChatMessage = { type: "text", role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const selectedBlockContext: SelectedBlockContext[] = userSelection
      .filter((item) => item.startBlockIndex > 0 && item.endBlockIndex > 0)
      .map((item) => ({
        text: item.text,
        startBlockIndex: Math.min(item.startBlockIndex, item.endBlockIndex),
        endBlockIndex: Math.max(item.startBlockIndex, item.endBlockIndex),
        source: item.source,
      }))

    const fileBlocks = getDocumentBlocks(view)

    try {
      const response = await fetch('/api/aichat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          fileContext: {
            markdown: content ?? "",
            blocks: fileBlocks,
          },
          selectedContext: selectedBlockContext,
        }),
      });
      console.log('Request payload:', {
        message: input,
        fileContext: {
          markdown: content ?? "",
          blocks: fileBlocks,
        },
        selectedContext: selectedBlockContext,
      });

      const data = await response.json();
      console.log('AI response:', data, data.reply);

      let applyResult: ApplyAIModificationsResult | null = null

      // 应用 AI 返回的修改
      const rawModify = data?.reply?.modify
      const modifyList = Array.isArray(rawModify)
        ? rawModify
        : (rawModify && typeof rawModify === "object" ? [rawModify] : [])

      if (modifyList.length > 0) {
        applyResult = applyAIModifications(view, modifyList, markdownParser);
      } else {
        console.warn("AI modify payload is missing or invalid:", rawModify)
      }

      const aiMessage: ChatMessage = { type: "text", role: 'ai', content: data.reply.answer || 'No response' };
      setMessages(prev => {
        const next = [...prev, aiMessage]

        if (applyResult && applyResult.reviews.length > 0) {
          next.push({
            type: "review",
            role: "ai",
            content: "Review diff (green: added, red: removed)",
            reviews: applyResult.reviews,
            beforeDoc: applyResult.beforeDoc,
            afterDoc: applyResult.afterDoc,
            isApplied: true,
          })
        }

        return next
      });
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = { type: "text", role: 'ai', content: 'Failed to get response from AI' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleApply = (messageIndex: number) => {
    setMessages((prev) => {
      const target = prev[messageIndex]
      if (!target || target.type !== "review" || !Array.isArray(target.reviews)) return prev

      const success = undoAIModifications(
        view,
        target.isApplied ? target.beforeDoc : target.afterDoc
      )
      if (!success) return prev

      const next = [...prev]
      next[messageIndex] = {
        ...target,
        isApplied: !target.isApplied,
      }
      return next
    })
  }

  return (
    <div className="flex h-full max-h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 background-transparent shadow-2xl backdrop-blur-sm">
      <div className="shrink-0 border-b border-border/70 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold tracking-wide">AI Assistant</h1>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="Minimize"
            onClick={onMinimize}
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className="min-h-0 flex-1 px-4 py-3 overflow-x-hidden overflow-y-auto break-words"
          style={{ boxSizing: 'border-box' }}
        >
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Start a conversation with AI</p>
          ) : (
            messages.map((msg, index) => {
              const isReviewMessage = msg.type === "review" && Array.isArray(msg.reviews)

              if (!isReviewMessage) {
                return (
                  <Message
                    key={index}
                    role={msg.role}
                    content={msg.content}
                  />
                )
              }

              return (
                <div key={index} className="mb-4 flex w-full justify-start">
                  <div className="w-[88%] rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
                    <p className="mb-2 font-medium text-blue-900">{msg.content}</p>
                    <div className="space-y-2">
                      {msg.reviews.map((review) => (
                        <div key={review.id} className="rounded border border-blue-100 bg-white p-2">
                          <p className="mb-2 text-xs text-muted-foreground">
                            Range: {review.from} - {review.to}
                          </p>
                          <div className="space-y-1 font-mono text-xs">
                            {review.lines.length > 0 ? review.lines.map((line, lineIndex) => (
                              <div
                                key={`${review.id}-${lineIndex}`}
                                className={line.type === "add"
                                  ? "rounded bg-green-100 px-2 py-1 text-green-800"
                                  : "rounded bg-red-100 px-2 py-1 text-red-800"}
                              >
                                <span className="mr-1">{line.type === "add" ? "+" : "-"}</span>
                                <span>{line.text}</span>
                              </div>
                            )) : (
                              <div className="rounded bg-muted px-2 py-1 text-muted-foreground">
                                No line-level changes.
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleApply(index)}
                      >
                        {msg.isApplied ? "Undo" : "Reapply"}
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="p-4 rounded text-black w-60 bg-blue-100">
                <p>AI is thinking...</p>
              </div>
            </div>
          )}
        </div>
        <div className="shrink-0 border-t border-border/70 px-4 pt-2 pb-[10vh]">
          {userSelection.length > 0 && (
            <div className="mb-2 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
              {userSelection.map((selection, index) => (
                <button
                  key={`${selection.startPosition}-${selection.endPosition}-${index}`}
                  className="rounded-full bg-muted px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted/80"
                  onClick={() => removeSelection(index)}
                  type="button"
                >
                  {selection.startBlockIndex + '-' + selection.endBlockIndex}
                  {selection.text.substring(0, 8)}...{selection.text.substring(selection.text.length - 8, selection.text.length)}
                </button>
              ))}
              <button
                className="rounded-full border border-border px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted/60"
                onClick={clearInteraction}
                type="button"
              >
                Clear
              </button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <Textarea
              ref={textareaRef}
              id="textarea-message"
              placeholder="Type your message here."
              className="min-h-[42px] max-h-[35vh] flex-1 resize-none overflow-y-auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <Button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="h-10 cursor-pointer rounded-xl px-4"
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
