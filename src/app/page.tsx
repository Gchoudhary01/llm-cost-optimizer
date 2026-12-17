import Link from "next/link";

export const metadata = {
  title: "LLM Cost Optimizer | Cut your AI API bill",
  description:
    "Enter your OpenAI, Anthropic, Gemini, Mistral, DeepSeek or open-weight usage and see how much cheaper models, caching and batch pricing could save you.",
};

const steps = [
  {
    title: "Describe your usage",
    body: "Pick the models you use today and enter monthly requests and average token counts for each workload.",
  },
  {
    title: "We run the numbers",
    body: "Deterministic code, not AI guesses, prices your current bill and each optimisation against official provider list prices.",
  },
  {
    title: "See your savings",
    body: "Get a per-workload breakdown of cheaper models, caching, batch and routing savings, with every assumption shown.",
  },
];

const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Open-weight models",
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-16">
      <section className="space-y-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Find out how much you&rsquo;re overpaying for LLM APIs
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          Compare your current AI spend against cheaper models and provider
          discounts across six providers. Free, no login required.
        </p>
        <div>
          <Link
            href="/analyzer"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Analyze my AI spend
          </Link>
        </div>
      </section>

      <section aria-labelledby="how-it-works" className="mt-20 space-y-8">
        <h2 id="how-it-works" className="text-center text-2xl font-semibold">
          How it works
        </h2>
        <ol className="grid gap-6 sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="space-y-2 rounded-xl border p-5">
              <span className="text-sm font-medium text-muted-foreground">
                Step {i + 1}
              </span>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="providers" className="mt-20 space-y-4 text-center">
        <h2 id="providers" className="text-2xl font-semibold">
          Covers six provider groups
        </h2>
        <ul className="flex flex-wrap justify-center gap-2">
          {providers.map((p) => (
            <li key={p} className="rounded-full border px-3 py-1 text-sm">
              {p}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Estimates use official list prices, last checked 2026-12-17. Your
          inputs stay in your browser until you request a report.
        </p>
      </section>
    </main>
  );
}