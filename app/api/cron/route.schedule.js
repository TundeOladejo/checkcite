// app/api/cron/route.schedule.js

import monitorIssues from "@/lib/monitorIssues";

// Schedule the function to run every minute
export const config = {
  schedule: "*/1 * * * *", // Runs every 1 minute
};

// The scheduled function handler
const handler = async () => {
  try {
    await monitorIssues();
    console.log("Cron job executed successfully.");
  } catch (error) {
    console.error("Error executing cron job:", error);
  }
};

export default handler;
