import { useState, useEffect } from "react";

function AddTransaction({
  onAddTransaction,
  editingTrans,
  onUpdateTransaction,
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    if (editingTrans) {
      setTitle(editingTrans.title);
      setAmount(editingTrans.amount);
      setType(editingTrans.type);
      setCategory(editingTrans.category);
      setDate(editingTrans.date);
    }
  }, [editingTrans]);

  function handleSubmit(e) {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (!title.trim() || !category) {
      alert("Please enter title and choose a category");
      return;
    }
    if (!type) {
      alert("Please choose a transaction type.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      alert("Please enter an amount greater than zero.");
      return;
    }

    const transactionData = {
      id: editingTrans ? editingTrans.id : crypto.randomUUID(),
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date,
    };

    if (editingTrans) {
      onUpdateTransaction(transactionData);
    } else {
      onAddTransaction(transactionData);
    }

    // Reset the fields for the next transaction.
    setTitle("");
    setAmount("");
    setType("");
    setCategory("");
    setDate("");
  }

  return (
    <form
      className="mt-8 rounded-lg bg-surface p-6 shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="mb-4 text-xl font-bold">
        {editingTrans ? "Edit Transaction" : "Add Transaction"}
      </h2>

      <label htmlFor="transaction-title" className="mb-2 block font-medium">
        Transaction Title
      </label>

      <input
        id="transaction-title"
        type="text"
        placeholder="e.g. Groceries"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="w-full rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-brand"
      />

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="transaction-amount"
            className="mb-2 block font-medium"
          >
            Amount (₹)
          </label>

          <input
            id="transaction-amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="e.g. 500"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#9f3e47]"
          />
        </div>

        <div>
          <label htmlFor="transaction-date" className="mb-2 block font-medium">
            Date
          </label>
          <input
            type="date"
            id="transaction-date"
            value={date}
            onChange={(e) => setDate(() => e.target.value)}
            className=" w-full rounded-lg border border-gray-300 p-3 focus: outline-none focus: ring-2 focus: ring-[#9f3e47]"
          />
        </div>
        <div>
          <label htmlFor="transaction-type" className="mb-2 block font-medium">
            Transaction Type
          </label>

          <select
            id="transaction-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#9f3e47]"
          >
            <option value="">Select type</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="transaction-category"
            className="mb-2 block font-medium"
          >
            Category
          </label>

          <select
            id="transaction-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#9f3e47]"
          >
            <option value="">Select category</option>
            <option value="Food">Food</option>
            <option value="Housing">Housing</option>
            <option value="Transport">Transport</option>
            <option value="Shopping">Shopping</option>
            <option value="Salary">Salary</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 cursor-pointer rounded-lg bg-[#9f3e47] px-5 py-3 font-medium text-white hover:opacity-90"
      >
        <i
          className={`fa-solid ${editingTrans ? "fa-pen" : "fa-plus"} mr-2`}
          aria-hidden="true"
        ></i>

        {editingTrans ? "Update Transaction" : "Add Transaction"}
      </button>
    </form>
  );
}

export default AddTransaction;
