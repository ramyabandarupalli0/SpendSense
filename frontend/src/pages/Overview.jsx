import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";

const currentDate = new Date();

const monthNames = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatCurrency(amount) {
  return currencyFormatter.format(Number(amount) || 0);
}

function formatDate(dateString) {
  if (!dateString) return "No date";

  const [year, month, day] = dateString.split("-");

  if (!year || !month || !day) return dateString;

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Overview() {
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());

  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchOverview() {
      setLoading(true);
      setError("");

      try {
        const [summaryData, transactionData] = await Promise.all([
          apiFetch(
            `/transactions/summary?month=${month}&year=${year}`
          ),
          apiFetch("/transactions"),
        ]);

        if (cancelled) return;

        setSummary(summaryData);
        setTransactions(
          Array.isArray(transactionData) ? transactionData : []
        );
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load overview.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchOverview();

    return () => {
      cancelled = true;
    };
  }, [month, year]);

  // Filter transactions for the selected month and year.
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      if (!transaction.date) return false;

      const [transactionYear, transactionMonth] =
        transaction.date.split("-");

      return (
        Number(transactionYear) === Number(year) &&
        Number(transactionMonth) === Number(month)
      );
    });
  }, [transactions, month, year]);

  // Recent five transactions.
  const recentTransactions = useMemo(() => {
    return [...filteredTransactions]
      .sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);

        if (dateComparison !== 0) return dateComparison;

        return Number(b.id) - Number(a.id);
      })
      .slice(0, 5);
  }, [filteredTransactions]);

  // Category-wise expense breakdown.
  const expenseBreakdown = useMemo(() => {
    const categoryTotals = {};

    filteredTransactions.forEach((transaction) => {
      if (transaction.type?.toLowerCase() !== "expense") return;

      const category = transaction.category || "Other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) +
        Number(transaction.amount);
    });

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        category,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  const totalCategoryExpenses = expenseBreakdown.reduce(
    (total, item) => total + item.amount,
    0
  );

  const monthlyIncome = Number(summary?.monthly_income) || 0;
  const monthlyExpenses = Number(summary?.monthly_expenses) || 0;
  const monthlyBalance = Number(summary?.monthly_balance) || 0;

  const comparisonMaximum = Math.max(
    monthlyIncome,
    monthlyExpenses,
    1
  );

  const years = Array.from(
    { length: 7 },
    (_, index) => currentDate.getFullYear() - 5 + index
  );

  return (
    <div className="overview-page">
      {/* HEADER */}
      <div className="overview-header">
        <div>
          <h1>Financial Overview</h1>
          <p>
            Summary for {monthNames[month - 1]} {year}
          </p>
        </div>

        <div className="overview-filters">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            aria-label="Select month"
          >
            {monthNames.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            aria-label="Select year"
          >
            {years.map((yearOption) => (
              <option key={yearOption} value={yearOption}>
                {yearOption}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="overview-error">
          {error}
          <button
            onClick={() => {
              setMonth((previous) => previous);
              setYear((previous) => previous);
            }}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="overview-loading">
          Loading financial overview...
        </div>
      ) : (
        !error &&
        summary && (
          <>
            {/* SUMMARY CARDS */}
            <section className="overview-summary">
              <div className="overview-summary-card income">
                <div className="kpi-top-row">
                  <span className="overview-card-label">Total Income</span>
                  <span className="kpi-badge income">Inflow</span>
                </div>
                <h2>{formatCurrency(monthlyIncome)}</h2>
                <small>Income received this month</small>
              </div>

              <div className="overview-summary-card expense">
                <div className="kpi-top-row">
                  <span className="overview-card-label">Total Expenses</span>
                  <span className="kpi-badge expense">Outflow</span>
                </div>
                <h2>{formatCurrency(monthlyExpenses)}</h2>
                <small>Expenses recorded this month</small>
              </div>

              <div className="overview-summary-card balance">
                <div className="kpi-top-row">
                  <span className="overview-card-label">Monthly Balance</span>
                  <span className="kpi-badge balance">Net</span>
                </div>
                <h2>{formatCurrency(monthlyBalance)}</h2>
                <small>Income minus expenses</small>
              </div>
            </section>

            {/* TWO-COLUMN INSIGHTS */}
            <div className="overview-grid-two">
              {/* INCOME VS EXPENSE */}
              <section className="overview-panel">
                <div className="overview-panel-header">
                  <div>
                    <h2>Income vs Expenses</h2>
                    <p>
                      Cashflow ratio for {monthNames[month - 1]} {year}
                    </p>
                  </div>
                </div>

                <div className="overview-comparison">
                  <div className="comparison-item">
                    <div className="comparison-label">
                      <span>Income</span>
                      <strong>{formatCurrency(monthlyIncome)}</strong>
                    </div>

                    <div className="comparison-track">
                      <div
                        className="comparison-fill income-fill"
                        style={{
                          width: `${(monthlyIncome / comparisonMaximum) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="comparison-item">
                    <div className="comparison-label">
                      <span>Expenses</span>
                      <strong>{formatCurrency(monthlyExpenses)}</strong>
                    </div>

                    <div className="comparison-track">
                      <div
                        className="comparison-fill expense-fill"
                        style={{
                          width: `${(monthlyExpenses / comparisonMaximum) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* CATEGORY BREAKDOWN */}
              <section className="overview-panel">
                <div className="overview-panel-header">
                  <div>
                    <h2>Expense Breakdown</h2>
                    <p>Top spending categories this month</p>
                  </div>

                  <Link to="/analytics">View Analytics →</Link>
                </div>

                {expenseBreakdown.length === 0 ? (
                  <div className="overview-empty">
                    No expenses recorded for this month.
                  </div>
                ) : (
                  <div className="overview-category-list">
                    {expenseBreakdown.map((item) => {
                      const percentage =
                        totalCategoryExpenses > 0
                          ? (item.amount / totalCategoryExpenses) * 100
                          : 0;

                      return (
                        <div
                          className="overview-category-item"
                          key={item.category}
                        >
                          <div className="overview-category-info">
                            <strong>{item.category}</strong>
                            <span>{formatCurrency(item.amount)}</span>
                          </div>

                          <div className="overview-category-track">
                            <div
                              className="overview-category-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <small>{percentage.toFixed(1)}% of expenses</small>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* RECENT TRANSACTIONS */}
            <section className="overview-panel">
              <div className="overview-panel-header">
                <div>
                  <h2>Recent Transactions</h2>
                  <p>
                    Latest activity for {monthNames[month - 1]} {year}
                  </p>
                </div>

                <Link to="/transactions">View All →</Link>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="overview-empty">
                  <h3>No transactions yet</h3>
                  <p>Transactions for this month will appear here.</p>
                  <Link to="/transactions">Go to Transactions →</Link>
                </div>
              ) : (
                <div className="overview-recent-list">
                  {recentTransactions.map((transaction) => {
                    const isIncome =
                      transaction.type?.toLowerCase() === "income";

                    return (
                      <div
                        className="overview-recent-item"
                        key={transaction.id}
                      >
                        <div
                          className={`overview-recent-icon ${
                            isIncome ? "income" : "expense"
                          }`}
                        >
                          {isIncome ? "↗" : "↙"}
                        </div>

                        <div className="overview-recent-details">
                          <strong>{transaction.category}</strong>
                          <span>{formatDate(transaction.date)}</span>
                        </div>

                        <strong
                          className={
                            isIncome
                              ? "overview-recent-income"
                              : "overview-recent-expense"
                          }
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )
      )}
    </div>
  );
}

export default Overview;