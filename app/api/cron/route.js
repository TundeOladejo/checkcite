// app/api/cron/route.js
import monitorIssues from "@/lib/monitorIssues";

export const GET = async () => {
  try {
    await monitorIssues();
    return new Response("Cron job executed successfully.", { status: 200 });
  } catch (error) {
    return new Response("Error executing cron job.", { status: 500 });
  }
};
