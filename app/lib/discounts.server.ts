import db from "~/db/schema";
import type {
  ScheduledDiscount,
  DiscountTemplate,
  JobLog,
  DiscountType,
  AppliesTo,
  MinimumRequirements,
  DiscountStatus,
} from "~/types/discount";

// ============== Scheduled Discounts ==============

export function getAllScheduledDiscounts(shop: string): ScheduledDiscount[] {
  const stmt = db.prepare(`
    SELECT * FROM scheduled_discounts 
    WHERE shop = ? 
    ORDER BY start_time ASC
  `);
  return stmt.all(shop) as ScheduledDiscount[];
}

export function getScheduledDiscountsByStatus(
  shop: string,
  status: DiscountStatus
): ScheduledDiscount[] {
  const stmt = db.prepare(`
    SELECT * FROM scheduled_discounts 
    WHERE shop = ? AND status = ?
    ORDER BY start_time ASC
  `);
  return stmt.all(shop, status) as ScheduledDiscount[];
}

export function getScheduledDiscount(
  id: number,
  shop: string
): ScheduledDiscount | undefined {
  const stmt = db.prepare(`
    SELECT * FROM scheduled_discounts 
    WHERE id = ? AND shop = ?
  `);
  return stmt.get(id, shop) as ScheduledDiscount | undefined;
}

export function getUpcomingDiscounts(): ScheduledDiscount[] {
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    SELECT * FROM scheduled_discounts 
    WHERE status = 'scheduled' AND start_time <= ?
    ORDER BY start_time ASC
  `);
  return stmt.all(now) as ScheduledDiscount[];
}

export function getExpiredActiveDiscounts(): ScheduledDiscount[] {
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    SELECT * FROM scheduled_discounts 
    WHERE status = 'active' AND end_time <= ?
    ORDER BY end_time ASC
  `);
  return stmt.all(now) as ScheduledDiscount[];
}

export interface CreateScheduledDiscountInput {
  shop: string;
  title: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  applies_to?: AppliesTo;
  minimum_requirements?: MinimumRequirements;
  minimum_value?: number | null;
  usage_limit?: number | null;
  one_per_customer?: boolean;
  start_time: string;
  end_time: string;
  template_id?: number | null;
}

export function createScheduledDiscount(
  input: CreateScheduledDiscountInput
): number {
  const stmt = db.prepare(`
    INSERT INTO scheduled_discounts (
      shop, title, code, discount_type, discount_value,
      applies_to, minimum_requirements, minimum_value,
      usage_limit, one_per_customer, start_time, end_time, template_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    input.shop,
    input.title,
    input.code,
    input.discount_type,
    input.discount_value,
    input.applies_to || "all",
    input.minimum_requirements || "none",
    input.minimum_value || null,
    input.usage_limit || null,
    input.one_per_customer ? 1 : 0,
    input.start_time,
    input.end_time,
    input.template_id || null
  );

  return result.lastInsertRowid as number;
}

export function updateScheduledDiscountStatus(
  id: number,
  status: DiscountStatus,
  discountId?: string
): void {
  const stmt = db.prepare(`
    UPDATE scheduled_discounts 
    SET status = ?, discount_id = COALESCE(?, discount_id), updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  stmt.run(status, discountId || null, id);
}

export function deleteScheduledDiscount(id: number, shop: string): void {
  const stmt = db.prepare(`
    DELETE FROM scheduled_discounts 
    WHERE id = ? AND shop = ?
  `);
  stmt.run(id, shop);
}

// ============== Templates ==============

export function getAllTemplates(shop: string): DiscountTemplate[] {
  const stmt = db.prepare(`
    SELECT * FROM discount_templates 
    WHERE shop = ? 
    ORDER BY name ASC
  `);
  return stmt.all(shop) as DiscountTemplate[];
}

export function getTemplate(
  id: number,
  shop: string
): DiscountTemplate | undefined {
  const stmt = db.prepare(`
    SELECT * FROM discount_templates 
    WHERE id = ? AND shop = ?
  `);
  return stmt.get(id, shop) as DiscountTemplate | undefined;
}

export interface CreateTemplateInput {
  shop: string;
  name: string;
  discount_type: DiscountType;
  discount_value: number;
  applies_to?: AppliesTo;
  minimum_requirements?: MinimumRequirements;
  minimum_value?: number | null;
  usage_limit?: number | null;
  one_per_customer?: boolean;
}

export function createTemplate(input: CreateTemplateInput): number {
  const stmt = db.prepare(`
    INSERT INTO discount_templates (
      shop, name, discount_type, discount_value,
      applies_to, minimum_requirements, minimum_value,
      usage_limit, one_per_customer
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    input.shop,
    input.name,
    input.discount_type,
    input.discount_value,
    input.applies_to || "all",
    input.minimum_requirements || "none",
    input.minimum_value || null,
    input.usage_limit || null,
    input.one_per_customer ? 1 : 0
  );

  return result.lastInsertRowid as number;
}

export function deleteTemplate(id: number, shop: string): void {
  const stmt = db.prepare(`
    DELETE FROM discount_templates 
    WHERE id = ? AND shop = ?
  `);
  stmt.run(id, shop);
}

// ============== Job Logs ==============

export function logJobExecution(
  scheduledDiscountId: number,
  action: string,
  status: string,
  message?: string
): void {
  const stmt = db.prepare(`
    INSERT INTO job_logs (scheduled_discount_id, action, status, message)
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(scheduledDiscountId, action, status, message || null);
}

export function getJobLogs(scheduledDiscountId: number): JobLog[] {
  const stmt = db.prepare(`
    SELECT * FROM job_logs 
    WHERE scheduled_discount_id = ?
    ORDER BY executed_at DESC
  `);
  return stmt.all(scheduledDiscountId) as JobLog[];
}

export function getRecentJobLogs(limit: number = 50): JobLog[] {
  const stmt = db.prepare(`
    SELECT * FROM job_logs 
    ORDER BY executed_at DESC
    LIMIT ?
  `);
  return stmt.all(limit) as JobLog[];
}
