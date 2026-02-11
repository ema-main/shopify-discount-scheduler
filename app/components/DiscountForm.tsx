import { useState, useCallback } from "react";
import {
  Card,
  FormLayout,
  TextField,
  Select,
  Checkbox,
  Button,
  BlockStack,
  InlineStack,
  Text,
} from "@shopify/polaris";
import type { DiscountTemplate } from "~/types/discount";

interface DiscountFormProps {
  templates?: DiscountTemplate[];
  onSubmit: (data: DiscountFormData) => void;
  onCancel?: () => void;
  loading?: boolean;
}

export interface DiscountFormData {
  title: string;
  code: string;
  discountType: string;
  discountValue: string;
  appliesTo: string;
  minimumRequirements: string;
  minimumValue: string;
  usageLimit: string;
  onePerCustomer: boolean;
  startTime: string;
  endTime: string;
  templateId?: number;
}

const discountTypeOptions = [
  { label: "Percentage", value: "percentage" },
  { label: "Fixed Amount", value: "fixed_amount" },
  { label: "Free Shipping", value: "free_shipping" },
];

const appliesToOptions = [
  { label: "All Products", value: "all" },
  { label: "Specific Collections", value: "collections" },
  { label: "Specific Products", value: "products" },
];

const minimumOptions = [
  { label: "No minimum", value: "none" },
  { label: "Minimum purchase amount", value: "amount" },
  { label: "Minimum quantity of items", value: "quantity" },
];

export function DiscountForm({
  templates = [],
  onSubmit,
  onCancel,
  loading = false,
}: DiscountFormProps) {
  const [formData, setFormData] = useState<DiscountFormData>({
    title: "",
    code: "",
    discountType: "percentage",
    discountValue: "",
    appliesTo: "all",
    minimumRequirements: "none",
    minimumValue: "",
    usageLimit: "",
    onePerCustomer: false,
    startTime: "",
    endTime: "",
  });

  const handleChange = useCallback(
    (field: keyof DiscountFormData) => (value: string | boolean) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleTemplateSelect = useCallback(
    (templateId: string) => {
      if (!templateId) return;
      const template = templates.find((t) => t.id === parseInt(templateId));
      if (template) {
        setFormData((prev) => ({
          ...prev,
          discountType: template.discount_type,
          discountValue: template.discount_value.toString(),
          appliesTo: template.applies_to,
          minimumRequirements: template.minimum_requirements,
          minimumValue: template.minimum_value?.toString() || "",
          usageLimit: template.usage_limit?.toString() || "",
          onePerCustomer: Boolean(template.one_per_customer),
          templateId: template.id,
        }));
      }
    },
    [templates]
  );

  const generateCode = useCallback(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, code }));
  }, []);

  const handleSubmit = useCallback(() => {
    onSubmit(formData);
  }, [formData, onSubmit]);

  const templateOptions = [
    { label: "Select a template...", value: "" },
    ...templates.map((t) => ({
      label: `${t.name} (${t.discount_value}${t.discount_type === "percentage" ? "%" : ""})`,
      value: t.id.toString(),
    })),
  ];

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">
          Schedule New Discount
        </Text>

        {templates.length > 0 && (
          <Select
            label="Use Template"
            options={templateOptions}
            onChange={handleTemplateSelect}
            value=""
          />
        )}

        <FormLayout>
          <FormLayout.Group>
            <TextField
              label="Discount Title"
              value={formData.title}
              onChange={handleChange("title")}
              autoComplete="off"
              placeholder="Flash Sale 20% Off"
            />
            <InlineStack gap="200" align="end" blockAlign="end">
              <div style={{ flex: 1 }}>
                <TextField
                  label="Discount Code"
                  value={formData.code}
                  onChange={handleChange("code")}
                  autoComplete="off"
                  placeholder="FLASH20"
                />
              </div>
              <Button onClick={generateCode}>Generate</Button>
            </InlineStack>
          </FormLayout.Group>

          <FormLayout.Group>
            <Select
              label="Discount Type"
              options={discountTypeOptions}
              value={formData.discountType}
              onChange={handleChange("discountType")}
            />
            <TextField
              label={
                formData.discountType === "percentage"
                  ? "Percentage Off"
                  : "Amount Off"
              }
              value={formData.discountValue}
              onChange={handleChange("discountValue")}
              autoComplete="off"
              type="number"
              suffix={formData.discountType === "percentage" ? "%" : ""}
              disabled={formData.discountType === "free_shipping"}
            />
          </FormLayout.Group>

          <Select
            label="Applies To"
            options={appliesToOptions}
            value={formData.appliesTo}
            onChange={handleChange("appliesTo")}
          />

          <FormLayout.Group>
            <Select
              label="Minimum Requirements"
              options={minimumOptions}
              value={formData.minimumRequirements}
              onChange={handleChange("minimumRequirements")}
            />
            {formData.minimumRequirements !== "none" && (
              <TextField
                label={
                  formData.minimumRequirements === "amount"
                    ? "Minimum Amount"
                    : "Minimum Quantity"
                }
                value={formData.minimumValue}
                onChange={handleChange("minimumValue")}
                autoComplete="off"
                type="number"
              />
            )}
          </FormLayout.Group>

          <FormLayout.Group>
            <TextField
              label="Usage Limit (total)"
              value={formData.usageLimit}
              onChange={handleChange("usageLimit")}
              autoComplete="off"
              type="number"
              placeholder="Unlimited"
            />
            <div style={{ paddingTop: "24px" }}>
              <Checkbox
                label="Limit to one use per customer"
                checked={formData.onePerCustomer}
                onChange={handleChange("onePerCustomer")}
              />
            </div>
          </FormLayout.Group>

          <Text variant="headingSm" as="h3">
            Schedule
          </Text>

          <FormLayout.Group>
            <TextField
              label="Start Date & Time"
              type="datetime-local"
              value={formData.startTime}
              onChange={handleChange("startTime")}
              autoComplete="off"
            />
            <TextField
              label="End Date & Time"
              type="datetime-local"
              value={formData.endTime}
              onChange={handleChange("endTime")}
              autoComplete="off"
            />
          </FormLayout.Group>
        </FormLayout>

        <InlineStack gap="200" align="end">
          {onCancel && (
            <Button onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button variant="primary" onClick={handleSubmit} loading={loading}>
            Schedule Discount
          </Button>
        </InlineStack>
      </BlockStack>
    </Card>
  );
}
