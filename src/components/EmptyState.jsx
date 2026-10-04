export default function EmptyState({ title, description, icon = "fa-inbox", children }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/10 px-5 py-8 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-400/10 text-violet-300">
        <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
      </span>
      <p className="font-medium text-violet-100">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm text-violet-200/60">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
