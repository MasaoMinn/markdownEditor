

export interface MessageProps {
  role: 'user' | 'ai';
  content: string;
}

export default function Message({ role, content }: MessageProps) {
  return (
    <div className={`p-4 mb-4 rounded ${role === 'user' ?
      'bg-blue-100 justify-end' :
      'bg-gray-100'}`}>
      <p color="blue">{content}</p>
    </div>
  );
}