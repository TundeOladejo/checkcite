// app/api/cron/route.js
import monitorIssues from "@/lib/monitorIssues";
import { NextResponse } from 'next/server';

export const GET = async () => {
  try {
    await monitorIssues();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return new Response("Error executing cron job.", { status: 500 });
  }
};
