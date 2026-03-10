

export interface MessageProps {
  role: 'user' | 'ai';
  content: string;
}

export default function Message({ role, content }: MessageProps) {
  return (
    <div className="flex w-full mb-4">
      <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
        <div className={`p-4 rounded text-black w-[80%] ${role === 'user' ?
          'bg-green-100' :
          'bg-blue-100'}`}>
          <p>{content}</p>
        </div>
      </div>
    </div>
  );
}