import { ArrowRight, BadgeCheck, ClipboardList, QrCode, UsersRound } from "lucide-react";
import Card from "../components/ui/Card";
import { ButtonLink } from "../components/ui/Button";

const highlights = [
  {
    title: "Plan events",
    text: "Keep basic event details, dates, committees, and participant lists in one place.",
    icon: ClipboardList,
  },
  {
    title: "Record attendance",
    text: "Give volunteers a clear screen for marking who joined an event.",
    icon: UsersRound,
  },
  {
    title: "Issue certificates",
    text: "Prepare certificate records that can be checked later by students or staff.",
    icon: BadgeCheck,
  },
];

export default function Home() {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.1fr_0.9fr] md:items-center lg:py-16">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-700">
              University events made simple
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-ink sm:text-5xl">
              UniCertify helps campus teams manage events and certificates with less confusion.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
              Built for student clubs, faculty staff, event organizers, and volunteers who need a
              clean tool that is easy to learn.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/dashboard">
                Open dashboard <ArrowRight size={18} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/verify" variant="secondary">
                Verify a certificate
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-5">
            <div className="rounded-lg bg-white p-5 shadow-soft">
              <div className="flex items-center gap-3 border-b border-line pb-4">
                <div className="rounded-md bg-brand-50 p-3 text-brand-700">
                  <QrCode size={24} aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-ink">Certificate Check</p>
                  <p className="text-sm text-muted">Fast status lookup for students and staff</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 text-sm">
                <div className="flex justify-between rounded-md bg-surface px-4 py-3">
                  <span className="text-muted">Event</span>
                  <span className="font-medium text-ink">Leadership Camp</span>
                </div>
                <div className="flex justify-between rounded-md bg-surface px-4 py-3">
                  <span className="text-muted">Participant</span>
                  <span className="font-medium text-ink">Aisha Rahman</span>
                </div>
                <div className="flex justify-between rounded-md bg-brand-50 px-4 py-3">
                  <span className="text-brand-800">Status</span>
                  <span className="font-semibold text-brand-800">Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-10">
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map(({ title, text, icon: Icon }) => (
            <Card key={title}>
              <div className="mb-4 inline-flex rounded-md bg-brand-50 p-3 text-brand-700">
                <Icon size={22} aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-ink">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
