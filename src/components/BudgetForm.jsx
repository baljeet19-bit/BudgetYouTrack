import { useState } from "react";
import { Link } from "react-router";
import { toPaise, validateBudget } from "../utils/finance.js";
import FieldError from "./FieldError.jsx";

export default function BudgetForm({ categories, budgets, editingBudget, month, onSave, onCancel }) {
  const emptyForm = { category: "", amount: "", month };
  const [form, setForm] = useState(() => editingBudget ? { ...editingBudget } : emptyForm);
  const [errors, setErrors] = useState({});

  const changeField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "", duplicate: "" }));
  };
  const fieldProps = (name) => ({
    id: `budget-${name}`, name, value: form[name], onChange: changeField,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `budget-${name}-error` : undefined,
    className: "glass-control w-full min-w-0 rounded-xl p-3",
  });
  const submit = (event) => {
    event.preventDefault();
    const budget = { ...form, id: editingBudget?.id ?? crypto.randomUUID() };
    const nextErrors = validateBudget(budget, categories, budgets);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave({ ...budget, amount: toPaise(form.amount) / 100 });
    if (!editingBudget) setForm({ ...emptyForm, month: form.month });
  };

  return (
    <form className="glass-panel mt-8 p-5 sm:p-6" onSubmit={submit} noValidate>
      <h2 className="mb-5 text-xl font-bold">{editingBudget ? "Edit Budget" : "Add Budget"}</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="min-w-0">
          <label htmlFor="budget-category" className="mb-2 block font-medium">Category</label>
          <select {...fieldProps("category")} required><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}</select>
          <FieldError id="budget-category-error" message={errors.category} />
          {categories.length === 0 && <p className="mt-2 text-sm text-violet-200/70">Add a category on the <Link to="/categories" className="text-violet-200 underline">Categories page</Link> first.</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="budget-amount" className="mb-2 block font-medium">Monthly Amount (₹)</label>
          <input {...fieldProps("amount")} type="number" min="0.01" step="0.01" placeholder="e.g. 10000" required />
          <FieldError id="budget-amount-error" message={errors.amount} />
        </div>
        <div className="min-w-0">
          <label htmlFor="budget-month" className="mb-2 block font-medium">Budget Month</label>
          <input {...fieldProps("month")} type="month" required />
          <FieldError id="budget-month-error" message={errors.month} />
        </div>
      </div>
      <FieldError message={errors.duplicate} />
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="submit" className="glass-button rounded-xl px-5 py-3 font-medium"><i className={`fa-solid ${editingBudget ? "fa-check" : "fa-plus"} mr-2`} aria-hidden="true"></i>{editingBudget ? "Save Budget" : "Add Budget"}</button>
        {editingBudget && <button type="button" className="glass-control rounded-xl px-5 py-3" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
