export type MoneyText = ReturnType<typeof createMoneyText>;

export function createMoneyText({
  locale,
}: {
  locale: string;
}) {
  return function MoneyText({
    amount,
    currency,
  }: {
    amount: number;
    currency: string;
  }) {
    const formattedAmount = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(amount);

    return <span>{formattedAmount}</span>;
  };
}
