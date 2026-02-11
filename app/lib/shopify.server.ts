/**
 * Shopify Admin API integration
 * This module handles creating, activating, and deactivating discounts via Shopify's GraphQL API
 */

import type { ScheduledDiscount } from "~/types/discount";

// In a real app, these would come from OAuth authentication
const SHOPIFY_API_VERSION = "2024-01";

interface ShopifySession {
  shop: string;
  accessToken: string;
}

// Mock session for development - in production, this comes from Shopify OAuth
function getSession(shop: string): ShopifySession {
  return {
    shop,
    accessToken: process.env.SHOPIFY_ACCESS_TOKEN || "mock_token",
  };
}

async function shopifyGraphQL(
  shop: string,
  query: string,
  variables?: Record<string, unknown>
) {
  const session = getSession(shop);

  // In development without actual Shopify connection, return mock data
  if (session.accessToken === "mock_token") {
    console.log("[MOCK] Shopify GraphQL call:", { query, variables });
    return {
      data: {
        discountCodeBasicCreate: {
          codeDiscountNode: {
            id: `gid://shopify/DiscountCodeNode/${Date.now()}`,
          },
          userErrors: [],
        },
        discountCodeActivate: { userErrors: [] },
        discountCodeDeactivate: { userErrors: [] },
      },
    };
  }

  const response = await fetch(
    `https://${shop}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": session.accessToken,
      },
      body: JSON.stringify({ query, variables }),
    }
  );

  if (!response.ok) {
    throw new Error(`Shopify API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Create a discount code in Shopify
 */
export async function createShopifyDiscount(
  discount: ScheduledDiscount
): Promise<string> {
  const mutation = `
    mutation discountCodeBasicCreate($basicCodeDiscount: DiscountCodeBasicInput!) {
      discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
        codeDiscountNode {
          id
          codeDiscount {
            ... on DiscountCodeBasic {
              title
              codes(first: 1) {
                nodes {
                  code
                }
              }
            }
          }
        }
        userErrors {
          field
          code
          message
        }
      }
    }
  `;

  // Build the discount value based on type
  let customerGets;
  if (discount.discount_type === "percentage") {
    customerGets = {
      value: {
        percentage: discount.discount_value / 100,
      },
      items: {
        all: true,
      },
    };
  } else if (discount.discount_type === "fixed_amount") {
    customerGets = {
      value: {
        discountAmount: {
          amount: discount.discount_value,
          appliesOnEachItem: false,
        },
      },
      items: {
        all: true,
      },
    };
  }

  const variables = {
    basicCodeDiscount: {
      title: discount.title,
      code: discount.code,
      startsAt: discount.start_time,
      endsAt: discount.end_time,
      customerSelection: {
        all: true,
      },
      customerGets,
      usageLimit: discount.usage_limit,
      appliesOncePerCustomer: Boolean(discount.one_per_customer),
    },
  };

  const result = await shopifyGraphQL(discount.shop, mutation, variables);

  if (result.data?.discountCodeBasicCreate?.userErrors?.length > 0) {
    throw new Error(
      result.data.discountCodeBasicCreate.userErrors
        .map((e: { message: string }) => e.message)
        .join(", ")
    );
  }

  return result.data.discountCodeBasicCreate.codeDiscountNode.id;
}

/**
 * Activate a discount code in Shopify
 */
export async function activateShopifyDiscount(discountId: string, shop: string): Promise<void> {
  const mutation = `
    mutation discountCodeActivate($id: ID!) {
      discountCodeActivate(id: $id) {
        codeDiscountNode {
          id
        }
        userErrors {
          field
          code
          message
        }
      }
    }
  `;

  const result = await shopifyGraphQL(shop, mutation, { id: discountId });

  if (result.data?.discountCodeActivate?.userErrors?.length > 0) {
    throw new Error(
      result.data.discountCodeActivate.userErrors
        .map((e: { message: string }) => e.message)
        .join(", ")
    );
  }
}

/**
 * Deactivate a discount code in Shopify
 */
export async function deactivateShopifyDiscount(discountId: string, shop: string): Promise<void> {
  const mutation = `
    mutation discountCodeDeactivate($id: ID!) {
      discountCodeDeactivate(id: $id) {
        codeDiscountNode {
          id
        }
        userErrors {
          field
          code
          message
        }
      }
    }
  `;

  const result = await shopifyGraphQL(shop, mutation, { id: discountId });

  if (result.data?.discountCodeDeactivate?.userErrors?.length > 0) {
    throw new Error(
      result.data.discountCodeDeactivate.userErrors
        .map((e: { message: string }) => e.message)
        .join(", ")
    );
  }
}

/**
 * Delete a discount code in Shopify
 */
export async function deleteShopifyDiscount(discountId: string, shop: string): Promise<void> {
  const mutation = `
    mutation discountCodeDelete($id: ID!) {
      discountCodeDelete(id: $id) {
        deletedCodeDiscountId
        userErrors {
          field
          code
          message
        }
      }
    }
  `;

  const result = await shopifyGraphQL(shop, mutation, { id: discountId });

  if (result.data?.discountCodeDelete?.userErrors?.length > 0) {
    throw new Error(
      result.data.discountCodeDelete.userErrors
        .map((e: { message: string }) => e.message)
        .join(", ")
    );
  }
}
