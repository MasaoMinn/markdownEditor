"use client"

import { lazy, Suspense } from "react"
import { useGlobalStatusStore } from "@/app/store/routerStore"
import { Loader } from "lucide-react"

const InputForm = lazy(() => import("@/components/preselect/InputForm"))


export default function Home() {
  const { status } = useGlobalStatusStore()

  return (
    <div className="h-screen w-screen overflow-auto">
      {status === 'fine' && (
        <Suspense
          fallback={
            <Loader />
          }
        >
          <InputForm />
        </Suspense>
      )}
    </div >
  )
}
