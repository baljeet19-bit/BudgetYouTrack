import { useState } from "react";
import { Link } from "react-router";
import { toPaise, validateTransaction } from "../utils/finance.js";
import FieldError from "./FieldError.jsx";

function AddTransaction({ categories, onSaveTransaction, editingTrans, onCancelEdit }) {
  const emptyForm = { title: "", amount: "", type: "", category: "", date: "" };
  const [form, setForm] = useState(() => editingTrans ? { ...editingTrans } : emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const changeField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setMessage("");
  };

  const fieldProps = (name) => ({
    id: `transaction-${name}`, name, value: form[name], onChange: changeField,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `transaction-${name}-error` : undefined,
    className: "control w-full min-w-0 rounded-xl px-3 py-2",
  });

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateTransaction(form, categories);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSaveTransaction({
      ...form, id: editingTrans?.id ?? crypto.randomUUID(),
      title: form.title.trim(), amount: toPaise(form.amount) / 100,
    });
    if (!editingTrans) {
      setForm(emptyForm);
      setMessage("Transaction added.");
    }
  }

  return (
    <form className="panel panel-padding" onSubmit={handleSubmit} noValidate aria-labelledby="transaction-form-heading">
      <h2 id="transaction-form-heading" className="mb-3 text-xl font-bold">{editingTrans ? "Edit Transaction" : "Add Transaction"}</h2>
      <label htmlFor="transaction-title" className="mb-1 block font-medium">Transaction Title</label>
      <input {...fieldProps("title")} type="text" placeholder="e.g. Groceries" required />
      <FieldError id="transaction-title-error" message={errors.title} />

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="transaction-amount" className="mb-1 block font-medium">Amount (₹)</label>
          <input {...fieldProps("amount")} type="number" min="0.01" step="0.01" placeholder="e.g. 500" required />
          <FieldError id="transaction-amount-error" message={errors.amount} />
        </div>
        <div className="min-w-0">
          <label htmlFor="transaction-date" className="mb-1 block font-medium">Date</label>
          <input {...fieldProps("date")} type="date" required />
          <FieldError id="transaction-date-error" message={errors.date} />
        </div>
        <div className="min-w-0">
          <label htmlFor="transaction-type" className="mb-1 block font-medium">Transaction Type</label>
          <select {...fieldProps("type")} required>
            <option value="">Select type</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <FieldError id="transaction-type-error" message={errors.type} />
        </div>
        <div className="min-w-0">
          <label htmlFor="transaction-category" className="mb-1 block font-medium">Category</label>
          <select {...fieldProps("category")} required>
            <option value="">Select category</option>
            {categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
          </select>
          <FieldError id="transaction-category-error" message={errors.category} />
          {categories.length === 0 && <p className="mt-2 text-sm text-muted">Add a category first on the <Link to="/categories" className="text-muted underline">Categories page</Link>.</p>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="submit" className="primary-button cursor-pointer rounded-xl px-4 py-2 font-medium">
          <i className={`fa-solid ${editingTrans ? "fa-pen" : "fa-plus"} mr-2`} aria-hidden="true"></i>
          {editingTrans ? "Update Transaction" : "Add Transaction"}
        </button>
        {editingTrans && <button type="button" onClick={onCancelEdit} className="control cursor-pointer rounded-xl px-4 py-2 font-medium">Cancel</button>}
      </div>
      <p className="mt-3 text-sm text-success" role="status">{message}</p>
    </form>
  );
}

export default AddTransaction;
