"use client";
import { useState, useEffect } from "react"
export default function Crazy() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    setCount(count + 1)
  }, [count])
  return (
    <h1>{count}</h1>
  )
}