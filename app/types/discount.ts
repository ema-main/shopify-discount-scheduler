export type DiscountType = "percentage" | "fixed_amount" | "free_shipping";
export type DiscountStatus = "scheduled" | "active" | "completed" | "cancelled";
export type AppliesTo = "all" | "collections" | "products";
export type MinimumRequirements = "none" | "amount" | "quantity";

export interface ScheduledDiscount {
  id: number;
  shop: string;
  discount_id: string | null;
  title: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  applies_to: AppliesTo;
  minimum_requirements: MinimumRequirements;
  minimum_value: number | null;
  usage_limit: number | null;
  one_per_customer: boolean;
  start_time: string;
  end_time: string;
  status: DiscountStatus;
  template_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface DiscountTemplate {
  id: number;
  shop: string;
  name: string;
  discount_type: DiscountType;
  discount_value: number;
  applies_to: AppliesTo;
  minimum_requirements: MinimumRequirements;
  minimum_value: number | null;
  usage_limit: number | null;
  one_per_customer: boolean;
  created_at: string;
}

export interface JobLog {
  id: number;
  scheduled_discount_id: number;
  action: string;
  status: string;
  message: string | null;
  executed_at: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  status: DiscountStatus;
  discount: ScheduledDiscount;
}
