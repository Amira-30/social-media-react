import { Orbit } from "lucide-react";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="bg-dots relative hidden overflow-hidden border-r border-line lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -left-32 -top-32 size-[420px] rounded-full bg-accent/10 blur-[110px]" />
        <div className="relative flex items-center gap-3 font-display text-2xl font-extrabold">
          <span className="grid size-11 place-items-center rounded-xl bg-accent text-ink"><Orbit size={24} strokeWidth={2.5} /></span>
          Orbit
        </div>
        <div className="relative">
          <h2 className="font-display text-5xl font-extrabold leading-[1.1]">
            Everything you share,<br /> <span className="text-accent">in one orbit.</span>
          </h2>
          <p className="mt-5 max-w-md text-muted">Post updates, drop photos, join the conversation and keep up with the people you care about.</p>
        </div>
        <p className="relative text-xs text-muted">© 2026 Orbit</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="fade-up w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 font-display text-xl font-extrabold lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-accent text-ink"><Orbit size={20} strokeWidth={2.5} /></span>Orbit
          </div>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
