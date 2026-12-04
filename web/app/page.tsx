import { VERSION } from "@kampunglink/shared";
import { TextSizeSwitcher } from "@/components/TextSizeSwitcher";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-10 px-6 py-12">
      <header>
        <h1 className="font-display text-teal text-[2.5rem] font-bold leading-tight">
          KampungLink
        </h1>
        <p className="text-ink-muted mt-2">Someone is always looking out for you.</p>
      </header>

      <section className="bg-cream-deep rounded-3xl p-6">
        <TextSizeSwitcher />
        <p className="mt-6">This is how text will look. You can change it any time.</p>
      </section>

      <footer className="text-ink-muted mt-auto text-sm">v{VERSION}</footer>
    </main>
  );
}
