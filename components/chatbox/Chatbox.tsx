import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../ui/resizable";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useState } from "react";
import Message from "./Message";
import { useTiptapStore } from "@/app/store/tiptapStore";

export default function Chatbox() {
  const { lastInteraction } = useTiptapStore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai', content: string }>>([
    { role: 'ai', content: 'Hello! How can I help you today?' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
    { role: 'user', content: 'Hello, I need help with my project.' },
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
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();
      const aiMessage = { role: 'ai' as const, content: data.reply || 'No response' };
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
              {lastInteraction && (
                <div className="text-xs text-muted-foreground">
                  <div>
                    {lastInteraction.type === 'click' ? 'Click' : 'Selection'} at position ({lastInteraction.from}-{lastInteraction.to})
                    {lastInteraction.x && lastInteraction.y && ` (${lastInteraction.x}, ${lastInteraction.y})`}
                  </div>
                  {lastInteraction.text && (
                    <div className="mt-1">
                      Selected text: &apos;{lastInteraction.text.length > 20 ? lastInteraction.text.substring(0, 20) + '...' : lastInteraction.text}&apos;
                    </div>
                  )}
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
            </div>
          </Field>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}