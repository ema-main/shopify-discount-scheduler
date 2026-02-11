import {
  Card,
  ResourceList,
  ResourceItem,
  Text,
  Badge,
  BlockStack,
  InlineStack,
  Button,
  EmptyState,
} from "@shopify/polaris";
import { format, parseISO, isPast, isFuture } from "date-fns";
import type { ScheduledDiscount, DiscountStatus } from "~/types/discount";

interface DiscountListProps {
  discounts: ScheduledDiscount[];
  title: string;
  emptyMessage?: string;
  onDelete?: (id: number) => void;
  onCancel?: (id: number) => void;
}

function getStatusBadge(status: DiscountStatus) {
  switch (status) {
    case "scheduled":
      return <Badge tone="info">Scheduled</Badge>;
    case "active":
      return <Badge tone="success">Active</Badge>;
    case "completed":
      return <Badge>Completed</Badge>;
    case "cancelled":
      return <Badge tone="critical">Cancelled</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

function formatDiscountValue(discount: ScheduledDiscount): string {
  if (discount.discount_type === "percentage") {
    return `${discount.discount_value}% off`;
  } else if (discount.discount_type === "fixed_amount") {
    return `$${discount.discount_value} off`;
  } else if (discount.discount_type === "free_shipping") {
    return "Free shipping";
  }
  return "";
}

function formatDateTime(isoString: string): string {
  try {
    return format(parseISO(isoString), "MMM d, yyyy h:mm a");
  } catch {
    return isoString;
  }
}

export function DiscountList({
  discounts,
  title,
  emptyMessage = "No discounts found",
  onDelete,
  onCancel,
}: DiscountListProps) {
  if (discounts.length === 0) {
    return (
      <Card>
        <EmptyState heading={title} image="">
          <p>{emptyMessage}</p>
        </EmptyState>
      </Card>
    );
  }

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">
          {title} ({discounts.length})
        </Text>
        <ResourceList
          resourceName={{ singular: "discount", plural: "discounts" }}
          items={discounts}
          renderItem={(discount) => {
            const { id, title, code, status, start_time, end_time } = discount;

            return (
              <ResourceItem
                id={id.toString()}
                accessibilityLabel={`View details for ${title}`}
                onClick={() => {}}
              >
                <InlineStack align="space-between" blockAlign="center">
                  <BlockStack gap="100">
                    <InlineStack gap="200" align="start" blockAlign="center">
                      <Text variant="bodyMd" fontWeight="bold" as="span">
                        {title}
                      </Text>
                      {getStatusBadge(status)}
                    </InlineStack>
                    <Text variant="bodySm" as="p" tone="subdued">
                      Code: <strong>{code}</strong> • {formatDiscountValue(discount)}
                    </Text>
                    <Text variant="bodySm" as="p" tone="subdued">
                      {formatDateTime(start_time)} → {formatDateTime(end_time)}
                    </Text>
                  </BlockStack>
                  <InlineStack gap="200">
                    {status === "scheduled" && onCancel && (
                      <Button
                        size="slim"
                        tone="critical"
                        onClick={() => onCancel(id)}
                      >
                        Cancel
                      </Button>
                    )}
                    {(status === "completed" || status === "cancelled") &&
                      onDelete && (
                        <Button
                          size="slim"
                          tone="critical"
                          onClick={() => onDelete(id)}
                        >
                          Delete
                        </Button>
                      )}
                  </InlineStack>
                </InlineStack>
              </ResourceItem>
            );
          }}
        />
      </BlockStack>
    </Card>
  );
}
