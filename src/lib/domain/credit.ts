export interface CreditTerms {
  annualRatePct: number;
  feePct: number;
}

export interface CreditQuote {
  principal: number;
  fee: number;
  totalFinanced: number;
  months: number;
  monthly: number;
  totalPayable: number;
  overpayment: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Illustrative monthly payment (annuity). With a 0% rate it is a plain equal split.
 * Terms come from configuration — they are placeholders until a bank partner is selected.
 */
export function calculateInstallment(principal: number, months: number, terms: CreditTerms): CreditQuote {
  if (!(principal > 0) || !Number.isInteger(months) || months <= 0) {
    throw new RangeError("principal and months must be positive");
  }
  const fee = round2((principal * terms.feePct) / 100);
  const totalFinanced = principal + fee;
  const r = terms.annualRatePct / 12 / 100;
  const monthly = r === 0 ? totalFinanced / months : (totalFinanced * r) / (1 - Math.pow(1 + r, -months));
  const monthlyRounded = round2(monthly);
  const totalPayable = round2(monthlyRounded * months);
  return {
    principal,
    fee,
    totalFinanced,
    months,
    monthly: monthlyRounded,
    totalPayable,
    overpayment: round2(totalPayable - principal),
  };
}

export type CreditStatus = "submitted" | "under_review" | "approved" | "rejected";

export const creditStatusLabel: Record<CreditStatus, string> = {
  submitted: "Göndərildi",
  under_review: "Bankda baxılır",
  approved: "Təsdiqləndi",
  rejected: "Rədd edildi",
};

/** Repayment schedule shown only once the bank provides/approves terms. */
export function buildSchedule(quote: CreditQuote, firstDue: number): { n: number; due: number; amount: number }[] {
  const out: { n: number; due: number; amount: number }[] = [];
  for (let i = 0; i < quote.months; i++) {
    const d = new Date(firstDue);
    d.setMonth(d.getMonth() + i);
    out.push({ n: i + 1, due: d.getTime(), amount: quote.monthly });
  }
  return out;
}
