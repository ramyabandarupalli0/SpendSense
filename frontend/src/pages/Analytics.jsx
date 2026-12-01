import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { apiFetch } from "../api";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const COLORS = [
  "#4F46E5",
  "#059669",
  "#D97706",
  "#0284C7",
  "#DC2626",
  "#7C3AED",
  "#64748B",
];

const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function Analytics() {
  const today = new Date();

  const [transactions, setTransactions] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(
    String(today.getMonth() + 1)
  );
  const [selectedYear, setSelectedYear] = useState(
    String(today.getFullYear())
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setError("");
        const data = await apiFetch("/transactions");
        setTransactions(data);
      } catch (err) {
        setError(err.message || "Unable to load analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const getTransactionDate = (transaction) => {
    return new Date(`${transaction.date.slice(0, 10)}T00:00:00`);
  };

  const currentYear = today.getFullYear();

  const years = Array.from(
    { length: 6 },
    (_, index) => currentYear - index
  );

  const selectedMonthTransactions = transactions.filter((transaction) => {
    const date = getTransactionDate(transaction);

    return (
      date.getMonth() + 1 === Number(selectedMonth) &&
      date.getFullYear() === Number(selectedYear)
    );
  });

  const totalIncome = selectedMonthTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const totalExpenses = selectedMonthTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const netBalance = totalIncome - totalExpenses;

  const monthlyData = MONTHS.map((month, index) => {
    const monthTransactions = transactions.filter((transaction) => {
      const date = getTransactionDate(transaction);

      return (
        date.getMonth() === index &&
        date.getFullYear() === Number(selectedYear)
      );
    });

    return {
      month: month.slice(0, 3),
      income: monthTransactions
        .filter((transaction) => transaction.type === "income")
        .reduce((total, transaction) => total + Number(transaction.amount), 0),
      expenses: monthTransactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((total, transaction) => total + Number(transaction.amount), 0),
    };
  });

  const categoryTotals = {};

  selectedMonthTransactions
    .filter((transaction) => transaction.type === "expense")
    .forEach((transaction) => {
      const category = transaction.category;

      categoryTotals[category] =
        (categoryTotals[category] || 0) + Number(transaction.amount);
    });

  const expenseData = Object.entries(categoryTotals)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const topSpendingCategories = expenseData.map((category) => ({
    ...category,
    percentage:
      totalExpenses > 0 ? (category.amount / totalExpenses) * 100 : 0,
  }));

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="analytics-header">
          <div>
            <h1>Analytics</h1>
            <p>Loading financial analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-page">
        <div className="analytics-header">
          <div>
            <h1>Analytics</h1>
          </div>
        </div>
        <p className="transaction-error">{error}</p>
      </div>
    );
  }

  const incomeTotals = {};

  selectedMonthTransactions
    .filter((transaction) => transaction.type === "income")
    .forEach((transaction) => {
      const category = transaction.category;

      incomeTotals[category] =
        (incomeTotals[category] || 0) + Number(transaction.amount);
    });

  const incomeData = Object.entries(incomeTotals)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p>Explore your spending patterns and annual cashflow trends.</p>
        </div>

        <div className="analytics-filters">
          <select
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          >
            {MONTHS.map((month, index) => (
              <option key={month} value={String(index + 1)}>
                {month}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(event) => setSelectedYear(event.target.value)}
          >
            {years.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="analytics-summary">
        <div className="analytics-card income-card">
          <div className="kpi-top-row">
            <p>Total Income</p>
            <span className="kpi-badge income">Inflow</span>
          </div>
          <h2>{formatCurrency(totalIncome)}</h2>
        </div>

        <div className="analytics-card expense-card">
          <div className="kpi-top-row">
            <p>Total Expenses</p>
            <span className="kpi-badge expense">Outflow</span>
          </div>
          <h2>{formatCurrency(totalExpenses)}</h2>
        </div>

        <div className="analytics-card balance-card">
          <div className="kpi-top-row">
            <p>Net Balance</p>
            <span className="kpi-badge balance">Net</span>
          </div>
          <h2>{formatCurrency(netBalance)}</h2>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="analytics-chart-card monthly-chart-card">
          <h3>Monthly Income vs Expenses</h3>
          <p>Full-year comparison for {selectedYear}</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#64748B", fontSize: 12 }}
                  axisLine={{ stroke: "#E2E8F0" }}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    value >= 1000 ? `₹${value / 1000}k` : `₹${value}`
                  }
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#DC2626"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="top-categories-card">
            <h3>Top Spending Categories</h3>
            <p>Category share for {MONTHS[Number(selectedMonth) - 1]}</p>

            {topSpendingCategories.length === 0 ? (
              <div className="analytics-empty">
                No spending data available for this month.
              </div>
            ) : (
              <div className="top-categories-list">
                {topSpendingCategories.map((category) => (
                  <div className="top-category-item" key={category.name}>
                    <div className="top-category-info">
                      <strong>{category.name}</strong>
                      <span>{formatCurrency(category.amount)}</span>
                    </div>

                    <div className="category-progress-track">
                      <div
                        className="category-progress-fill"
                        style={{ width: `${category.percentage}%` }}
                      />
                    </div>

                    <small>{category.percentage.toFixed(1)}% of expenses</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="analytics-breakdown-row">
          <div className="analytics-chart-card">
            <h3>Expense Breakdown</h3>
            <p>
              Spending distribution for {MONTHS[Number(selectedMonth) - 1]}
            </p>

            {expenseData.length === 0 ? (
              <div className="analytics-empty">
                No expense data for this month.
              </div>
            ) : (
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseData}
                      dataKey="amount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={105}
                      innerRadius={60}
                      paddingAngle={3}
                    >
                      {expenseData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E2E8F0",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="analytics-chart-card">
            <h3>Income Breakdown</h3>
            <p>Income sources for {MONTHS[Number(selectedMonth) - 1]}</p>

            {incomeData.length === 0 ? (
              <div className="analytics-empty">
                No income data for this month.
              </div>
            ) : (
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomeData}
                      dataKey="amount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={105}
                      innerRadius={60}
                      paddingAngle={3}
                    >
                      {incomeData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E2E8F0",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;