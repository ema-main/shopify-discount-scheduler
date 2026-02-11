import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData, useSubmit, useNavigation } from "@remix-run/react";
import { useState } from "react";
import {
  Page,
  Layout,
  Card,
  ResourceList,
  ResourceItem,
  Text,
  BlockStack,
  InlineStack,
  Button,
  EmptyState,
  Badge,
} from "@shopify/polaris";
import { TemplateForm, type TemplateFormData } from "~/components/TemplateForm";
import {
  getAllTemplates,
  createTemplate,
  deleteTemplate,
} from "~/lib/discounts.server";
import type { DiscountType, AppliesTo, MinimumRequirements, DiscountTemplate } from "~/types/discount";

const MOCK_SHOP = "example-shop.myshopify.com";

export async function loader({ request }: LoaderFunctionArgs) {
  const templates = getAllTemplates(MOCK_SHOP);
  return json({ templates });
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const shop = MOCK_SHOP;

  if (intent === "create") {
    const name = formData.get("name") as string;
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

    if (!name || !discountValue) {
      return json({ error: "Missing required fields" }, { status: 400 });
    }

    createTemplate({
      shop,
      name,
      discount_type: discountType,
      discount_value: discountValue,
      applies_to: appliesTo,
      minimum_requirements: minimumRequirements,
      minimum_value: minimumValue,
      usage_limit: usageLimit,
      one_per_customer: onePerCustomer,
    });

    return json({ success: true });
  }

  if (intent === "delete") {
    const id = parseInt(formData.get("id") as string);
    deleteTemplate(id, shop);
    return json({ success: true });
  }

  return json({ error: "Unknown action" }, { status: 400 });
}

function formatTemplateValue(template: DiscountTemplate): string {
  if (template.discount_type === "percentage") {
    return `${template.discount_value}% off`;
  } else if (template.discount_type === "fixed_amount") {
    return `$${template.discount_value} off`;
  } else if (template.discount_type === "free_shipping") {
    return "Free shipping";
  }
  return "";
}

export default function TemplatesPage() {
  const { templates } = useLoaderData<typeof loader>();
  const submit = useSubmit();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const [showForm, setShowForm] = useState(false);

  const handleCreateTemplate = (data: TemplateFormData) => {
    const formData = new FormData();
    formData.append("intent", "create");
    formData.append("name", data.name);
    formData.append("discountType", data.discountType);
    formData.append("discountValue", data.discountValue);
    formData.append("appliesTo", data.appliesTo);
    formData.append("minimumRequirements", data.minimumRequirements);
    formData.append("minimumValue", data.minimumValue);
    formData.append("usageLimit", data.usageLimit);
    formData.append("onePerCustomer", data.onePerCustomer.toString());

    submit(formData, { method: "post" });
    setShowForm(false);
  };

  const handleDeleteTemplate = (id: number) => {
    const formData = new FormData();
    formData.append("intent", "delete");
    formData.append("id", id.toString());
    submit(formData, { method: "post" });
  };

  return (
    <Page
      title="Discount Templates"
      subtitle="Save common discount configurations for quick reuse"
      backAction={{ content: "Discounts", url: "/discounts" }}
      primaryAction={{
        content: showForm ? "Hide Form" : "Create Template",
        onAction: () => setShowForm(!showForm),
      }}
    >
      <Layout>
        {showForm && (
          <Layout.Section>
            <TemplateForm
              onSubmit={handleCreateTemplate}
              onCancel={() => setShowForm(false)}
              loading={isSubmitting}
            />
          </Layout.Section>
        )}

        <Layout.Section>
          {templates.length === 0 ? (
            <Card>
              <EmptyState
                heading="No templates yet"
                action={{
                  content: "Create Template",
                  onAction: () => setShowForm(true),
                }}
                image=""
              >
                <p>
                  Create templates to quickly schedule discounts with your
                  common configurations.
                </p>
              </EmptyState>
            </Card>
          ) : (
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">
                  Your Templates ({templates.length})
                </Text>
                <ResourceList
                  resourceName={{ singular: "template", plural: "templates" }}
                  items={templates}
                  renderItem={(template) => {
                    const { id, name, discount_type, one_per_customer, usage_limit } = template;

                    return (
                      <ResourceItem
                        id={id.toString()}
                        accessibilityLabel={`View details for ${name}`}
                        onClick={() => {}}
                      >
                        <InlineStack align="space-between" blockAlign="center">
                          <BlockStack gap="100">
                            <Text variant="bodyMd" fontWeight="bold" as="span">
                              {name}
                            </Text>
                            <InlineStack gap="200">
                              <Badge>{formatTemplateValue(template)}</Badge>
                              {one_per_customer && (
                                <Badge tone="info">One per customer</Badge>
                              )}
                              {usage_limit && (
                                <Badge>{`Limit: ${usage_limit}`}</Badge>
                              )}
                            </InlineStack>
                          </BlockStack>
                          <Button
                            size="slim"
                            tone="critical"
                            onClick={() => handleDeleteTemplate(id)}
                          >
                            Delete
                          </Button>
                        </InlineStack>
                      </ResourceItem>
                    );
                  }}
                />
              </BlockStack>
            </Card>
          )}
        </Layout.Section>
      </Layout>
    </Page>
  );
}
