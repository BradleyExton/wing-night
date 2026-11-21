/** What one bill is, in dollars, on the wall. The sim counts bills; the twenty is only a face. */
const BILL_DOLLARS = 20;

export const walletCopy = {
  label: "His wallet",
  dollars: (bills: number): string => `$${bills * BILL_DOLLARS}`
} as const;
