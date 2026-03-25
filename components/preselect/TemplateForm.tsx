import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { useQuery, useQueryClient } from "@tanstack/react-query";

type TemplateContentNode = {
  id: number;
  title: string;
  type?: "select" | "number" | "string" | "input";
  options?: string[];
  children?: TemplateContentNode[];
};

export default function TemplateForm({
  content,
}: {
  content?: TemplateContentNode | null;
}) {
  const queryClient = useQueryClient();
  const valuesQueryKey = ["template-form-values", content?.id ?? "default"];

  const { data: values = {} } = useQuery<Record<number, string>>({
    queryKey: valuesQueryKey,
    queryFn: async () => ({}),
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  });

  const setFieldValue = (id: number, value: string) => {
    queryClient.setQueryData<Record<number, string>>(valuesQueryKey, (prev) => ({
      ...(prev ?? {}),
      [id]: value,
    }));
  };

  const isLeaf = (node: TemplateContentNode) =>
    !Array.isArray(node.children) || node.children.length === 0;

  const renderNode = (node: TemplateContentNode, level: number) => {
    if (isLeaf(node)) {
      const fieldType = node.type ?? "string";

      return (
        <div key={node.id} className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">{node.title}</p>
          <InputGroup>
            {fieldType === "select" ? (
              <select
                className="flex h-8 w-full rounded-lg border-0 bg-transparent px-3 text-sm outline-none"
                value={values[node.id] ?? ""}
                onChange={(e) => setFieldValue(node.id, e.target.value)}
              >
                <option value="" disabled>
                  {`Select ${node.title}`}
                </option>
                {(node.options ?? []).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <InputGroupInput
                inputMode={fieldType === "number" ? "numeric" : undefined}
                pattern={fieldType === "number" ? "[0-9]*" : undefined}
                placeholder={`Enter ${node.title}`}
                value={values[node.id] ?? ""}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  if (fieldType === "number" && !/^\d*$/.test(nextValue)) {
                    return;
                  }
                  setFieldValue(node.id, nextValue);
                }}
              />
            )}
          </InputGroup>
        </div>
      );
    }

    return (
      <section key={node.id} className="space-y-3">
        <p className={level === 0 ? "text-base font-semibold" : "text-sm font-semibold"}>
          {node.title}
        </p>
        <div className="space-y-3 border-l border-border/60 pl-4">
          {node.children?.map((child) => renderNode(child, level + 1))}
        </div>
      </section>
    );
  };

  if (!content) {
    return null;
  }

  return (
    <div className="grid w-full gap-4">
      {renderNode(content, 0)}
    </div>
  );
}
