/** `4` → `★★★★☆`. */
export const starString = (n: number) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
