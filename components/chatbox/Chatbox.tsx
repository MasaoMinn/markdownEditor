import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useEffect, useRef, useState } from "react";
import Message from "./Message";
import { useSelectedTextStore } from "@/app/store/selectedTextStore";
import { useMarkdownStore } from "@/app/store/markdownStore";
import { useViewStore } from "@/app/store/viewStore";
import { applyAIModifications } from "@/app/utils/editor";

export default function Chatbox() {
  const { userSelection, removeSelection, clearInteraction } = useSelectedTextStore();
  const { content } = useMarkdownStore();
  const { view } = useViewStore();
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai', content: string }>>([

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
    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/aichat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          fileContext: content,
          selectedContext: userSelection,
        }),
      });

      const data = await response.json();
      console.log('AI response:', data, data.reply);

      // 应用 AI 返回的修改
      if (data.reply && data.reply.modify && Array.isArray(data.reply.modify)) {
        applyAIModifications(view, data.reply.modify);
      }

      const aiMessage = { role: 'ai' as const, content: data.reply.answer || 'No response' };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = { role: 'ai' as const, content: 'Failed to get response from AI' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full max-h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-background/95 shadow-2xl backdrop-blur-sm">
      <div className="shrink-0 border-b border-border/70 px-4 py-3">
        <h1 className="text-sm font-semibold tracking-wide">AI Assistant</h1>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className="min-h-0 flex-1 px-4 py-3 overflow-x-hidden overflow-y-auto break-words"
          style={{ boxSizing: 'border-box' }}
        >
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Start a conversation with AI</p>
          ) : (
            messages.map((msg, index) => (
              <Message key={index} role={msg.role} content={msg.content} />
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="p-4 rounded text-black w-60 bg-blue-100">
                <p>AI is thinking...</p>
              </div>
            </div>
          )}
        </div>
        <div className="shrink-0 border-t border-border/70 px-4 pt-2 pb-10">
          {userSelection.length > 0 && (
            <div className="mb-2 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
              {userSelection.map((selection, index) => (
                <button
                  key={`${selection.startPosition}-${selection.endPosition}-${index}`}
                  className="rounded-full bg-muted px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted/80"
                  onClick={() => removeSelection(index)}
                  type="button"
                >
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
