export type ProductId = 'free' | 'remote' | 'pass';
export type PaidProduct = Exclude<ProductId, 'free'>;
export type Billing = 'monthly' | 'yearly' | 'lifetime';

export interface Product {
  id: ProductId;
  name: string;
  featured?: boolean;
  prices: Partial<Record<Billing, number>>;
  features: [text: string, included: boolean][];
}

/** Single source of prices (BHD). The Varro app shows no prices; keep in sync. */
export const PRODUCTS: Product[] = [
  {
    id: 'free',
    name: 'Varro Free',
    prices: { monthly: 0, yearly: 0, lifetime: 0 },
    features: [
      ['Stream your library on your home network', true],
      ['Unlimited libraries and family profiles', true],
      ['Watch on TV, phone, tablet and browser', true],
      ['Remote access when you are away from home', false],
      ['Offline downloads to your devices', false],
      ['Parental controls for children', false],
      ['Automatic backup of your library', false],
    ],
  },
  {
    id: 'remote',
    name: 'Varro Remote',
    prices: { monthly: 0.5, yearly: 5 },
    features: [
      ['Everything in Varro Free', true],
      ['Remote access when you are away from home', true],
      ['Offline downloads to your devices', false],
      ['Parental controls for children', false],
      ['Automatic backup of your library', false],
      ['Priority support', false],
    ],
  },
  {
    id: 'pass',
    name: 'Varro Pass',
    featured: true,
    prices: { monthly: 1.5, yearly: 15, lifetime: 60 },
    features: [
      ['Everything in Varro Free', true],
      ['Remote access when you are away from home', true],
      ['Offline downloads to your devices', true],
      ['Parental controls for children', true],
      ['Automatic backup of your library', true],
      ['Priority support', true],
    ],
  },
];

export const PERIOD: Record<Billing, string> = {
  monthly: 'per month',
  yearly: 'per year',
  lifetime: 'one-time payment',
};
export const NOTE: Record<Billing, string> = {
  monthly: 'Cancel anytime',
  yearly: 'Save 17% vs monthly',
  lifetime: 'Pay once, keep it forever',
};

export const bhd = (amount: number) => `BHD ${amount.toFixed(3)}`;
export const productName = (id: ProductId) => PRODUCTS.find((p) => p.id === id)!.name;
export const priceOf = (id: ProductId, billing: Billing) =>
  PRODUCTS.find((p) => p.id === id)?.prices[billing];
