import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function getTodayDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset();

  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
}

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    type: "expense",
    date: getTodayDate(),
  });

  const fetchTransactions = async () => {
    try {
      setError("");
      const data = await apiFetch("/transactions");
      setTransactions(data);
    } catch (err) {
      setError(err.message || "Unable to load transactions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    if (!showModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving) {
        closeModal();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showModal, saving]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddModal = () => {
    setEditingTransaction(null);

    setFormData({
      amount: "",
      category: "",
      type: "expense",
      date: getTodayDate(),
    });

    setFormError("");
    setSuccessMessage("");
    setShowModal(true);
  };

  const openEditModal = (transaction) => {
    setEditingTransaction(transaction);

    setFormData({
      amount: String(transaction.amount),
      category: transaction.category,
      type: transaction.type,
      date: transaction.date,
    });

    setFormError("");
    setSuccessMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingTransaction(null);
    setFormError("");
  };

  const openDeleteConfirmation = (transaction) => {
    setDeletingTransaction(transaction);
    setDeleteError("");
    setSuccessMessage("");
  };

  const closeDeleteConfirmation = () => {
    if (deleting) return;

    setDeletingTransaction(null);
    setDeleteError("");
  };

  const handleDelete = async () => {
    if (!deletingTransaction) return;

    setDeleting(true);
    setDeleteError("");
    setSuccessMessage("");

    try {
      await apiFetch(`/transactions/${deletingTransaction.id}`, {
        method: "DELETE",
      });

      setTransactions((previous) =>
        previous.filter(
          (transaction) => transaction.id !== deletingTransaction.id
        )
      );

      setDeletingTransaction(null);
      setSuccessMessage("Transaction deleted successfully!");
    } catch (err) {
      setDeleteError(err.message || "Unable to delete transaction.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const amount = Number(formData.amount);
    const category = formData.category.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Please enter a valid amount greater than zero.");
      return;
    }

    if (!category || category.length > 100) {
      setFormError("Category must contain between 1 and 100 characters.");
      return;
    }

    if (!formData.date) {
      setFormError("Please select a transaction date.");
      return;
    }

    const payload = {
      amount,
      category,
      type: formData.type,
      date: formData.date,
    };

    setSaving(true);

    try {
      if (editingTransaction) {
        const updatedTransaction = await apiFetch(
          `/transactions/${editingTransaction.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        setTransactions((previous) =>
          previous.map((transaction) =>
            transaction.id === editingTransaction.id
              ? (updatedTransaction ?? { ...transaction, ...payload })
              : transaction
          )
        );

        setSuccessMessage("Transaction updated successfully!");
      } else {
        const newTransaction = await apiFetch("/transactions", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setTransactions((previous) => [newTransaction, ...previous]);

        setSuccessMessage("Transaction added successfully!");
      }

      setShowModal(false);
      setEditingTransaction(null);
    } catch (err) {
      setFormError(err.message || "Unable to save transaction.");
    } finally {
      setSaving(false);
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesCategory = transaction.category
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesType =
      typeFilter === "all" || transaction.type === typeFilter;

    const txDate = transaction.date || transaction.Date || "";
    const matchesStartDate = !startDate || txDate >= startDate;
    const matchesEndDate = !endDate || txDate <= endDate;

    return (
      matchesCategory && matchesType && matchesStartDate && matchesEndDate
    );
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.date) - new Date(b.date);
      case "highest":
        return Number(b.amount) - Number(a.amount);
      case "lowest":
        return Number(a.amount) - Number(b.amount);
      case "newest":
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });

  const totalIncome = filteredTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const totalExpenses = filteredTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const netBalance = totalIncome - totalExpenses;

  return (
    <div className="transactions-page">
      <div className="transactions-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage, filter, and audit your income and expense ledger.</p>
        </div>

        <button className="add-transaction-btn" onClick={openAddModal}>
          + Add Transaction
        </button>
      </div>

      {successMessage && (
        <p className="transaction-success" role="status">
          {successMessage}
        </p>
      )}

      {loading && <p className="overview-loading">Loading transactions...</p>}

      {error && (
        <p className="transaction-error" role="alert">
          {error}
          <button onClick={fetchTransactions} className="retry-btn">
            Retry
          </button>
        </p>
      )}

      {!loading && !error && (
        <>
          <div className="transaction-summary">
            <div className="summary-card income-summary">
              <div className="kpi-top-row">
                <p>Filtered Income</p>
                <span className="kpi-badge income">Inflow</span>
              </div>
              <h2>
                ₹
                {totalIncome.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>

            <div className="summary-card expense-summary">
              <div className="kpi-top-row">
                <p>Filtered Expenses</p>
                <span className="kpi-badge expense">Outflow</span>
              </div>
              <h2>
                ₹
                {totalExpenses.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>

            <div className="summary-card balance-summary">
              <div className="kpi-top-row">
                <p>Net Cashflow</p>
                <span className="kpi-badge balance">Net</span>
              </div>
              <h2>
                ₹
                {netBalance.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>
          </div>

          <div className="transactions-toolbar">
            <div className="transaction-search">
              <input
                type="text"
                placeholder="Search transactions by category..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="transaction-filter-row">
              <div className="transaction-filters">
                <button
                  type="button"
                  className={typeFilter === "all" ? "active" : ""}
                  onClick={() => setTypeFilter("all")}
                >
                  All
                </button>
                <button
                  type="button"
                  className={typeFilter === "income" ? "active" : ""}
                  onClick={() => setTypeFilter("income")}
                >
                  Income
                </button>
                <button
                  type="button"
                  className={typeFilter === "expense" ? "active" : ""}
                  onClick={() => setTypeFilter("expense")}
                >
                  Expenses
                </button>
              </div>

              <div className="transaction-date-filters">
                <div>
                  <label htmlFor="start-date">From</label>
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    max={endDate || undefined}
                    onChange={(event) => setStartDate(event.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="end-date">To</label>
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(event) => setEndDate(event.target.value)}
                  />
                </div>

                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                    }}
                  >
                    Clear Dates
                  </button>
                )}
              </div>

              <div className="transaction-sort">
                <label htmlFor="transaction-sort">Sort by</label>
                <select
                  id="transaction-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest">Highest Amount</option>
                  <option value="lowest">Lowest Amount</option>
                </select>
              </div>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="transaction-empty">
              <h3>No matching transactions</h3>
              <p>
                Add a new transaction or adjust your active search and date
                filters.
              </p>

              <button className="add-transaction-btn" onClick={openAddModal}>
                + Add Transaction
              </button>
            </div>
          ) : (
            <div className="transactions-list">
              {sortedTransactions.map((transaction) => {
                const isIncome = transaction.type === "income";
                return (
                  <div key={transaction.id} className="transaction-item">
                    <div className="transaction-item-main">
                      <div
                        className={`overview-recent-icon ${
                          isIncome ? "income" : "expense"
                        }`}
                      >
                        {isIncome ? "↗" : "↙"}
                      </div>
                      <div>
                        <h3>{transaction.category}</h3>
                        <p>{transaction.date}</p>
                      </div>
                    </div>

                    <div className="transaction-item-actions">
                      <p
                        className={
                          isIncome
                            ? "transaction-income"
                            : "transaction-expense"
                        }
                      >
                        {isIncome ? "+" : "-"}₹
                        {Number(transaction.amount).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>

                      <button
                        type="button"
                        className="edit-transaction-btn"
                        onClick={() => openEditModal(transaction)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-transaction-btn"
                        onClick={() => openDeleteConfirmation(transaction)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showModal && (
        <div
          className="transaction-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              closeModal();
            }
          }}
        >
          <div
            className="transaction-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-modal-title"
          >
            <div className="transaction-modal-header">
              <div>
                <h2 id="transaction-modal-title">
                  {editingTransaction
                    ? "Edit Transaction"
                    : "Add Transaction"}
                </h2>

                <p>
                  {editingTransaction
                    ? "Update your transaction details."
                    : "Record a new income or expense entry."}
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>

            <form className="transaction-modal-form" onSubmit={handleSubmit}>
              <label>Transaction Type</label>

              <div className="transaction-type-options">
                <button
                  type="button"
                  className={
                    formData.type === "expense"
                      ? "selected expense-option"
                      : ""
                  }
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      type: "expense",
                    }))
                  }
                  disabled={saving}
                >
                  Expense
                </button>

                <button
                  type="button"
                  className={
                    formData.type === "income" ? "selected income-option" : ""
                  }
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      type: "income",
                    }))
                  }
                  disabled={saving}
                >
                  Income
                </button>
              </div>

              <label htmlFor="transaction-amount">Amount (₹)</label>

              <input
                id="transaction-amount"
                name="amount"
                type="number"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                required
                disabled={saving}
              />

              <label htmlFor="transaction-category">Category</label>

              <input
                id="transaction-category"
                name="category"
                type="text"
                placeholder="e.g. Food, Salary, Shopping"
                maxLength={100}
                value={formData.category}
                onChange={handleChange}
                required
                disabled={saving}
              />

              <label htmlFor="transaction-date">Date</label>

              <input
                id="transaction-date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                required
                disabled={saving}
              />

              {formError && (
                <p className="transaction-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="transaction-modal-actions">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingTransaction
                      ? "Update Transaction"
                      : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingTransaction && (
        <div
          className="transaction-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              closeDeleteConfirmation();
            }
          }}
        >
          <div
            className="delete-confirmation-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >
            <h2 id="delete-modal-title">Delete Transaction?</h2>
            <p>Are you sure you want to delete this transaction?</p>
            <div className="delete-transaction-details">
              <strong>{deletingTransaction.category}</strong>
              <span>
                {deletingTransaction.type === "income" ? "+" : "-"}₹
                {Number(deletingTransaction.amount).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <small>{deletingTransaction.date}</small>
            </div>
            <p className="delete-warning">This action cannot be undone.</p>
            {deleteError && (
              <p className="transaction-error" role="alert">
                {deleteError}
              </p>
            )}
            <div className="transaction-modal-actions">
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={closeDeleteConfirmation}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="confirm-delete-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Transaction"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;