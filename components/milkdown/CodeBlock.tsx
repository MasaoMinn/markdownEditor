import React, { useEffect, useRef, useState } from "react"
import { EditorView, basicSetup } from "codemirror"
import { EditorState } from "@codemirror/state"
import { javascript } from "@codemirror/lang-javascript"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

import { Copy, Play } from "lucide-react"
import { CodePreview } from "./CodePreview"

interface Props {
  code: string
  language: string
  filename: string

  onChange: (code: string) => void
  onFilenameChange: (name: string) => void
  onRun: () => void

  PreviewComponent?: React.ReactNode
}

export const CodeBlock: React.FC<Props> = ({
  code,
  language,
  filename,
  onChange,
  onFilenameChange,
  onRun,
  PreviewComponent
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)

  const [mode, setMode] = useState<"code" | "preview">("code")

  useEffect(() => {
    if (!editorRef.current) return

    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        javascript(),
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
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/50">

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

            <span className={mode === "code" ? "font-medium" : "text-muted-foreground"}>
              Code
            </span>

            <Switch
              checked={mode === "preview"}
              onCheckedChange={(v) =>
                setMode(v ? "preview" : "code")
              }
            />

            <span className={mode === "preview" ? "font-medium" : "text-muted-foreground"}>
              Preview
            </span>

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
            onClick={onRun}
          >
            <Play className="w-4 h-4" />
          </Button>

        </div>
      </div>

      {mode === "code" ? (
        <div ref={editorRef} className="p-2 text-sm" hidden={mode != 'code'} />
      ) : (
        <div className="p-4">
          {PreviewComponent ?? (
            <div className="text-sm text-muted-foreground">
              <CodePreview code={code} />
            </div>
          )}
        </div>
      )}

    </div>
  )
}