const fmt = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
export const naira = (n: number) => fmt.format(n).replace("NGN", "₦").replace(/\s/g, "");
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
