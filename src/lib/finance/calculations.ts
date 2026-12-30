import type { FinancialTransaction, Project } from "@/types/database";

export interface FinancialSummary {
  totalDonationsBdt: number;
  totalExpensesBdt: number;
  availableBalanceBdt: number;
  transactionCount: number;
  fundedProjectCount: number;
  contributorCount: number;
}

export interface MonthlyFinancialPoint {
  month: string; // YYYY-MM
  label: string;
  donations: number;
  expenses: number;
  net: number;
}

export interface ProjectFinancialBreakdown {
  projectId: string | null;
  projectTitle: string;
  budgetBdt: number;
  donationsBdt: number;
  expensesBdt: number;
  remainingBdt: number;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Compute authoritative financial totals strictly from append-only ledger rows.
 * - Credits increase donations (donation credits) or offset expenses (expense reversals).
 * - Debits increase expenses (expense debits) or offset donations (donation reversals).
 */
export function computeFinancialSummary(
  transactions: Pick<
    FinancialTransaction,
    "transaction_type" | "direction" | "amount_bdt" | "project_id" | "status"
  >[],
  verifiedContributorCount = 0
): FinancialSummary {
  let totalDonations = 0;
  let totalExpenses = 0;
  const fundedProjectIds = new Set<string>();

  for (const tx of transactions) {
    const amount = Number(tx.amount_bdt);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    if (tx.transaction_type === "donation") {
      if (tx.direction === "credit") totalDonations += amount;
      else totalDonations -= amount;
    } else if (tx.transaction_type === "expense") {
      if (tx.direction === "debit") totalExpenses += amount;
      else totalExpenses -= amount;
    } else if (tx.transaction_type === "reversal" || tx.transaction_type === "adjustment") {
      // Credit adjustments/reversals increase net funds; debit adjustments/reversals decrease net funds
      if (tx.direction === "credit") {
        // Check if reversing an expense vs adding credit adjustment
        totalDonations += amount;
      } else {
        totalExpenses += amount;
      }
    }

    if (tx.project_id) {
      fundedProjectIds.add(tx.project_id);
    }
  }

  const totalDonationsBdt = roundMoney(Math.max(0, totalDonations));
  const totalExpensesBdt = roundMoney(Math.max(0, totalExpenses));
  const availableBalanceBdt = roundMoney(totalDonationsBdt - totalExpensesBdt);

  return {
    totalDonationsBdt,
    totalExpensesBdt,
    availableBalanceBdt,
    transactionCount: transactions.length,
    fundedProjectCount: fundedProjectIds.size,
    contributorCount: verifiedContributorCount,
  };
}

/**
 * Group ledger entries into chronological monthly cashflow series for Recharts.
 */
export function computeMonthlySeries(
  transactions: Pick<
    FinancialTransaction,
    "transaction_type" | "direction" | "amount_bdt" | "transaction_date"
  >[]
): MonthlyFinancialPoint[] {
  const map = new Map<string, { donations: number; expenses: number }>();

  for (const tx of transactions) {
    const month = tx.transaction_date.slice(0, 7); // YYYY-MM
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    const entry = map.get(month) ?? { donations: 0, expenses: 0 };
    const amount = Number(tx.amount_bdt);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    if (tx.direction === "credit") {
      entry.donations += amount;
    } else {
      entry.expenses += amount;
    }
    map.set(month, entry);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, val]) => {
      const [year, m] = month.split("-");
      const date = new Date(Date.UTC(Number(year), Number(m) - 1, 1));
      const label = new Intl.DateTimeFormat("en-GB", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      }).format(date);

      const donations = roundMoney(val.donations);
      const expenses = roundMoney(val.expenses);
      return {
        month,
        label,
        donations,
        expenses,
        net: roundMoney(donations - expenses),
      };
    });
}

/**
 * Compute project-wise spending and allocation breakdown from verified ledger rows.
 */
export function computeProjectBreakdown(
  transactions: Pick<
    FinancialTransaction,
    "direction" | "amount_bdt" | "project_id"
  >[],
  projects: Pick<Project, "id" | "title_en" | "budget_bdt">[]
): ProjectFinancialBreakdown[] {
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const totals = new Map<string, { donations: number; expenses: number }>();

  for (const tx of transactions) {
    const key = tx.project_id ?? "__general__";
    const current = totals.get(key) ?? { donations: 0, expenses: 0 };
    const amount = Number(tx.amount_bdt);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    if (tx.direction === "credit") current.donations += amount;
    else current.expenses += amount;
    totals.set(key, current);
  }

  const rows: ProjectFinancialBreakdown[] = [];
  for (const [key, val] of totals.entries()) {
    const proj = key === "__general__" ? undefined : projectMap.get(key);
    const donationsBdt = roundMoney(val.donations);
    const expensesBdt = roundMoney(val.expenses);
    rows.push({
      projectId: key === "__general__" ? null : key,
      projectTitle: proj ? proj.title_en : "General Community Fund",
      budgetBdt: proj ? Number(proj.budget_bdt) : 0,
      donationsBdt,
      expensesBdt,
      remainingBdt: roundMoney(donationsBdt - expensesBdt),
    });
  }

  return rows.sort((a, b) => b.expensesBdt - a.expensesBdt);
}

/**
 * Generate a unique, human-auditable transaction code (e.g., ACC-DON-20260501-A4F9).
 */
export function generateTransactionCode(
  type: "donation" | "expense" | "adjustment" | "reversal",
  dateIso?: string
): string {
  const prefixMap = {
    donation: "DON",
    expense: "EXP",
    adjustment: "ADJ",
    reversal: "REV",
  } as const;
  const dateStamp = (dateIso ?? new Date().toISOString().slice(0, 10)).replace(/-/g, "");
  const rand = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `ACC-${prefixMap[type]}-${dateStamp}-${rand}`;
}

export function requiresTwoPersonApproval(amountBdt: number, thresholdBdt?: number): boolean {
  const threshold =
    thresholdBdt ??
    (Number(process.env.HIGH_VALUE_EXPENSE_THRESHOLD_BDT) || 10000);
  return amountBdt >= threshold;
}
