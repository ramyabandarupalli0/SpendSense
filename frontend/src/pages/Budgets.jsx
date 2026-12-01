import { useEffect, useState } from "react";
import { apiFetch } from "../api";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function Budgets() {
  const today = new Date();

  const [budgets, setBudgets] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(
    String(today.getMonth() + 1)
  );

  const [selectedYear, setSelectedYear] = useState(
    String(today.getFullYear())
  );

  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const years = Array.from(
    { length: 6 },
    (_, index) => today.getFullYear() - index
  );

  // Fetch budgets for the selected month and year
  useEffect(() => {
    const fetchBudgets = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiFetch(
          `/budgets?month=${selectedMonth}&year=${selectedYear}`
        );

        setBudgets(data);
      } catch (err) {
        setError(err.message || "Unable to load budgets.");
      } finally {
        setLoading(false);
      }
    };

    fetchBudgets();
  }, [selectedMonth, selectedYear]);

  // Summary calculations
  const totalBudget = budgets.reduce(
    (total, budget) => total + Number(budget.amount),
    0
  );

  const totalSpent = budgets.reduce(
    (total, budget) => total + Number(budget.spent),
    0
  );

  const remaining = totalBudget - totalSpent;

  const totalPercentage =
    totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Reset form
  function resetForm() {
    setCategory("");
    setAmount("");
    setEditingId(null);
  }

  // Add or update budget
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!category.trim() || !amount || Number(amount) <= 0) {
      setError("Enter a valid category and budget amount.");
      return;
    }

    const payload = {
      category: category.trim(),
      amount: Number(amount),
      month: Number(selectedMonth),
      year: Number(selectedYear),
    };

    setSaving(true);

    try {
      if (editingId) {
        await apiFetch(`/budgets/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        setMessage("Budget updated successfully.");
      } else {
        await apiFetch("/budgets", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        setMessage("Budget created successfully.");
      }

      resetForm();

      const data = await apiFetch(
        `/budgets?month=${selectedMonth}&year=${selectedYear}`
      );

      setBudgets(data);
    } catch (err) {
      setError(err.message || "Unable to save budget.");
    } finally {
      setSaving(false);
    }
  }

  // Start editing
  function handleEdit(budget) {
    setEditingId(budget.id);
    setCategory(budget.category);
    setAmount(String(budget.amount));

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Delete budget
  async function handleDelete(budgetId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await apiFetch(`/budgets/${budgetId}`, {
        method: "DELETE",
      });

      setBudgets((previous) =>
        previous.filter((budget) => budget.id !== budgetId)
      );

      if (editingId === budgetId) {
        resetForm();
      }

      setMessage("Budget deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete budget.");
    }
  }

  return (
    <div className="budgets-page">
      {/* Header */}
      <div className="budgets-header">
        <div>
          <h1>My Budgets</h1>
          <p>Set monthly spending caps and monitor category utilization.</p>
        </div>

        <div className="budgets-filters">
          <select
            value={selectedMonth}
            onChange={(e) => {
              resetForm();
              setSelectedMonth(e.target.value);
            }}
          >
            {MONTHS.map((month, index) => (
              <option key={month} value={index + 1}>
                {month}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => {
              resetForm();
              setSelectedYear(e.target.value);
            }}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notifications */}
      {error && <div className="budget-message error">{error}</div>}
      {message && <div className="budget-message success">{message}</div>}

      {/* Summary */}
      <div className="budget-summary">
        <div className="budget-summary-card balance-card">
          <p>Total Allocated</p>
          <h2>{formatCurrency(totalBudget)}</h2>
        </div>

        <div className="budget-summary-card expense-card">
          <p>Total Spent</p>
          <h2>{formatCurrency(totalSpent)}</h2>
        </div>

        <div className="budget-summary-card income-card">
          <p>Remaining Budget</p>
          <h2 className={remaining < 0 ? "negative-value" : ""}>
            {formatCurrency(remaining)}
          </h2>
        </div>
      </div>

      {/* Overall progress */}
      {totalBudget > 0 && (
        <div className="overall-budget-card">
          <div className="overall-budget-info">
            <h3>Overall Budget Utilization</h3>
            <span>{totalPercentage.toFixed(1)}%</span>
          </div>

          <div className="budget-progress-track">
            <div
              className={`budget-progress-fill ${
                totalPercentage > 100
                  ? "exceeded"
                  : totalPercentage >= 80
                    ? "warning"
                    : ""
              }`}
              style={{
                width: `${Math.min(totalPercentage, 100)}%`,
              }}
            />
          </div>

          <p>
            {formatCurrency(totalSpent)} spent out of{" "}
            {formatCurrency(totalBudget)}
          </p>
        </div>
      )}

      {/* Add / Edit Form */}
      <div className="budget-form-card">
        <h3>{editingId ? "Edit Category Budget" : "Create New Budget"}</h3>

        <form onSubmit={handleSubmit} className="budget-form">
          <div className="budget-input-group">
            <label htmlFor="budget-category">Category</label>

            <input
              id="budget-category"
              type="text"
              placeholder="e.g. Food, Travel, Shopping"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="budget-input-group">
            <label htmlFor="budget-amount">Monthly Limit (₹)</label>

            <input
              id="budget-amount"
              type="number"
              placeholder="Enter budget amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0.01"
              step="0.01"
              required
            />
          </div>

          <div className="budget-form-actions">
            <button
              type="submit"
              disabled={saving}
              className="budget-submit-btn"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Budget"
                  : "Add Budget"}
            </button>

            {editingId && (
              <button
                type="button"
                className="budget-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Category budgets */}
      <div className="category-budgets-section">
        <div className="category-budgets-header">
          <div>
            <h3>Category Budgets</h3>
            <p>
              {MONTHS[Number(selectedMonth) - 1]} {selectedYear}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="budget-empty">Loading budgets...</p>
        ) : budgets.length === 0 ? (
          <div className="budget-empty">
            <h3>No budgets created yet</h3>
            <p>
              Create your first category budget above to start tracking your
              monthly spending limits.
            </p>
          </div>
        ) : (
          <div className="category-budgets-grid">
            {budgets.map((budget) => {
              const percentage = Number(budget.percentage);

              const statusClass =
                percentage > 100
                  ? "exceeded"
                  : percentage >= 80
                    ? "warning"
                    : "on-track";

              const statusText =
                percentage > 100
                  ? "Budget exceeded"
                  : percentage >= 80
                    ? "Approaching limit"
                    : "On track";

              return (
                <div className="category-budget-card" key={budget.id}>
                  <div className="category-budget-top">
                    <div>
                      <h4>{budget.category}</h4>
                      <span className={`budget-status ${statusClass}`}>
                        {statusText}
                      </span>
                    </div>

                    <div className="budget-card-actions">
                      <button type="button" onClick={() => handleEdit(budget)}>
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-budget-btn"
                        onClick={() => handleDelete(budget.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="category-budget-amounts">
                    <div>
                      <span>Spent</span>
                      <strong>{formatCurrency(budget.spent)}</strong>
                    </div>

                    <div>
                      <span>Limit</span>
                      <strong>{formatCurrency(budget.amount)}</strong>
                    </div>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${statusClass}`}
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="category-budget-bottom">
                    <span>{percentage.toFixed(1)}% used</span>

                    <span
                      className={budget.remaining < 0 ? "negative-value" : ""}
                    >
                      {budget.remaining < 0
                        ? `${formatCurrency(Math.abs(budget.remaining))} over budget`
                        : `${formatCurrency(budget.remaining)} remaining`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Budgets;