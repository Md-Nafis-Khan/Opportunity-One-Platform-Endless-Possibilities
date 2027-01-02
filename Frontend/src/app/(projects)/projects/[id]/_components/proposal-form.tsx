
"use client";

import { useState, type FormEvent } from "react";
import type { ProjectPricingType } from "@/lib/project.types";

interface ProposalFormProps {
  projectId: string;
  projectType: ProjectPricingType;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

const MAX_PROPOSED_AMOUNT = 9999999999.99;

function isValidDecimal(value: string): boolean {
  return /^\d+(\.\d{1,2})?$/.test(value);
}

export default function ProposalForm({
  projectId,
  projectType,
}: ProposalFormProps) {
  const isHourly = projectType === "HOURLY";

  const [coverLetter, setCoverLetter] = useState("");
  const [proposedAmount, setProposedAmount] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    const trimmedLetter = coverLetter.trim();
    const amount = Number(proposedAmount);
    const rate = Number(proposedRate);

    if (trimmedLetter.length < 20 || trimmedLetter.length > 5000) {
      setMessage("Cover letter must contain 20–5000 characters.");
      setMessageType("error");
      return;
    }

    if (
      !proposedAmount ||
      !isValidDecimal(proposedAmount) ||
      !Number.isFinite(amount) ||
      amount < 0.01 ||
      amount > MAX_PROPOSED_AMOUNT
    ) {
      setMessage(
        "Enter a valid proposed amount between 0.01 and 9,999,999,999.99, with no more than two decimal places.",
      );
      setMessageType("error");
      return;
    }

    if (
      isHourly &&
      (
        !proposedRate ||
        !isValidDecimal(proposedRate) ||
        !Number.isFinite(rate) ||
        rate < 0.01
      )
    ) {
      setMessage(
        "Enter a valid hourly rate of at least 0.01, with no more than two decimal places.",
      );
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        coverLetter: trimmedLetter,
        proposedAmount: amount,
        ...(isHourly ? { proposedRate: rate } : {}),
      };

      const response = await fetch(
        `${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/proposals`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );

      const result = (await response.json().catch(() => null)) as
        | { message?: string | string[] }
        | null;

      if (response.status === 409) {
        setMessage(
          "You have already submitted a proposal for this project.",
        );
        setMessageType("error");
        return;
      }

      if (response.status === 401 || response.status === 403) {
        setMessage(
          "You are not authorized to submit a proposal. Please sign in with an eligible account.",
        );
        setMessageType("error");
        return;
      }

      if (!response.ok) {
        const serverMessage = Array.isArray(result?.message)
          ? result.message.join(", ")
          : result?.message;

        throw new Error(
          serverMessage || "Failed to submit your proposal.",
        );
      }

      setMessage("Your proposal has been submitted successfully.");
      setMessageType("success");
      setCoverLetter("");
      setProposedAmount("");
      setProposedRate("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-[#E5E7E1] bg-white p-6 sm:p-8">
      <div>
        <h2 className="text-xl font-semibold text-[#202923]">
          Submit a proposal
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#68736C]">
          Introduce yourself, explain your approach, and submit your proposed
          budget for this project.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="coverLetter"
            className="mb-2 block text-sm font-medium text-[#202923]"
          >
            Cover letter
          </label>

          <textarea
            id="coverLetter"
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
            minLength={20}
            maxLength={5000}
            required
            rows={7}
            placeholder="Explain why you are suitable for this project and how you plan to complete it..."
            className="w-full resize-y rounded-xl border border-[#DDE2DC] bg-white px-4 py-3 text-sm text-[#202923] outline-none transition placeholder:text-[#929A94] focus:border-[#174C3C] focus:ring-2 focus:ring-[#174C3C]/10"
          />

          <p className="mt-2 text-right text-xs text-[#68736C]">
            {coverLetter.length}/5000 characters (minimum 20)
          </p>
        </div>

        <div>
          <label
            htmlFor="proposedAmount"
            className="mb-2 block text-sm font-medium text-[#202923]"
          >
            Proposed amount
          </label>

          <input
            id="proposedAmount"
            type="number"
            min="0.01"
            max="9999999999.99"
            step="0.01"
            value={proposedAmount}
            onChange={(event) => setProposedAmount(event.target.value)}
            required
            placeholder="Enter your proposed amount"
            className="w-full rounded-xl border border-[#DDE2DC] bg-white px-4 py-3 text-sm text-[#202923] outline-none focus:border-[#174C3C] focus:ring-2 focus:ring-[#174C3C]/10"
          />
        </div>

        {isHourly && (
          <div>
            <label
              htmlFor="proposedRate"
              className="mb-2 block text-sm font-medium text-[#202923]"
            >
              Proposed hourly rate
            </label>

            <input
              id="proposedRate"
              type="number"
              min="0.01"
              step="0.01"
              value={proposedRate}
              onChange={(event) => setProposedRate(event.target.value)}
              required
              placeholder="Enter your hourly rate"
              className="w-full rounded-xl border border-[#DDE2DC] bg-white px-4 py-3 text-sm text-[#202923] outline-none focus:border-[#174C3C] focus:ring-2 focus:ring-[#174C3C]/10"
            />
          </div>
        )}

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border px-4 py-3 text-sm ${
              messageType === "success"
                ? "border-[#B9D8C4] bg-[#E8F0EB] text-[#174C3C]"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-xl bg-[#174C3C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#10392D] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? "Submitting..." : "Submit proposal"}
        </button>
      </form>
    </section>
  );
}
