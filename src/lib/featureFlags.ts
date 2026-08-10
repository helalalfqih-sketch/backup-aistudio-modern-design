export interface FeatureFlags {
  // Release 1 (Active)
  customer_lite_mode: boolean;
  customer_persistent_cart: boolean;
  customer_smart_addresses: boolean;
  customer_order_self_service: boolean;
  customer_post_purchase_hub: boolean;

  // Release 2 (Planned - Feature Flagged Off by Default)
  customer_intent_assistant: boolean;
  customer_visual_search: boolean;
  customer_voice_order: boolean;
  customer_budget_cart: boolean;
  customer_product_qa: boolean;
  customer_use_case_compare: boolean;

  // Release 3 (Planned - Feature Flagged Off by Default)
  customer_personalized_video: boolean;
  customer_group_shopping: boolean;
  customer_gift_order: boolean;
  customer_trust_passport: boolean;
  customer_space_preview: boolean;
}

const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  // Release 1 - Customer Convenience Foundation (Enabled)
  customer_lite_mode: true,
  customer_persistent_cart: true,
  customer_smart_addresses: true,
  customer_order_self_service: true,
  customer_post_purchase_hub: true,

  // Release 2 - Intelligent Shopping Assistant (Flags Defined, Off by Default)
  customer_intent_assistant: false,
  customer_visual_search: false,
  customer_voice_order: false,
  customer_budget_cart: false,
  customer_product_qa: false,
  customer_use_case_compare: false,

  // Release 3 - Differentiated Experience (Flags Defined, Off by Default)
  customer_personalized_video: false,
  customer_group_shopping: false,
  customer_gift_order: false,
  customer_trust_passport: false,
  customer_space_preview: false,
};

const STORAGE_KEY = 'indexes_feature_flags';

export function getFeatureFlags(): FeatureFlags {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...DEFAULT_FEATURE_FLAGS, ...JSON.parse(stored) };
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_FEATURE_FLAGS;
}

export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  const flags = getFeatureFlags();
  return Boolean(flags[flag]);
}

export function setFeatureFlag(flag: keyof FeatureFlags, enabled: boolean): void {
  try {
    const flags = getFeatureFlags();
    flags[flag] = enabled;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
  } catch {
    // Storage error ignored
  }
}
