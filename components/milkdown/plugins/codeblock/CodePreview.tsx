import Image from "next/image"
import React, { useEffect } from "react"
import { HTMLAttributes } from "react"


export interface CodePreviewProps {
  type: 'picture' | 'table' | 'fallback'
  content: string
}

function CodePreview(props: CodePreviewProps) {
  console.log("Rendering CodePreview with props:", props.content)
  switch (props.type) {
    case 'picture':
      return <Image src={props.content} alt="Code output" width={0} height={0} sizes="100vw" style={{ width: '100%', height: 'auto' }} />
    case 'table':
      return (
        <div dangerouslySetInnerHTML={{ __html: props.content }} />
      )
    default:
      return (
        <div>{props.content}</div>
      )
  }
}
export function CodePreviewWrapper(props: CodePreviewProps & HTMLAttributes<HTMLDivElement>) {
  const { type, content, ...rest } = props
  return (
    <div {...rest} className="w-full h-auto">
      <CodePreview type={type} content={content} />
    </div>
  )
}
