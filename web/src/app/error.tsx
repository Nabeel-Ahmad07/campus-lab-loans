"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-3xl px-4 pt-20 sm:px-6">
      <h1 className="text-4xl font-extrabold">The equipment list is not available</h1>
      <p className="mt-4 text-lg text-soft">The booking service did not answer. It may be starting up, so wait a few seconds and try again.</p>
      <button type="button" onClick={reset} className="btn btn-ink mt-8">Try again</button>
    </section>
  );
}
