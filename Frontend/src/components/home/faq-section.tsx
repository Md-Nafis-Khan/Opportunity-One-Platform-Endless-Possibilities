import { HomeChevronIcon } from "@/components/home/home-icons";

type FaqItem = {
  question: string;
  answer: string;
};

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is Opportunity?",
    answer:
      "A single board for jobs and freelance work. Build a profile, browse roles and briefs, apply or send proposals, and manage hiring as an organization.",
  },
  {
    question: "Is Opportunity free for job seekers?",
    answer:
      "Yes. Creating a profile, browsing the board, applying to jobs, and sending proposals for briefs are free for job seekers.",
  },
  {
    question: "What's the difference between a job and a freelance brief?",
    answer:
      "Jobs are roles posted by an organization, with a job type, location and work mode, and salary where provided. Briefs are project-based work with a scope, budget, and required skills; you pitch with a proposal.",
  },
  {
    question: "How do I apply for a job or pitch for a brief?",
    answer:
      "Once signed in, submit an application on a job or send a proposal on a brief, then track its status from your account.",
  },
  {
    question: "How does an organization start hiring?",
    answer:
      "Create an organization profile, add your team, and publish jobs or briefs to the board. Organizations can also request verification.",
  },
  {
    question: "What does the verified badge mean?",
    answer:
      "It shows that the organization's details have been reviewed and verified by Opportunity.",
  },
];

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="w-full bg-auth-paper font-auth-body"
    >
      <div className="mx-auto w-full max-w-[1180px] px-6 py-12 sm:px-10 sm:py-14 lg:py-16 xl:px-0">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-auth-amber" />
              <p className="text-[11px] font-normal uppercase leading-4 tracking-[0.18em] text-auth-muted">
                Good to know
              </p>
            </div>
            <h2
              id="faq-heading"
              className="font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-auth-green sm:text-[42px] lg:text-[46px]"
            >
              Frequently asked questions
            </h2>
            <p className="text-[14px] leading-6 text-auth-muted">
              Quick answers about finding work, hiring, and how the board works.
            </p>
          </div>

          <div className="rounded-[16px] bg-auth-green px-5 py-2 sm:px-8">
            {FAQ_ITEMS.map((item, index) => (
              <details
                key={item.question}
                open={index === 0}
                className="group border-b border-white/15 last:border-b-0"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] font-semibold leading-6 text-auth-paper transition-colors hover:text-auth-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber [&::-webkit-details-marker]:hidden sm:text-[18px] sm:leading-7">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-auth-paper transition-transform duration-200 group-hover:border-auth-amber/50 group-hover:text-auth-amber group-open:rotate-180 motion-reduce:transition-none"
                  >
                    <HomeChevronIcon className="size-4" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 pr-10 text-[14px] leading-6 text-[#c7d5ce] sm:text-[15px]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
