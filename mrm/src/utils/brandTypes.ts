export const BRAND_STEPS = [
    'rbm-brand-setup',
    'creation',
    'rbm-agent-setup',
    'rbm-agent-visuals',
    'rbm-test-devices',
    'review'
] as const;

export type BrandStep = typeof BRAND_STEPS[number];
