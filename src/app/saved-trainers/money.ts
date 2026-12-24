export const rupees = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
