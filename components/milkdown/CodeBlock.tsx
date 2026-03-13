import React, { useEffect, useRef } from "react"
import { EditorView } from "@codemirror/view"
import { EditorState } from "@codemirror/state"
import { javascript } from "@codemirror/lang-javascript"
import { basicSetup } from "codemirror"

export interface CodeBlockProps {
  code: string
  onRun: (code: string) => void
  onChange: (code: string) => void
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  onRun,
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)

  useEffect(() => {
    if (!editorRef.current) return

    const startState = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        javascript(),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const newCode = update.state.doc.toString()
            onChange(newCode)
          }
        }),
      ],
    })

    viewRef.current = new EditorView({
      state: startState,
      parent: editorRef.current,
    })

    return () => {
      viewRef.current?.destroy()
    }
  }, [])

  const handleRun = () => {
    const code = viewRef.current?.state.doc.toString() ?? ""
    onRun(code)
  }

  return (
    <div className="codeblock">
      <div className="codeblock-toolbar">
        <span>JavaScript</span>

        <button onClick={handleRun}>Run</button>
      </div>

      <div ref={editorRef} className="codeblock-editor" />

      <div className="codeblock-output">
        Output area
      </div>
    </div>
  )
}