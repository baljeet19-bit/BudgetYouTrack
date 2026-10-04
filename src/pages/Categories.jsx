import { useState } from "react";
import { validateCategory } from "../utils/finance.js";
import EmptyState from "../components/EmptyState.jsx";
import FieldError from "../components/FieldError.jsx";

function Categories({ categories, onSaveCategory, onDeleteCategory }) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [message, setMessage] = useState("");

  const reset = () => { setName(""); setEditingId(null); setError(""); };

  const submit = (event) => {
    event.preventDefault();
    const validation = validateCategory(name, categories, editingId);
    setError(validation);
    if (validation) return;
    onSaveCategory({ id: editingId ?? crypto.randomUUID(), name: name.trim() });
    setMessage(editingId === null ? "Category added." : "Category updated, including linked transactions and budgets.");
    setDeleteError("");
    reset();
  };

  const editCategory = (category) => {
    setEditingId(category.id); setName(category.name); setError(""); setDeleteError(""); setMessage("");
    document.getElementById("category-name")?.focus();
  };

  const deleteCategory = (category) => {
    const deletionError = onDeleteCategory(category);
    setDeleteError(deletionError); setMessage(deletionError ? "" : "Category deleted.");
    if (!deletionError && editingId === category.id) reset();
  };

  return (
    <main className="page-container">
      <h1 className="text-2xl font-bold">Categories</h1>
      <p className="mt-2 text-sm text-violet-200/60">Organize transactions and budgets with shared categories.</p>
      <form className="glass-panel mt-8 p-5 sm:p-6" onSubmit={submit} noValidate>
        <h2 className="mb-5 text-xl font-bold">{editingId === null ? "Add Category" : "Edit Category"}</h2>
        <label htmlFor="category-name" className="mb-2 block font-medium">Category Name</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="category-name" className="glass-control min-w-0 flex-1 rounded-xl p-3" placeholder="e.g. Healthcare" value={name} onChange={(event) => { setName(event.target.value); setError(""); setMessage(""); }} required aria-invalid={Boolean(error)} aria-describedby={error ? "category-name-error" : undefined} />
          <button type="submit" className="glass-button rounded-xl px-5 py-3 font-medium"><i className={`fa-solid ${editingId === null ? "fa-plus" : "fa-check"} mr-2`} aria-hidden="true"></i>{editingId === null ? "Add Category" : "Save Category"}</button>
          {editingId !== null && <button type="button" className="glass-control rounded-xl px-5 py-3" onClick={() => { reset(); setMessage(""); }}>Cancel</button>}
        </div>
        <FieldError id="category-name-error" message={error} />
        <p role="status" className="mt-3 text-sm text-emerald-300">{message}</p>
      </form>
      <FieldError message={deleteError} />
      <section className="mt-8" aria-label="All Categories">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Your Categories</h2><span className="text-sm text-violet-200/60">{categories.length} total</span></div>
        {categories.length === 0 ? <EmptyState title="No categories yet" description="Add your first category to use it in transactions and budgets." icon="fa-tags" /> : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => <article key={category.id} className="glass-panel flex min-w-0 items-center gap-3 p-5">
              <i className="fa-solid fa-tag text-brand" aria-hidden="true"></i>
              <h3 className="min-w-0 flex-1 break-words font-medium">{category.name}</h3>
              <div className="flex shrink-0 gap-1">
                <button type="button" className="icon-button text-violet-300 hover:bg-violet-400/10" onClick={() => editCategory(category)} aria-label={`Edit category ${category.name}`}><i className="fa-solid fa-pen" aria-hidden="true"></i></button>
                <button type="button" className="icon-button text-rose-400 hover:bg-rose-400/10" onClick={() => deleteCategory(category)} aria-label={`Delete category ${category.name}`}><i className="fa-solid fa-trash" aria-hidden="true"></i></button>
              </div>
            </article>)}
          </div>
        )}
      </section>
    </main>
  );
}

export default Categories;
