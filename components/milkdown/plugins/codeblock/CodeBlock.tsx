import React, { useEffect, useRef, useState } from "react"
import { EditorView, basicSetup } from "codemirror"
import { EditorState } from "@codemirror/state"
import { javascript } from "@codemirror/lang-javascript"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { Code, Copy, Loader, Play, RotateCcw } from "lucide-react"
import { CodePreviewWrapper } from "./CodePreview"
import { url } from "inspector/promises"
import { CodeResponse } from "@/app/api/code/route"
// import { oneDark } from "@codemirror/theme-one-dark"

interface Props {
  code: string
  language: string
  filename: string

  onChange: (code: string) => void
  onFilenameChange: (name: string) => void
}

export const CodeBlock: React.FC<Props> = ({
  code,
  language,
  filename,
  onChange,
  onFilenameChange,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [previewContent, setPreviewContent] = useState<CodeResponse | null>(null) //preview内容(返回的数据)
  const [mode, setMode] = useState<"code" | "loading" | "fallback" | "preview">("code") //组件状态

  async function run() {
    setMode("loading")
    await fetch("/api/code", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        code
      })
    }).then(async (res) => {
      const data = await res.json()
      setPreviewContent(data)
      console.log("Preview content:", data)
      setMode("preview")
    }).catch((err) => {
      setPreviewContent(err.message)
      setMode("fallback")
    })
  }

  useEffect(() => {
    if (!editorRef.current) return

    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        javascript(),
        // oneDark,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const value = update.state.doc.toString()
            onChange(value)
          }
        })
      ]
    })

    viewRef.current = new EditorView({
      state,
      parent: editorRef.current
    })

    return () => viewRef.current?.destroy()
  }, [mode])

  const handleCopy = async () => {
    const text = viewRef.current?.state.doc.toString() ?? ""
    await navigator.clipboard.writeText(text)
  }

  return (
    <div className="rounded-lg border bg-muted/40 overflow-hidden">

      {/* toolbar */}
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/80">

        {/* 左侧 文件名 */}
        <Input
          value={filename}
          onChange={(e) => onFilenameChange(e.target.value)}
          className="w-40 h-7 text-xs font-mono pl-2"
        />

        {/* 右侧操作区 */}
        <div className="flex items-center gap-2">

          {/* Code / Preview toggle */}
          <div className="flex items-center gap-2 text-xs">
            <span>{mode}</span>

          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
          >
            <Copy className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={run}
          >
            {mode === "code" && <Play className="w-4 h-4" />}
            {mode === "loading" && <Loader className="w-4 h-4" />}
            {(mode === "preview" || mode === "fallback") && <RotateCcw className="w-4 h-4" />}
            {/* {mode} */}
          </Button>

          {(mode === "preview" || mode === "fallback") && <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setMode('code')
            }}
          >
            <Code className="w-4 h-4" />
          </Button>}

        </div>
      </div>

      {mode === "code" ? (
        <div ref={editorRef} className="p-2 text-sm" hidden={mode != 'code'} />
      ) : (
        <div className="p-4">
          {previewContent && (
            <div className="text-sm text-muted-foreground">
              <CodePreviewWrapper type={previewContent.type} content={previewContent.content} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}