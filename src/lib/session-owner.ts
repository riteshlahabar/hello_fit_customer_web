// Which customer this browser is signed in as, read from the access token.
//
// Used only to keep one customer's unfinished booking away from the next one
// who signs in on the same browser. **It proves nothing**: the signature is
// not checked here, the API does that on every request.
//
// A leaf, no imports: the token store and the booking data both sit on it.

export const ACCESS_KEY = 'hf_customer_access_token';

/** Whose session ended here without a logout. An id, nothing personal. */
const LAST_KEY = 'hf_customer_last';

/** The user id inside a token, or null when it cannot be read. */
export function ownerOf(token: string | null): string | null {
  try {
    const body = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { sub } = JSON.parse(atob(body)) as { sub?: unknown };
    return typeof sub === 'string' && sub ? sub : null;
  } catch {
    return null;
  }
}

export function signedInOwner(): string | null {
  try {
    return ownerOf(localStorage.getItem(ACCESS_KEY));
  } catch {
    return null;
  }
}

export function lastOwner(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

/** Null forgets them, which is what a logout does. */
export function rememberOwner(owner: string | null): void {
  try {
    if (owner) localStorage.setItem(LAST_KEY, owner);
    else localStorage.removeItem(LAST_KEY);
  } catch {
    /* storage blocked: nobody is remembered */
  }
}
