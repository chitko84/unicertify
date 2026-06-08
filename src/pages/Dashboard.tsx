import { ArrowRight, CalendarPlus, ClipboardCheck, FileBadge, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";

const actions = [
  {
    title: "Create Event",
    description: "Set up a workshop, talk, camp, or faculty activity.",
    to: "/dashboard/events",
    icon: CalendarPlus,
  },
  {
    title: "Add Participants",
    description: "Import a student list or prepare names for check-in.",
    to: "/dashboard/participants",
    icon: UsersRound,
  },
  {
    title: "Mark Attendance",
    description: "Take attendance during an event with clear check-in buttons.",
    to: "/dashboard/attendance",
    icon: ClipboardCheck,
  },
  {
    title: "Generate Certificates",
    description: "Create certificates after attendance has been confirmed.",
    to: "/dashboard/certificates",
    icon: FileBadge,
  },
];

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-sm font-semibold text-brand-600">UniCertify Dashboard</p>
        <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
          What would you like to do today?
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">
          Choose one task to get started. Each step is designed for quick event setup, attendance,
          and certificate preparation.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {actions.map(({ title, description, to, icon: Icon }) => (
          <Link
            key={title}
            to={to}
            className="group flex min-h-56 flex-col justify-between rounded-lg border border-line bg-white p-6 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg focus-visible:outline-brand-300"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Icon size={28} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-2xl font-bold text-ink">{title}</span>
              <span className="mt-3 block text-base leading-7 text-muted">{description}</span>
            </span>
            <span className="mt-6 inline-flex items-center gap-2 text-base font-semibold text-brand-700">
              Start
              <ArrowRight size={20} aria-hidden="true" className="transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
