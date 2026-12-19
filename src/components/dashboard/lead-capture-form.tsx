
"use client";

import { useState, type FormEvent } from "react";

export function LeadCaptureForm({
  analysisId,
}: {
  analysisId: string;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.get("email"),
          company: formData.get("company"),
          role: formData.get("role"),
          monthlySpendBand: formData.get("monthlySpendBand"),
          consent: formData.get("consent") === "on",
          analysisId,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to submit information.");
      }

      setMessage("Thank you! Your information has been submitted.");
      form.reset();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full rounded-md border px-3 py-2"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="company" className="mb-1 block text-sm font-medium">
          Company Name
        </label>
        <input
          id="company"
          name="company"
          required
          maxLength={200}
          className="w-full rounded-md border px-3 py-2"
          placeholder="Your company"
        />
      </div>

      <div>
        <label htmlFor="role" className="mb-1 block text-sm font-medium">
          Your Role
        </label>
        <input
          id="role"
          name="role"
          required
          maxLength={100}
          className="w-full rounded-md border px-3 py-2"
          placeholder="Developer, CTO, Founder..."
        />
      </div>

      <div>
        <label
          htmlFor="monthlySpendBand"
          className="mb-1 block text-sm font-medium"
        >
          Monthly AI Spending
        </label>
        <select
          id="monthlySpendBand"
          name="monthlySpendBand"
          required
          className="w-full rounded-md border px-3 py-2"
          defaultValue=""
        >
          <option value="" disabled>Select spending range</option>
          <option value="Under $100">Under $100</option>
          <option value="$100-$500">$100–$500</option>
          <option value="$500-$1,000">$500–$1,000</option>
          <option value="$1,000-$5,000">$1,000–$5,000</option>
          <option value="$5,000+">$5,000+</option>
        </select>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-1"
        />
        <span>
          I agree to submit my information for follow-up regarding
          LLM cost optimization.
        </span>
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-primary px-5 py-2 text-primary-foreground disabled:opacity-50"
      >
        {isSubmitting ? "Submitting..." : "Submit Information"}
      </button>

      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </form>
  );
}
