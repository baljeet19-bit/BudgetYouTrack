import { useState } from "react";
import { validateCategory } from "../utils/finance.js";
import EmptyState from "../components/EmptyState.jsx";
import FieldError from "../components/FieldError.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { usePagination } from "../components/usePagination.js";

function Categories({ categories, onSaveCategory, onDeleteCategory }) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [message, setMessage] = useState("");
  const { itemsOnPage, ...pagination } = usePagination(categories, 6);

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
      <h1 className="page-title">Categories</h1>
      <p className="mt-2 text-sm text-muted">Organize transactions and budgets with shared categories.</p>
      <div className="management-grid">
        <form className="panel panel-padding" onSubmit={submit} noValidate>
          <h2 className="mb-3 text-xl font-bold">{editingId === null ? "Add Category" : "Edit Category"}</h2>
          <label htmlFor="category-name" className="mb-1 block font-medium">Category Name</label>
          <input id="category-name" className="control w-full min-w-0 rounded-xl px-3 py-2" placeholder="e.g. Healthcare" value={name} onChange={(event) => { setName(event.target.value); setError(""); setMessage(""); }} required aria-invalid={Boolean(error)} aria-describedby={error ? "category-name-error" : undefined} />
          <FieldError id="category-name-error" message={error} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="submit" className="primary-button rounded-xl px-4 py-2 font-medium"><i className={`fa-solid ${editingId === null ? "fa-plus" : "fa-check"} mr-2`} aria-hidden="true"></i>{editingId === null ? "Add Category" : "Save Category"}</button>
            {editingId !== null && <button type="button" className="control rounded-xl px-4 py-2" onClick={() => { reset(); setMessage(""); }}>Cancel</button>}
          </div>
          <p role="status" className="mt-2 text-sm text-success">{message}</p>
        </form>
        <section aria-label="All Categories">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Your Categories</h2><span className="text-sm text-muted">{categories.length} total</span></div>
          <FieldError message={deleteError} />
          {categories.length === 0 ? <EmptyState title="No categories yet" description="Add your first category to use it in transactions and budgets." icon="fa-tags" /> : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {itemsOnPage.map((category) => <article key={category.id} className="panel flex min-w-0 items-center gap-2 p-3">
                <i className="fa-solid fa-tag text-ink" aria-hidden="true"></i>
                <h3 className="min-w-0 flex-1 break-words font-medium">{category.name}</h3>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className="icon-button text-muted hover:bg-accent-soft" onClick={() => editCategory(category)} aria-label={`Edit category ${category.name}`}><i className="fa-solid fa-pen" aria-hidden="true"></i></button>
                  <button type="button" className="icon-button text-danger hover:bg-danger/10" onClick={() => deleteCategory(category)} aria-label={`Delete category ${category.name}`}><i className="fa-solid fa-trash" aria-hidden="true"></i></button>
                </div>
              </article>)}
            </div>
          )}
          <Pagination label="Categories pagination" {...pagination} />
        </section>
      </div>
    </main>
  );
}

export default Categories;
