import { json, redirect } from "@remix-run/node";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData, useSubmit, useNavigation } from "@remix-run/react";
import { useState } from "react";
import {
  Page,
  Layout,
  BlockStack,
  Tabs,
  Banner,
} from "@shopify/polaris";
import { DiscountForm, type DiscountFormData } from "~/components/DiscountForm";
import { DiscountList } from "~/components/DiscountList";
import { CalendarView } from "~/components/CalendarView";
import {
  getAllScheduledDiscounts,
  getScheduledDiscountsByStatus,
  createScheduledDiscount,
  updateScheduledDiscountStatus,
  deleteScheduledDiscount,
  getAllTemplates,
} from "~/lib/discounts.server";
import type { DiscountType, AppliesTo, MinimumRequirements } from "~/types/discount";

// Mock shop for development - in production, this comes from Shopify session
const MOCK_SHOP = "example-shop.myshopify.com";

export async function loader({ request }: LoaderFunctionArgs) {
  const shop = MOCK_SHOP;

  const allDiscounts = getAllScheduledDiscounts(shop);
  const scheduledDiscounts = getScheduledDiscountsByStatus(shop, "scheduled");
  const activeDiscounts = getScheduledDiscountsByStatus(shop, "active");
  const completedDiscounts = getScheduledDiscountsByStatus(shop, "completed");
  const templates = getAllTemplates(shop);

  return json({
    allDiscounts,
    scheduledDiscounts,
    activeDiscounts,
    completedDiscounts,
    templates,
  });
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const shop = MOCK_SHOP;

  if (intent === "create") {
    const title = formData.get("title") as string;
    const code = formData.get("code") as string;
    const discountType = formData.get("discountType") as DiscountType;
    const discountValue = parseFloat(formData.get("discountValue") as string);
    const appliesTo = formData.get("appliesTo") as AppliesTo;
    const minimumRequirements = formData.get("minimumRequirements") as MinimumRequirements;
    const minimumValue = formData.get("minimumValue")
      ? parseFloat(formData.get("minimumValue") as string)
      : null;
    const usageLimit = formData.get("usageLimit")
      ? parseInt(formData.get("usageLimit") as string)
      : null;
    const onePerCustomer = formData.get("onePerCustomer") === "true";
    const startTime = formData.get("startTime") as string;
    const endTime = formData.get("endTime") as string;
    const templateId = formData.get("templateId")
      ? parseInt(formData.get("templateId") as string)
      : null;

    // Validate required fields
    if (!title || !code || !discountValue || !startTime || !endTime) {
      return json({ error: "Missing required fields" }, { status: 400 });
    }

    // Convert datetime-local to ISO string
    const startISO = new Date(startTime).toISOString();
    const endISO = new Date(endTime).toISOString();

    createScheduledDiscount({
      shop,
      title,
      code,
      discount_type: discountType,
      discount_value: discountValue,
      applies_to: appliesTo,
      minimum_requirements: minimumRequirements,
      minimum_value: minimumValue,
      usage_limit: usageLimit,
      one_per_customer: onePerCustomer,
      start_time: startISO,
      end_time: endISO,
      template_id: templateId,
    });

    return json({ success: true });
  }

  if (intent === "cancel") {
    const id = parseInt(formData.get("id") as string);
    updateScheduledDiscountStatus(id, "cancelled");
    return json({ success: true });
  }

  if (intent === "delete") {
    const id = parseInt(formData.get("id") as string);
    deleteScheduledDiscount(id, shop);
    return json({ success: true });
  }

  return json({ error: "Unknown action" }, { status: 400 });
}

export default function DiscountsPage() {
  const {
    allDiscounts,
    scheduledDiscounts,
    activeDiscounts,
    completedDiscounts,
    templates,
  } = useLoaderData<typeof loader>();

  const submit = useSubmit();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const [selectedTab, setSelectedTab] = useState(0);
  const [showForm, setShowForm] = useState(false);

  const handleCreateDiscount = (data: DiscountFormData) => {
    const formData = new FormData();
    formData.append("intent", "create");
    formData.append("title", data.title);
    formData.append("code", data.code);
    formData.append("discountType", data.discountType);
    formData.append("discountValue", data.discountValue);
    formData.append("appliesTo", data.appliesTo);
    formData.append("minimumRequirements", data.minimumRequirements);
    formData.append("minimumValue", data.minimumValue);
    formData.append("usageLimit", data.usageLimit);
    formData.append("onePerCustomer", data.onePerCustomer.toString());
    formData.append("startTime", data.startTime);
    formData.append("endTime", data.endTime);
    if (data.templateId) {
      formData.append("templateId", data.templateId.toString());
    }

    submit(formData, { method: "post" });
    setShowForm(false);
  };

  const handleCancelDiscount = (id: number) => {
    const formData = new FormData();
    formData.append("intent", "cancel");
    formData.append("id", id.toString());
    submit(formData, { method: "post" });
  };

  const handleDeleteDiscount = (id: number) => {
    const formData = new FormData();
    formData.append("intent", "delete");
    formData.append("id", id.toString());
    submit(formData, { method: "post" });
  };

  const tabs = [
    {
      id: "upcoming",
      content: `Scheduled (${scheduledDiscounts.length})`,
      panelID: "upcoming-panel",
    },
    {
      id: "active",
      content: `Active (${activeDiscounts.length})`,
      panelID: "active-panel",
    },
    {
      id: "completed",
      content: `Past (${completedDiscounts.length})`,
      panelID: "completed-panel",
    },
    {
      id: "calendar",
      content: "Calendar",
      panelID: "calendar-panel",
    },
  ];

  return (
    <Page
      title="Discount Scheduler"
      subtitle="Schedule discounts to automatically activate and deactivate"
      primaryAction={{
        content: showForm ? "Hide Form" : "Schedule Discount",
        onAction: () => setShowForm(!showForm),
      }}
      secondaryActions={[
        {
          content: "Manage Templates",
          url: "/templates",
        },
      ]}
    >
      <Layout>
        {showForm && (
          <Layout.Section>
            <DiscountForm
              templates={templates}
              onSubmit={handleCreateDiscount}
              onCancel={() => setShowForm(false)}
              loading={isSubmitting}
            />
          </Layout.Section>
        )}

        <Layout.Section>
          <BlockStack gap="400">
            <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
              {selectedTab === 0 && (
                <div style={{ marginTop: "16px" }}>
                  <DiscountList
                    discounts={scheduledDiscounts}
                    title="Upcoming Discounts"
                    emptyMessage="No scheduled discounts. Create one to get started!"
                    onCancel={handleCancelDiscount}
                  />
                </div>
              )}

              {selectedTab === 1 && (
                <div style={{ marginTop: "16px" }}>
                  <DiscountList
                    discounts={activeDiscounts}
                    title="Active Discounts"
                    emptyMessage="No active discounts right now."
                  />
                </div>
              )}

              {selectedTab === 2 && (
                <div style={{ marginTop: "16px" }}>
                  <DiscountList
                    discounts={completedDiscounts}
                    title="Past Discounts"
                    emptyMessage="No completed discounts yet."
                    onDelete={handleDeleteDiscount}
                  />
                </div>
              )}

              {selectedTab === 3 && (
                <div style={{ marginTop: "16px" }}>
                  <CalendarView discounts={allDiscounts} />
                </div>
              )}
            </Tabs>
          </BlockStack>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <Banner tone="info">
            <p>
              Discounts will automatically activate at their scheduled start
              time and deactivate at end time. Run the scheduler job to process
              pending discounts.
            </p>
          </Banner>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
