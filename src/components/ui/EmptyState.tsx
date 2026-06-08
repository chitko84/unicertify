type EmptyStateProps = {
  title: string;
  message: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
};

export default function EmptyState({ title, message, action, icon }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-brand-200 bg-white p-8 text-center shadow-soft sm:p-10">
      {icon ? (
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          {icon}
        </div>
      ) : null}
      <h2 className="text-2xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted">{message}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
