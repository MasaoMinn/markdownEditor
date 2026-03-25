import { NextRequest, NextResponse } from "next/server";


export function GET(req: NextRequest) {
  return NextResponse.json({
    message: "success",
    data: ['item1', 'item2', 'item3']
  })
}