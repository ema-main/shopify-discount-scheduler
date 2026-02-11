/**
 * Background job scheduler for automatic discount activation/deactivation
 * 
 * In production, this would be run as:
 * - A cron job (every minute)
 * - A Shopify webhook handler
 * - A queue-based worker (Bull, etc.)
 * 
 * For MVP, we simulate this with a simple polling mechanism
 */

import {
  getUpcomingDiscounts,
  getExpiredActiveDiscounts,
  updateScheduledDiscountStatus,
  logJobExecution,
} from "~/lib/discounts.server";
import {
  createShopifyDiscount,
  deactivateShopifyDiscount,
} from "~/lib/shopify.server";

const POLL_INTERVAL_MS = 60000; // 1 minute

async function activateScheduledDiscounts(): Promise<void> {
  const discounts = getUpcomingDiscounts();
  
  for (const discount of discounts) {
    try {
      console.log(`[SCHEDULER] Activating discount: ${discount.title} (${discount.code})`);
      
      // Create and activate the discount in Shopify
      const shopifyDiscountId = await createShopifyDiscount(discount);
      
      // Update status in our database
      updateScheduledDiscountStatus(discount.id, "active", shopifyDiscountId);
      
      // Log the action
      logJobExecution(
        discount.id,
        "activate",
        "success",
        `Discount activated. Shopify ID: ${shopifyDiscountId}`
      );
      
      console.log(`[SCHEDULER] ✓ Activated: ${discount.title}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[SCHEDULER] ✗ Failed to activate ${discount.title}:`, message);
      
      logJobExecution(discount.id, "activate", "error", message);
    }
  }
}

async function deactivateExpiredDiscounts(): Promise<void> {
  const discounts = getExpiredActiveDiscounts();
  
  for (const discount of discounts) {
    try {
      console.log(`[SCHEDULER] Deactivating discount: ${discount.title} (${discount.code})`);
      
      if (discount.discount_id) {
        // Deactivate in Shopify
        await deactivateShopifyDiscount(discount.discount_id, discount.shop);
      }
      
      // Update status in our database
      updateScheduledDiscountStatus(discount.id, "completed");
      
      // Log the action
      logJobExecution(
        discount.id,
        "deactivate",
        "success",
        "Discount deactivated and marked as completed"
      );
      
      console.log(`[SCHEDULER] ✓ Deactivated: ${discount.title}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[SCHEDULER] ✗ Failed to deactivate ${discount.title}:`, message);
      
      logJobExecution(discount.id, "deactivate", "error", message);
    }
  }
}

export async function runSchedulerCycle(): Promise<{
  activated: number;
  deactivated: number;
}> {
  console.log(`[SCHEDULER] Running cycle at ${new Date().toISOString()}`);
  
  const upcomingBefore = getUpcomingDiscounts().length;
  const expiredBefore = getExpiredActiveDiscounts().length;
  
  await activateScheduledDiscounts();
  await deactivateExpiredDiscounts();
  
  const activated = upcomingBefore;
  const deactivated = expiredBefore;
  
  console.log(`[SCHEDULER] Cycle complete. Activated: ${activated}, Deactivated: ${deactivated}`);
  
  return { activated, deactivated };
}

// Standalone runner for development/testing
async function main(): Promise<void> {
  console.log("[SCHEDULER] Starting discount scheduler...");
  console.log(`[SCHEDULER] Poll interval: ${POLL_INTERVAL_MS}ms`);
  
  // Run immediately
  await runSchedulerCycle();
  
  // Then poll continuously
  setInterval(async () => {
    await runSchedulerCycle();
  }, POLL_INTERVAL_MS);
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
