import { useState } from "react";
import { validateCategory } from "../utils/finance.js";
import EmptyState from "../components/EmptyState.jsx";
import FieldError from "../components/FieldError.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { usePagination } from "../components/usePagination.js";

function Categories({
  categories,
  loading,
  apiError,
  onRetry,
  onSaveCategory,
  onDeleteCategory,
}) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const { itemsOnPage, ...pagination } = usePagination(categories, 6);

  const reset = () => {
    setName("");
    setEditingId(null);
    setError("");
  };

  // Add or update category
  const submit = async (event) => {
    event.preventDefault();

    if (busy || loading || apiError) return;

    const validation = validateCategory(name, categories, editingId);

    setError(validation);

    if (validation) return;

    setBusy(true);
    setMessage("");
    setDeleteError("");

    try {
      await onSaveCategory({
        id: editingId,
        name: name.trim(),
      });

      setMessage(editingId === null ? "Category added." : "Category updated.");

      reset();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to save category.");
    } finally {
      setBusy(false);
    }
  };

  // Populate edit form
  const editCategory = (category) => {
    if (busy || loading || apiError) return;

    setEditingId(category.id);
    setName(category.name);
    setError("");
    setDeleteError("");
    setMessage("");

    document.getElementById("category-name")?.focus();
  };

  // Delete category
  const deleteCategory = async (category) => {
    if (busy || loading || apiError) return;

    setBusy(true);
    setDeleteError("");
    setMessage("");

    try {
      await onDeleteCategory(category.id);

      setMessage("Category deleted.");

      if (editingId === category.id) {
        reset();
      }
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Failed to delete category.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-container">
      <h1 className="page-title">Categories</h1>

      <p className="mt-2 text-sm text-muted">
        Organize transactions and budgets with shared categories.
      </p>

      <div className="management-grid">
        <form className="panel panel-padding" onSubmit={submit} noValidate>
          <h2 className="mb-3 text-xl font-semibold">
            {editingId === null ? "Add Category" : "Edit Category"}
          </h2>

          <label htmlFor="category-name" className="mb-1 block font-semibold">
            Category Name
          </label>

          <input
            id="category-name"
            className="control w-full min-w-0 px-3 py-2"
            placeholder="e.g. Healthcare"
            value={name}
            disabled={busy || loading}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
              setMessage("");
            }}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "category-name-error" : undefined}
          />

          <FieldError id="category-name-error" message={error} />

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="submit"
              className="primary-button px-4 py-2 font-semibold"
              disabled={busy || loading || Boolean(apiError)}
            >
              <i
                className={`fa-solid ${
                  editingId === null ? "fa-plus" : "fa-check"
                } mr-2`}
                aria-hidden="true"
              />

              {busy
                ? "Please wait..."
                : editingId === null
                  ? "Add Category"
                  : "Save Category"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="control px-4 py-2"
                disabled={busy || loading}
                onClick={() => {
                  reset();
                  setMessage("");
                }}
              >
                Cancel
              </button>
            )}
          </div>

          <p role="status" className="mt-2 text-sm text-success">
            {message}
          </p>
        </form>

        <section aria-label="All Categories">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">Your Categories</h2>

            {!loading && !apiError && (
              <span className="text-sm text-muted">
                {categories.length} total
              </span>
            )}
          </div>

          <FieldError message={deleteError} />

          {loading ? (
            <p role="status" className="text-sm text-muted">
              Loading categories…
            </p>
          ) : apiError ? (
            <div>
              <FieldError message={apiError} />

              <button
                type="button"
                className="control mt-3 px-4 py-2"
                onClick={onRetry}
              >
                Try again
              </button>
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              description="Add your first category to use it in transactions and budgets."
              icon="fa-tags"
            />
          ) : (
            <div className="grid grid-cols-1 gap-(--page-space) sm:grid-cols-2">
              {itemsOnPage.map((category) => (
                <article
                  key={category.id}
                  className="panel flex min-w-0 items-center gap-2 p-3"
                >
                  <i className="fa-solid fa-tag text-ink" aria-hidden="true" />

                  <h3 className="min-w-0 flex-1 break-words font-semibold">
                    {category.name}
                  </h3>

                  <div className="flex shrink-0 items-center gap-1">
                    {category.predefined && (
                      <span className="text-xs text-muted">Predefined</span>
                    )}
                    {category.editable && (
                      <button
                        type="button"
                        className="icon-button text-muted hover:bg-accent-soft"
                        onClick={() => editCategory(category)}
                        aria-label={`Edit category ${category.name}`}
                        disabled={busy || loading}
                      >
                        <i className="fa-solid fa-pen" aria-hidden="true" />
                      </button>
                    )}
                    {!category.predefined && (
                      <button
                        type="button"
                        className="icon-button text-danger hover:bg-danger/10"
                        onClick={() => deleteCategory(category)}
                        aria-label={`Delete category ${category.name}`}
                        disabled={busy || loading}
                      >
                        <i className="fa-solid fa-trash" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !apiError && categories.length > 0 && (
            <Pagination label="Categories pagination" {...pagination} />
          )}
        </section>
      </div>
    </main>
  );
}

export default Categories;
