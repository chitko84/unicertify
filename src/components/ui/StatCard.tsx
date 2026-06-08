type StatCardProps = {
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
};

export default function StatCard({ label, value, note, icon }: StatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-3 text-3xl font-bold text-ink">{value}</p>
        </div>
        <div className="rounded-md bg-brand-50 p-3 text-brand-700">{icon}</div>
      </div>
      <p className="mt-4 text-sm text-muted">{note}</p>
    </div>
  );
}
