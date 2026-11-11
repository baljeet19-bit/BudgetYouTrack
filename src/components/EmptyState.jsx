export default function EmptyState({ title, description, icon = "fa-inbox", children }) {
  return (
    <div className="empty-state flex min-h-40 flex-col items-center justify-center px-5 py-8 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-muted">
        <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
      </span>
      <p className="font-medium text-ink">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm text-muted">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
