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

interface TemplateFormProps {
  onSubmit: (data: TemplateFormData) => void;
  onCancel?: () => void;
  loading?: boolean;
}

export interface TemplateFormData {
  name: string;
  discountType: string;
  discountValue: string;
  appliesTo: string;
  minimumRequirements: string;
  minimumValue: string;
  usageLimit: string;
  onePerCustomer: boolean;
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

export function TemplateForm({
  onSubmit,
  onCancel,
  loading = false,
}: TemplateFormProps) {
  const [formData, setFormData] = useState<TemplateFormData>({
    name: "",
    discountType: "percentage",
    discountValue: "",
    appliesTo: "all",
    minimumRequirements: "none",
    minimumValue: "",
    usageLimit: "",
    onePerCustomer: false,
  });

  const handleChange = useCallback(
    (field: keyof TemplateFormData) => (value: string | boolean) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSubmit = useCallback(() => {
    onSubmit(formData);
  }, [formData, onSubmit]);

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">
          Create Discount Template
        </Text>

        <FormLayout>
          <TextField
            label="Template Name"
            value={formData.name}
            onChange={handleChange("name")}
            autoComplete="off"
            placeholder="e.g., Holiday 20% Off"
          />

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
              label="Default Usage Limit"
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
        </FormLayout>

        <InlineStack gap="200" align="end">
          {onCancel && (
            <Button onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button variant="primary" onClick={handleSubmit} loading={loading}>
            Save Template
          </Button>
        </InlineStack>
      </BlockStack>
    </Card>
  );
}
