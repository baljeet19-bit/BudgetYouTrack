import { useState } from "react";
import { Link } from "react-router";
import { toPaise, validateTransaction } from "../utils/finance.js";
import FieldError from "./FieldError.jsx";

const emptyForm = { title: "", amount: "", type: "", categoryId: "", date: "" };

function AddTransaction({
  categories,
  onSaveTransaction,
  editingTrans,
  onCancelEdit,
  disabled,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
}) {
  const [form, setForm] = useState(() =>
    editingTrans ? { ...editingTrans } : emptyForm,
  );
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");

  const changeField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name === "categoryId" ? "category" : name]: "" }));
    setSaveError("");
  };

  const fieldProps = (name, field = name) => ({
    id: `transaction-${field}`,
    name,
    value: form[name],
    onChange: changeField,
    disabled,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `transaction-${field}-error` : undefined,
    className: "control w-full min-w-0 px-3 py-2",
  });

  async function handleSubmit(event) {
    event.preventDefault();
    if (disabled) return;
    const category = categories.find(({ id }) => id === form.categoryId);
    const nextErrors = validateTransaction({ ...form, category: category?.name }, categories);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaveError("");
    try {
      await onSaveTransaction({
        title: form.title.trim(),
        amount: (toPaise(form.amount) / 100).toFixed(2),
        type: form.type,
        categoryId: form.categoryId,
        date: form.date,
      });
      if (!editingTrans) setForm(emptyForm);
    } catch (error) {
      setSaveError(error.response?.data?.message || "Failed to save transaction.");
    }
  }

  return (
    <form
      className="panel panel-padding"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="transaction-form-heading"
    >
      <h2 id="transaction-form-heading" className="mb-3 text-xl font-semibold">
        {editingTrans ? "Edit Transaction" : "Add Transaction"}
      </h2>
      <label htmlFor="transaction-title" className="mb-1 block font-semibold">
        Transaction Title
      </label>
      <input
        {...fieldProps("title")}
        type="text"
        placeholder="e.g. Groceries"
        required
      />
      <FieldError id="transaction-title-error" message={errors.title} />

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="min-w-0">
          <label
            htmlFor="transaction-amount"
            className="mb-1 block font-semibold"
          >
            Amount (₹)
          </label>
          <input
            {...fieldProps("amount")}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="e.g. 500"
            required
          />
          <FieldError id="transaction-amount-error" message={errors.amount} />
        </div>
        <div className="min-w-0">
          <label
            htmlFor="transaction-date"
            className="mb-1 block font-semibold"
          >
            Date
          </label>
          <input {...fieldProps("date")} type="date" required />
          <FieldError id="transaction-date-error" message={errors.date} />
        </div>
        <div className="min-w-0">
          <label
            htmlFor="transaction-type"
            className="mb-1 block font-semibold"
          >
            Transaction Type
          </label>
          <select {...fieldProps("type")} required>
            <option value="">Select type</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <FieldError id="transaction-type-error" message={errors.type} />
        </div>
        <div className="min-w-0">
          <label
            htmlFor="transaction-category"
            className="mb-1 block font-semibold"
          >
            Category
          </label>
          <select {...fieldProps("categoryId", "category")} required>
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <FieldError
            id="transaction-category-error"
            message={errors.category}
          />
          {categoriesLoading && <p role="status" className="mt-2 text-sm text-muted">Loading categories…</p>}
          {categoriesError && (
            <div className="mt-2">
              <FieldError message={categoriesError} />
              <button type="button" className="control mt-2 px-2 py-1 text-sm" onClick={onRetryCategories}>
                Retry categories
              </button>
            </div>
          )}
          {!categoriesLoading && !categoriesError && categories.length === 0 && (
            <p className="mt-2 text-sm text-muted">
              Add a category first on the{" "}
              <Link to="/categories" className="text-brand underline">
                Categories page
              </Link>
              .
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="submit" className="primary-button px-4 py-2" disabled={disabled}>
          <i
            className={`fa-solid ${editingTrans ? "fa-pen" : "fa-plus"} mr-2`}
            aria-hidden="true"
          ></i>
          {editingTrans ? "Update Transaction" : "Add Transaction"}
        </button>
        {editingTrans && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="control px-4 py-2"
            disabled={disabled}
          >
            Cancel
          </button>
        )}
      </div>
      <FieldError message={saveError} />
    </form>
  );
}

export default AddTransaction;
