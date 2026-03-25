

import { InputGroup, InputGroupInput } from "@/components/ui/input-group";

type TemplateContentItem = {
  id: number;
  title: string;
};

export default function TemplateForm({
  content,
}: {
  content: TemplateContentItem[];
}) {
  return (
    <div className="grid w-full gap-4">
      {content.map((item) => (
        <div key={item.id} className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">{item.title}</p>
          <InputGroup>
            <InputGroupInput placeholder={`Enter ${item.title}`} />
          </InputGroup>
        </div>
      ))}
    </div>
  );
}
