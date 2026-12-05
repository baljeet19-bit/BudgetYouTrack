import { useState } from "react";
import { Link } from "react-router";
import { toPaise, validateBudget } from "../utils/finance.js";
import FieldError from "./FieldError.jsx";

export default function BudgetForm({ categories, budgets, editingBudget, month, onSave, onCancel, disabled, categoriesReady }) {
  const emptyForm = { categoryId: "", amount: "", month };
  const [form, setForm] = useState(() => editingBudget ? { ...editingBudget } : emptyForm);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");

  const changeField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name === "categoryId" ? "category" : name]: "", duplicate: "" }));
    setSaveError("");
  };
  const fieldProps = (name, field = name) => ({
    id: `budget-${field}`, name, value: form[name], onChange: changeField,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `budget-${field}-error` : undefined,
    className: "control w-full min-w-0 px-3 py-2",
  });
  const submit = async (event) => {
    event.preventDefault();
    if (disabled) return;
    const category = categories.find(({ id }) => id === form.categoryId);
    const budget = { ...form, id: editingBudget?.id, category: category?.name };
    const nextErrors = validateBudget(budget, categories, budgets);
    if (/^0/.test(form.month)) nextErrors.month = "Choose a year from 1000 to 9999.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaveError("");
    try {
      await onSave(budget.id, {
        categoryId: form.categoryId,
        month: form.month,
        amount: (toPaise(form.amount) / 100).toFixed(2),
      });
      if (!editingBudget) setForm({ ...emptyForm, month: form.month });
    } catch (error) {
      setSaveError(error.response?.data?.message || "Could not save the budget.");
    }
  };

  return (
    <form className="panel panel-padding" onSubmit={submit} noValidate>
      <h2 className="mb-3 text-xl font-semibold">{editingBudget ? "Edit Budget" : "Add Budget"}</h2>
      <fieldset disabled={disabled} className="min-w-0">
        <div className="grid grid-cols-1 gap-2 md:max-xl:grid-cols-3">
          <div className="min-w-0">
            <label htmlFor="budget-category" className="mb-1 block font-semibold">Category</label>
            <select {...fieldProps("categoryId", "category")} required><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            <FieldError id="budget-category-error" message={errors.category} />
            {categoriesReady && categories.length === 0 && <p className="mt-2 text-sm text-muted">Add a category on the <Link to="/categories" className="text-brand underline">Categories page</Link> first.</p>}
          </div>
          <div className="min-w-0">
            <label htmlFor="budget-amount" className="mb-1 block font-semibold">Monthly Amount (₹)</label>
            <input {...fieldProps("amount")} type="number" min="0.01" step="0.01" placeholder="e.g. 10000" required />
            <FieldError id="budget-amount-error" message={errors.amount} />
          </div>
          <div className="min-w-0">
            <label htmlFor="budget-month" className="mb-1 block font-semibold">Budget Month</label>
            <input {...fieldProps("month")} type="month" required />
            <FieldError id="budget-month-error" message={errors.month} />
          </div>
        </div>
        <FieldError message={errors.duplicate} />
        <FieldError message={saveError} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="submit" className="primary-button px-4 py-2 font-semibold"><i className={`fa-solid ${editingBudget ? "fa-check" : "fa-plus"} mr-2`} aria-hidden="true"></i>{editingBudget ? "Save Budget" : "Add Budget"}</button>
          {editingBudget && <button type="button" className="control px-4 py-2" onClick={onCancel}>Cancel</button>}
        </div>
      </fieldset>
    </form>
  );
}
