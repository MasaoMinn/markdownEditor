import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../ui/resizable";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useState } from "react";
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
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai', content: string }>>([

  ]);
  const [loading, setLoading] = useState(false);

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
    <ResizablePanelGroup orientation="vertical" className="h-full w-full">
      <ResizablePanel defaultSize={70} minSize={30}>
        <div
          className="border border-gray-300 p-4 h-full w-full overflow-x-hidden overflow-y-auto break-words"
          style={{ boxSizing: 'border-box' }}
        >
          <h1>Chatbox</h1>
          {messages.length === 0 ? (
            <p className="text-gray-500">Start a conversation with AI</p>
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
      </ResizablePanel>
      <ResizableHandle withHandle className="bg-gray-200 hover:bg-gray-300" />
      <ResizablePanel defaultSize={30} minSize={20}>
        <div className="h-full p-4 flex flex-col">
          <Field className="flex-1">
            <FieldLabel htmlFor="textarea-message">Message</FieldLabel>
            <FieldDescription>
              {userSelection.length > 0 && (
                <div className="flex flex-col gap-1 mt-1">
                  {userSelection.map((selection, index) => (
                    <Button
                      key={`${selection.startPosition}-${selection.endPosition}-${index}`}
                      variant={"ghost"}
                      className="text-xs text-muted-foreground justify-start"
                      onClick={() => removeSelection(index)}
                    >
                      {selection.text.substring(0, 5)}...{selection.text.substring(selection.text.length - 5, selection.text.length)}
                      <span className="ml-2">{selection.startBlockIndex}-{selection.endBlockIndex}</span>
                    </Button>
                  ))}
                  <Button
                    variant={"ghost"}
                    className="text-xs text-muted-foreground justify-start"
                    onClick={clearInteraction}
                  >
                    Clear contexts
                  </Button>
                </div>
              )}
            </FieldDescription>
            <div className="flex gap-2 mt-2">
              <Textarea
                id="textarea-message"
                placeholder="Type your message here."
                className="flex-1"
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
                className="h-fit cursor-pointer"

              >
                Send
              </Button>
              <Button variant="outline" onClick={() => {
                applyAIModifications(view, [
                  {
                    id: "test-modification",
                    text: "Replaced Text",
                    originalText: "Original Text",
                    from: 0,
                    to: 60,
                  }
                ])
              }}>Test AIModify</Button>
            </div>
          </Field>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
