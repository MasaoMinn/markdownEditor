// /app/api/[...path]/route.ts

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

async function handler(req: Request, { params }: { params: { path: string[] } }) {
  const path = params.path.join("/")

  const url = `${BASE_URL}/${path}`

  const method = req.method
  const headers = new Headers(req.headers)

  headers.set("Authorization", "Bearer YOUR_TOKEN")

  let body: unknown = undefined
  if (method !== "GET" && method !== "HEAD") {
    body = await req.text()
  }

  const res = await fetch(url, {
    method,
    headers,
    body,
  })

  const responseBody = await res.text()

  return new Response(responseBody, {
    status: res.status,
    headers: res.headers,
  })
}

// 支持所有方法
export { handler as GET, handler as POST, handler as PUT, handler as DELETE }