import { describe, expect, it } from "vitest";
import {
  computeFinancialSummary,
  computeMonthlySeries,
  computeProjectBreakdown,
  requiresTwoPersonApproval,
} from "@/lib/finance/calculations";

describe("Financial Transparency Calculations (BDT)", () => {
  const sampleTransactions = [
    {
      transaction_type: "donation" as const,
      direction: "credit" as const,
      amount_bdt: 25000,
      transaction_date: "2026-03-05",
      project_id: "proj-ramadan",
      status: "verified" as const,
    },
    {
      transaction_type: "donation" as const,
      direction: "credit" as const,
      amount_bdt: 15000.5,
      transaction_date: "2026-03-10",
      project_id: "proj-ramadan",
      status: "verified" as const,
    },
    {
      transaction_type: "expense" as const,
      direction: "debit" as const,
      amount_bdt: 18000.25,
      transaction_date: "2026-03-15",
      project_id: "proj-ramadan",
      status: "verified" as const,
    },
    {
      transaction_type: "reversal" as const,
      direction: "debit" as const,
      amount_bdt: 1000,
      transaction_date: "2026-04-02",
      project_id: null,
      status: "reversed" as const,
    },
  ];

  it("computes accurate donation, expenditure, and balance totals", () => {
    const summary = computeFinancialSummary(sampleTransactions, 12);
    expect(summary.totalDonationsBdt).toBe(40000.5);
    expect(summary.totalExpensesBdt).toBe(19000.25);
    expect(summary.availableBalanceBdt).toBe(21000.25);
    expect(summary.fundedProjectCount).toBe(1);
    expect(summary.contributorCount).toBe(12);
  });

  it("handles empty ledger cleanly with zero values", () => {
    const summary = computeFinancialSummary([], 0);
    expect(summary.totalDonationsBdt).toBe(0);
    expect(summary.totalExpensesBdt).toBe(0);
    expect(summary.availableBalanceBdt).toBe(0);
    expect(summary.transactionCount).toBe(0);
  });

  it("groups transactions into sorted monthly series", () => {
    const series = computeMonthlySeries(sampleTransactions);
    expect(series).toHaveLength(2);
    expect(series[0].month).toBe("2026-03");
    expect(series[0].donations).toBe(40000.5);
    expect(series[0].expenses).toBe(18000.25);
    expect(series[1].month).toBe("2026-04");
    expect(series[1].expenses).toBe(1000);
  });

  it("computes project-wise financial breakdown", () => {
    const breakdown = computeProjectBreakdown(sampleTransactions, [
      { id: "proj-ramadan", title_en: "Ramadan Food Pack", budget_bdt: 50000 },
    ]);
    const ramadan = breakdown.find((b) => b.projectId === "proj-ramadan");
    expect(ramadan).toBeDefined();
    expect(ramadan?.donationsBdt).toBe(40000.5);
    expect(ramadan?.expensesBdt).toBe(18000.25);
    expect(ramadan?.remainingBdt).toBe(22000.25);
  });

  it("enforces two-person approval threshold for high-value expenses", () => {
    expect(requiresTwoPersonApproval(9999.99, 10000)).toBe(false);
    expect(requiresTwoPersonApproval(10000, 10000)).toBe(true);
    expect(requiresTwoPersonApproval(25000, 10000)).toBe(true);
  });
});
