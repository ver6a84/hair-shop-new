// "1 500" — the grouping the Stitch design uses for prices
export const formatPrice = (value) =>
  new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 }).format(Number(value) || 0)
