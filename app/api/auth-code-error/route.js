import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    error: 'The verification link is invalid or has expired. Please request a new one.',
  }, { status: 400 })
}
