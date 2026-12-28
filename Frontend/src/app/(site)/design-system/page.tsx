
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/layout/section-heading";

export default function Home() {
  return (
    <main className="min-h-screen py-12 sm:py-16">
      <Container className="space-y-14">
        {/* Brand introduction */}
        <section className="space-y-6">
          <div className="inline-flex items-center rounded-full bg-secondary px-4 py-2 text-sm font-medium text-primary">
            Opportunity Design System
          </div>

          <PageHeader
            eyebrow="ONE PLATFORM. ENDLESS POSSIBILITIES."
            title="Build your next opportunity."
            description="A unified platform connecting talented professionals, employers, and freelancers through meaningful opportunities."
            action={
              <>
                <Button variant="outline">Explore projects</Button>
                <Button>Get started</Button>
              </>
            }
          />
        </section>

        {/* Brand palette */}
        <section className="space-y-6">
          <SectionHeading
            title="Brand colors"
            description="The foundational color palette of Opportunity."
          />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { name: "Forest Green", hex: "#174C3C", color: "bg-[#174C3C]", text: "text-white" },
              { name: "Amber Gold", hex: "#D9A441", color: "bg-[#D9A441]", text: "text-[#202923]" },
              { name: "Off-white", hex: "#F7F6F0", color: "bg-[#F7F6F0]", text: "text-[#202923]" },
              { name: "White", hex: "#FFFFFF", color: "bg-white border border-border", text: "text-[#202923]" },
              { name: "Ink", hex: "#202923", color: "bg-[#202923]", text: "text-white" },
            ].map((item) => (
              <div key={item.name} className="space-y-2">
                <div className={`flex h-24 items-end rounded-xl p-3 ${item.color}`}>
                  <span className={`text-sm font-medium ${item.text}`}>
                    {item.hex}
                  </span>
                </div>
                <p className="text-sm font-medium">{item.name}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-6">
          <SectionHeading
            title="Typography"
            description="A clear hierarchy for headings, descriptions, and supporting text."
          />

          <div className="space-y-4 rounded-xl border bg-card p-6">
            <h1 className="text-4xl font-bold tracking-tight">
              Heading One
            </h1>
            <h2 className="text-2xl font-semibold">
              Heading Two
            </h2>
            <h3 className="text-xl font-semibold">
              Heading Three
            </h3>
            <p className="text-base leading-7 text-muted-foreground">
              Body text provides readable descriptions for projects,
              opportunities, professional profiles, and other content.
            </p>
            <p className="text-sm text-muted-foreground">
              Supporting text and metadata.
            </p>
          </div>
        </section>

        {/* Buttons */}
        <section className="space-y-6">
          <SectionHeading
            title="Button variants"
            description="Consistent actions across the application."
          />

          <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-6">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Text link</Button>
          </div>

          <SectionHeading title="Button sizes" />

          <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-6">
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
          </div>
        </section>

        {/* Example card */}
        <section className="space-y-6">
          <SectionHeading
            title="Content cards"
            description="A preview of the surface styling used throughout Opportunity."
          />

          <div className="grid gap-5 md:grid-cols-2">
            <article className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
              <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                Freelance project
              </span>

              <div className="space-y-2">
                <h3 className="text-xl font-semibold">
                  Frontend Developer
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  Help build a responsive web application using modern
                  frontend technologies.
                </p>
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <span className="text-sm font-medium">৳15,000–30,000</span>
                <Button size="sm">View details</Button>
              </div>
            </article>

            <article className="space-y-4 rounded-xl border border-[#D9A441]/50 bg-card p-6 shadow-sm">
              <span className="inline-flex rounded-full bg-[#F8EFD9] px-3 py-1 text-xs font-semibold text-[#79571B]">
                Featured
              </span>

              <div className="space-y-2">
                <h3 className="text-xl font-semibold">
                  Find your next opportunity
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  Connect with employers and discover projects that match
                  your professional skills.
                </p>
              </div>

              <Button variant="outline" className="w-full">
                Explore opportunities
              </Button>
            </article>
          </div>
        </section>

        <footer className="border-t pt-6 text-center text-sm text-muted-foreground">
          Opportunity — One Platform, Endless Possibilities.
        </footer>
      </Container>
    </main>
  );
}
