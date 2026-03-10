import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../ui/resizable";
import { Textarea } from "../ui/textarea";
import Message from "./Message";
import { useTiptapStore } from "@/app/store/tiptapStore";

export default function Chatbox() {
  const { lastInteraction } = useTiptapStore();

  return (
    <ResizablePanelGroup orientation="vertical" className="h-full w-full">
      <ResizablePanel defaultSize={70} minSize={30}>
        <div
          className="border border-gray-300 p-4 h-full w-full overflow-x-hidden overflow-y-auto break-words"
          style={{ boxSizing: 'border-box' }}
        >
          <h1>Chatbox</h1>
          <p>{'这是一段超长的测试文本用来验证水平超出自动换行的效果'.repeat(20)}</p>
          {Array.from({ length: 50 }).map((_, i) => (
            <Message key={i} role={i % 2 === 0 ? 'user' : 'ai'} content={`测试竖直滚动的内容 ${i + 1}`} />
          ))}
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle className="bg-gray-200 hover:bg-gray-300" />
      <ResizablePanel defaultSize={30} minSize={20}>
        <div className="h-full p-4">
          <Field>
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
            <Textarea id="textarea-message" placeholder="Type your message here." className="h-full" />
          </Field>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}