import { NextRequest, NextResponse } from "next/server";


export function GET(req: NextRequest) {
  return NextResponse.json({
    message: "success",
    data: [
      {
        id: '0',
        name: 'item1'
      },
      {
        id: '2',
        name: 'item2'
      }
    ]
  })
}