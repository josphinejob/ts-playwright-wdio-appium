/**
 * Store data for Click & Collect tests.
 *
 * Contains store addresses and search terms for store locator.
 */

export interface Store {
  name: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
}

export const testStores = {
  sydney: {
    name: 'Sydney Store',
    address: '100 George Street',
    suburb: 'Sydney',
    state: 'NSW',
    postcode: '2000',
  },
  melbourne: {
    name: 'Melbourne Store',
    address: '300 Lonsdale Street',
    suburb: 'Melbourne',
    state: 'VIC',
    postcode: '3000',
  },
  brisbane: {
    name: 'Brisbane Store',
    address: '200 Adelaide Street',
    suburb: 'Brisbane',
    state: 'QLD',
    postcode: '4000',
  },
} as const satisfies Record<string, Store>;
