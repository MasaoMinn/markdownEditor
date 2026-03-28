import React, { useEffect, useRef, useState } from "react"
import { EditorView, basicSetup } from "codemirror"
import { EditorState } from "@codemirror/state"
import { javascript } from "@codemirror/lang-javascript"

import { Button } from "@/components/ui/button"

import { Check, Code, Copy, Loader, Play, RotateCcw, TextCursorInput } from "lucide-react"
import { CodePreviewWrapper } from "./CodePreview"
import { CodeResponse } from "@/app/api/code/route"
import { useSelectedTextStore } from "@/app/store/selectedTextStore"
// import { oneDark } from "@codemirror/theme-one-dark"

interface CodeBlockProps {
  code: string
  language: string
  blockIndex: number | null
  onChange: (code: string) => void
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
  blockIndex,
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const latestCodeRef = useRef(code)
  const onChangeRef = useRef(onChange)
  const { addSelection } = useSelectedTextStore()
  const [previewContent, setPreviewContent] = useState<CodeResponse | null>(null) //preview内容(返回的数据)
  const [mode, setMode] = useState<string>("code") //组件状态
  const [copied, setCopied] = useState(false)
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const iconButtonHoverClass = "transition-colors !hover:bg-primary/15 !hover:text-primary dark:!hover:bg-primary/25 dark:!hover:text-primary-foreground"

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
    latestCodeRef.current = code
  }, [code])

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (!editorRef.current) return

    const state = EditorState.create({
      doc: latestCodeRef.current,
      extensions: [
        basicSetup,
        javascript(),
        // oneDark,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const value = update.state.doc.toString()
            onChangeRef.current(value)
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

  useEffect(() => {
    const view = viewRef.current
    if (!view || mode !== "code") return

    const current = view.state.doc.toString()
    if (current === code) return

    view.dispatch({
      changes: {
        from: 0,
        to: current.length,
        insert: code,
      },
    })
  }, [code, mode])

  useEffect(() => {
    return () => {
      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    const text = viewRef.current?.state.doc.toString() ?? ""
    await navigator.clipboard.writeText(text)
    setCopied(true)
    if (copiedTimeoutRef.current) {
      clearTimeout(copiedTimeoutRef.current)
    }
    copiedTimeoutRef.current = setTimeout(() => {
      setCopied(false)
    }, 3000)
  }

  const handleAddToContext = () => {
    const text = viewRef.current?.state.doc.toString() ?? code
    if (!text.trim()) return
    const index = blockIndex ?? 0
    if (index <= 0) return

    addSelection(text, 0, text.length, index, index)
  }

  return (
    <div className="group relative rounded-lg border overflow-hidden">

      {/* toolbar */}
      <div className="pointer-events-none absolute right-2 top-2 z-20 rounded-md border bg-background/95 p-1 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <div className="flex items-center gap-1" title={language}>

          {mode === 'code' && <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            title={copied ? "Copied" : "Copy"}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </Button>}

          <Button
            variant="ghost"
            size="icon"
            onClick={handleAddToContext}
            title="Add to context"
            className={iconButtonHoverClass}
          >
            <TextCursorInput className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={run}
            title="Run"
            className={iconButtonHoverClass}
          >
            {mode === "code" && <Play className="w-4 h-4" />}
            {mode === "loading" && <Loader className="w-4 h-4 animate-spin" />}
            {(mode === "preview" || mode === "fallback") && <RotateCcw className="w-4 h-4" />}
            {/* {mode} */}
          </Button>

          {(mode === "preview" || mode === "fallback") && <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setMode('code')
            }}
            className={iconButtonHoverClass}
          >
            <Code className="w-4 h-4 bg-muted/80" />
          </Button>}
        </div>
      </div>

      {mode === "code" ? (
        <div ref={editorRef} className="p-2 pt-12 text-sm" hidden={mode != 'code'} />
      ) : (
        <div className="p-4 pt-12">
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
