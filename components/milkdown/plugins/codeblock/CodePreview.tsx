import Image from "next/image"
import { HTMLAttributes } from "react"


export interface CodePreviewProps {
  type: 'picture' | 'fallback'
  content: string
}

function CodePreview(props: CodePreviewProps) {
  console.log("Rendering CodePreview with props:", props.content)
  if (props.type === 'picture') {
    return <Image src={props.content} alt="Code output" width={0} height={0} sizes="100vw" style={{ width: '100%', height: 'auto' }} />
  }
  return (
    <div>{props.content}</div>
  )
}
export function CodePreviewWrapper(props: CodePreviewProps & HTMLAttributes<HTMLDivElement>) {
  const { type, content, ...rest } = props
  return (
    <div {...rest} className="w-full h-auto">
      <CodePreview type={type} content={content} />
    </div>
  )
}