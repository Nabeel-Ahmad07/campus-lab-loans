import Link from "next/link";
import { ShadowBoard } from "@/components/shadow-board";

// SSG: nothing here depends on the request or on the API, so it is built once.
export const dynamic = "force-static";

const STEPS = [
  { title: "Ask for it", text: "Choose the equipment, how many units and a return date. Your request shows up in My loans straight away." },
  { title: "Staff approve", text: "The loan desk checks the request. You see the status change without reloading the page." },
  { title: "Collect it", text: "Pick it up from the lab named on the equipment page. Loans last up to 30 days." },
  { title: "Bring it back", text: "Staff mark it returned, and the units go back on the shelf for the next person." },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pt-16">
        <div>
          <h1 className="text-[2.75rem] font-extrabold leading-[0.98] sm:text-6xl lg:text-[4rem]">Take what you need off the board</h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-soft">
            Lab Loans is where students borrow campus lab equipment. See how many units are on the shelf right now, ask for
            some, and follow your loan until you bring it back.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/resources" className="btn btn-ink">Browse equipment</Link>
            <Link href="/dashboard" className="btn btn-line">See my loans</Link>
          </div>
        </div>
        <ShadowBoard />
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <h2 className="text-3xl font-extrabold">How a loan works</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="lg:pr-8">
              <div className="flex items-center" aria-hidden="true">
                <span className={`grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink font-bold ${i === STEPS.length - 1 ? "bg-ink text-white" : "bg-board"}`}>{i + 1}</span>
                {i < STEPS.length - 1 && <span className="hidden h-0.5 grow bg-ink lg:-mr-8 lg:block" />}
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 max-w-[34ch] leading-relaxed text-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
