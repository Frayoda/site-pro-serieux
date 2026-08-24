export const OPERATOR_VALUES = ["orange", "sfr", "bouygues", "free"] as const;

export type OperatorValue = (typeof OPERATOR_VALUES)[number];

export const OPERATORS: Record<OperatorValue, string> = {
  orange: "Orange",
  sfr: "SFR",
  bouygues: "Bouygues Telecom",
  free: "Free",
};

export function isOperator(value: string): value is OperatorValue {
  return (OPERATOR_VALUES as readonly string[]).includes(value);
}

export function operatorLabel(value: OperatorValue): string {
  return OPERATORS[value];
}
