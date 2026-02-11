import { json } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { runSchedulerCycle } from "~/jobs/scheduler";
import { getRecentJobLogs } from "~/lib/discounts.server";

/**
 * API endpoint to trigger the scheduler manually or view logs
 * 
 * GET /api/scheduler - Get recent job logs
 * POST /api/scheduler - Run scheduler cycle
 */

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const limit = parseInt(url.searchParams.get("limit") || "50");
  
  const logs = getRecentJobLogs(limit);
  
  return json({
    logs,
    timestamp: new Date().toISOString(),
  });
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const result = await runSchedulerCycle();
    
    return json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return json({ error: message }, { status: 500 });
  }
}
