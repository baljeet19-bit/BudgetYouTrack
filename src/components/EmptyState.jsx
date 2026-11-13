export default function EmptyState({ title, description, icon = "fa-inbox", children }) {
  return (
    <div className="empty-state flex flex-col items-center justify-center px-3 py-4 text-center">
      <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-muted">
        <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
      </span>
      <p className="font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
