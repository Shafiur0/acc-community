"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";
import type {
  MonthlyFinancialPoint,
  ProjectFinancialBreakdown,
} from "@/lib/finance/calculations";
import { useLocale } from "@/i18n/client";
import { formatBDT } from "@/lib/utils/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export function TransparencyCharts({
  monthlySeries,
  projectBreakdown,
}: {
  monthlySeries: MonthlyFinancialPoint[];
  projectBreakdown: ProjectFinancialBreakdown[];
}) {
  const { locale, dict } = useLocale();

  const formatTick = (val: number) =>
    val >= 1000 ? `৳${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `৳${val}`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Donations vs Expenditure Over Time */}
      <Card>
        <CardHeader>
          <CardTitle>{dict.transparency.donationsOverTime}</CardTitle>
        </CardHeader>
        <CardContent>
          {monthlySeries.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title={dict.common.noData}
              description={dict.transparency.noTransactions}
              className="py-10"
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EAE5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6B776E" }} />
                  <YAxis tickFormatter={formatTick} tick={{ fontSize: 12, fill: "#6B776E" }} />
                  <Tooltip
                    formatter={(value: number) => formatBDT(Number(value), locale)}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E6EAE5",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="donations"
                    name={locale === "bn" ? "অনুদান (৳)" : "Donations (৳)"}
                    fill="#1F6B45"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name={locale === "bn" ? "ব্যয় (৳)" : "Expenditure (৳)"}
                    fill="#D6B36A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Project-wise Expenditure */}
      <Card>
        <CardHeader>
          <CardTitle>{dict.transparency.projectExpenditure}</CardTitle>
        </CardHeader>
        <CardContent>
          {projectBreakdown.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title={dict.common.noData}
              description={dict.transparency.noTransactions}
              className="py-10"
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={projectBreakdown.slice(0, 8)}
                  layout="vertical"
                  margin={{ top: 8, right: 16, left: 16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EAE5" />
                  <XAxis type="number" tickFormatter={formatTick} tick={{ fontSize: 12, fill: "#6B776E" }} />
                  <YAxis
                    type="category"
                    dataKey="projectTitle"
                    width={120}
                    tick={{ fontSize: 11, fill: "#6B776E" }}
                  />
                  <Tooltip
                    formatter={(value: number) => formatBDT(Number(value), locale)}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E6EAE5",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="expensesBdt"
                    name={locale === "bn" ? "প্রকৃত ব্যয় (৳)" : "Spent (৳)"}
                    fill="#123B2A"
                    radius={[0, 6, 6, 0]}
                  />
                  <Bar
                    dataKey="budgetBdt"
                    name={locale === "bn" ? "বাজেট (৳)" : "Budget (৳)"}
                    fill="#2F8F62"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Net Financial Activity */}
      {monthlySeries.length > 0 ? (
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {locale === "bn" ? "মাসিক আর্থিক প্রবাহ ও স্থিতি" : "Monthly Financial Activity & Net Cashflow"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EAE5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6B776E" }} />
                  <YAxis tickFormatter={formatTick} tick={{ fontSize: 12, fill: "#6B776E" }} />
                  <Tooltip
                    formatter={(value: number) => formatBDT(Number(value), locale)}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E6EAE5",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="donations"
                    name={locale === "bn" ? "অনুদান" : "Donations"}
                    stroke="#1F6B45"
                    fill="#DCEFE4"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name={locale === "bn" ? "ব্যয়" : "Expenses"}
                    stroke="#D89A32"
                    fill="#D6B36A33"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
