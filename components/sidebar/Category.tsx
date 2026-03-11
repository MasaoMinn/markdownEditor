import { useMarkdownStore } from "@/app/store/markdownStore";

export default function Category() {
  const content = useMarkdownStore((state) => state.content);

  const getHeadings = () => {
    if (!content || !content.content) return [];
    return content.content.filter((node) => node.type === 'heading');
  };

  const headings = getHeadings();

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold mb-3">Headings</h3>
      {headings.length === 0 ? (
        <p className="text-xs text-gray-500">No headings found</p>
      ) : (
        <ul className="space-y-1">
          {headings.map((heading, index) => {
            const level = heading.attrs!.level;
            const text = heading.content?.[0]?.text || '';
            const indent = (level - 1) * 12;

            return (
              <li key={index} style={{ marginLeft: `${indent}px` }}>
                <span className="text-xs text-gray-700 hover:text-blue-600 cursor-pointer">
                  {text}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}