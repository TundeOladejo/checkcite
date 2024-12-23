// // app/api/cron/route.js
// import monitorIssues from "@/lib/monitorIssues";

// export const GET = async () => {
//   try {
//     await monitorIssues();
//     return new Response("Cron job executed successfully.", { status: 200 });
//   } catch (error) {
//     return new Response("Error executing cron job.", { status: 500 });
//   }
// };

// app/api/cron/route.js
import monitorIssues from "@/lib/monitorIssues";

export const GET = async (req) => {
  // Check the Authorization header
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await monitorIssues();
    return new Response("Cron job executed successfully.", { status: 200 });
  } catch (error) {
    console.error("Error executing cron job:", error);
    return new Response("Error executing cron job.", { status: 500 });
  }
};
