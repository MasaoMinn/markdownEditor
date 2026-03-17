

export interface CodePreviewProps {
  code: string

}

export function CodePreview(props: CodePreviewProps) {
  return (
    <div>{props.code}</div>
  )
}