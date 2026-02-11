import { useMemo } from "react";
import { Card, BlockStack, Text, Badge, Box } from "@shopify/polaris";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWithinInterval } from "date-fns";
import type { ScheduledDiscount } from "~/types/discount";

interface CalendarViewProps {
  discounts: ScheduledDiscount[];
  currentDate?: Date;
  onMonthChange?: (date: Date) => void;
}

function getStatusColor(status: string): string {
  switch (status) {
    case "scheduled":
      return "#91a7ff";
    case "active":
      return "#51cf66";
    case "completed":
      return "#adb5bd";
    case "cancelled":
      return "#ff6b6b";
    default:
      return "#868e96";
  }
}

export function CalendarView({
  discounts,
  currentDate = new Date(),
}: CalendarViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad the beginning to start on Sunday
  const startPadding = monthStart.getDay();
  const endPadding = 6 - monthEnd.getDay();

  const discountsByDay = useMemo(() => {
    const map = new Map<string, ScheduledDiscount[]>();

    for (const discount of discounts) {
      const start = parseISO(discount.start_time);
      const end = parseISO(discount.end_time);

      for (const day of days) {
        if (
          isSameDay(day, start) ||
          isSameDay(day, end) ||
          isWithinInterval(day, { start, end })
        ) {
          const key = format(day, "yyyy-MM-dd");
          const existing = map.get(key) || [];
          if (!existing.find((d) => d.id === discount.id)) {
            map.set(key, [...existing, discount]);
          }
        }
      }
    }

    return map;
  }, [discounts, days]);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">
          {format(currentDate, "MMMM yyyy")}
        </Text>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "1px",
            backgroundColor: "#e1e3e5",
            border: "1px solid #e1e3e5",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          {/* Week day headers */}
          {weekDays.map((day) => (
            <div
              key={day}
              style={{
                backgroundColor: "#f6f6f7",
                padding: "8px",
                textAlign: "center",
                fontWeight: 600,
                fontSize: "12px",
                color: "#6d7175",
              }}
            >
              {day}
            </div>
          ))}

          {/* Empty cells for padding at start */}
          {Array.from({ length: startPadding }).map((_, i) => (
            <div
              key={`start-pad-${i}`}
              style={{
                backgroundColor: "#fafbfb",
                minHeight: "80px",
              }}
            />
          ))}

          {/* Calendar days */}
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayDiscounts = discountsByDay.get(key) || [];
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={key}
                style={{
                  backgroundColor: isToday ? "#f0f5ff" : "#ffffff",
                  minHeight: "80px",
                  padding: "4px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? "#2c6ecb" : "#202223",
                    marginBottom: "4px",
                  }}
                >
                  {format(day, "d")}
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                    overflow: "hidden",
                  }}
                >
                  {dayDiscounts.slice(0, 3).map((discount) => (
                    <div
                      key={discount.id}
                      style={{
                        backgroundColor: getStatusColor(discount.status),
                        color: "#ffffff",
                        fontSize: "10px",
                        padding: "2px 4px",
                        borderRadius: "3px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={`${discount.title} (${discount.code})`}
                    >
                      {discount.code}
                    </div>
                  ))}
                  {dayDiscounts.length > 3 && (
                    <div
                      style={{
                        fontSize: "10px",
                        color: "#6d7175",
                        textAlign: "center",
                      }}
                    >
                      +{dayDiscounts.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Empty cells for padding at end */}
          {Array.from({ length: endPadding }).map((_, i) => (
            <div
              key={`end-pad-${i}`}
              style={{
                backgroundColor: "#fafbfb",
                minHeight: "80px",
              }}
            />
          ))}
        </div>

        {/* Legend */}
        <div
          style={{
            display: "flex",
            gap: "16px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {[
            { status: "scheduled", label: "Scheduled" },
            { status: "active", label: "Active" },
            { status: "completed", label: "Completed" },
            { status: "cancelled", label: "Cancelled" },
          ].map(({ status, label }) => (
            <div
              key={status}
              style={{ display: "flex", alignItems: "center", gap: "4px" }}
            >
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "3px",
                  backgroundColor: getStatusColor(status),
                }}
              />
              <Text variant="bodySm" as="span">
                {label}
              </Text>
            </div>
          ))}
        </div>
      </BlockStack>
    </Card>
  );
}
