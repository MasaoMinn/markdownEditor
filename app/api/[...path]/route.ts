// /app/api/[...path]/route.ts

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL // 你的 FastAPI 地址

const ALLOWED_PREFIX = "api"

const ALLOWED_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH"]

async function handler(
  req: Request,
  { params }: { params: { path: string[] } }
) {
  const path = params.path.join("/")
  if (!path.startsWith(ALLOWED_PREFIX)) {
    return new Response("Forbidden", { status: 403 })
  }
  if (!ALLOWED_METHODS.includes(req.method)) {
    return new Response("Method Not Allowed", { status: 405 })
  }
  const incomingUrl = new URL(req.url)
  const targetUrl = new URL(`${BASE_URL}/${path}`)

  incomingUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value)
  })
  const headers = new Headers(req.headers)
  headers.set("Authorization", "Bearer YOUR_TOKEN")
  headers.delete("host")
  let body: BodyInit | undefined = undefined

  if (req.method !== "GET" && req.method !== "HEAD") {
    const buffer = await req.arrayBuffer()
    body = buffer.byteLength > 0 ? buffer : undefined
  }
  const res = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  })
  const resHeaders = new Headers(res.headers)

  return new Response(res.body, {
    status: res.status,
    headers: resHeaders,
  })
}
export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as DELETE,
  handler as PATCH,
  handler as OPTIONS,
}