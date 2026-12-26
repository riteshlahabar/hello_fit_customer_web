// The two browser stores, for modules that keep the customer's data in them.
class Store {
  #rows = new Map();
  getItem = (key) => this.#rows.get(key) ?? null;
  setItem = (key, value) => void this.#rows.set(key, String(value));
  removeItem = (key) => void this.#rows.delete(key);
  clear = () => this.#rows.clear();
}

globalThis.localStorage = new Store();
globalThis.sessionStorage = new Store();

export function emptyStores() {
  localStorage.clear();
  sessionStorage.clear();
}

const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** The token pair the API would send `customer`. The signature is not real. */
export const tokensOf = (customer) => ({
  accessToken: `${part({ alg: 'none' })}.${part({ sub: customer })}.x`,
  refreshToken: `refresh-${customer}`,
});
