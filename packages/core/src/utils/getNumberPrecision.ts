export function getNumberPrecision(num: number | string) {
  const numStr = String(num);

  if (numStr.includes("e") || numStr.includes("E")) {
    const [base, exponent] = numStr.split(/[eE]/);
    const decimalPart = base.split(".")[1] || "";
    const precision = decimalPart.length - Number.parseInt(exponent, 10);
    return Math.max(0, precision);
  }

  if (numStr.includes(".")) {
    return numStr.split(".")[1].length;
  }

  return 0;
}
