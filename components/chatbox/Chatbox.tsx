import Message from "./Message";

export default function Chatbox() {
  return (
    <div
      className="border border-gray-300 p-4 h-screen w-full overflow-x-hidden overflow-y-auto break-words"
      style={{ boxSizing: 'border-box' }}
    >
      <h1>Chatbox</h1>
      <p>{'这是一段超长的测试文本用来验证水平超出自动换行的效果'.repeat(20)}</p>
      {Array.from({ length: 50 }).map((_, i) => (
        <Message key={i} role={i % 2 === 0 ? 'user' : 'ai'} content={`测试竖直滚动的内容 ${i + 1}`} />
      ))}
    </div>
  );
}