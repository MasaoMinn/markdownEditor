"use client"

import { useState } from "react"
import EditorPage from "./editor/page"
import { Button } from "@/components/ui/button"
import InputForm from "@/components/preselect/InputForm"

export default function Home() {
  const [status, setStatus] = useState<'template' | 'outline' | 'document'>('template')

  return (
    <div className="h-screen w-screen overflow-hidden scrollbar-hide">
      {status === 'template' && <InputForm />}
      {status != 'template' && <EditorPage />}
    </div >
  )
}