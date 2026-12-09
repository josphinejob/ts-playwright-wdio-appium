export interface CatalogScenario {
  productName: string;
  size: string;
  postcode: string;
  storeName: string;
  deliveryOption: string;
}

export const catalogScenarios = {
  shoes: {
    productName: 'Nike Air Max',
    size: '10',
    postcode: '2000',
    storeName: 'Sydney',
    deliveryOption: 'Standard',
  },
  socks: {
    productName: 'Socks',
    size: 'One Size',
    postcode: '2000',
    storeName: 'Sydney',
    deliveryOption: 'Standard',
  },
} as const satisfies Record<string, CatalogScenario>;
