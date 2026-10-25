import type { ReactNode } from "react";
import { PageHero, Section } from "./Layout";

export function TextPage({ eyebrow, title, intro, sections, draft }: {
  eyebrow: string; title: string; intro?: ReactNode; draft?: boolean;
  sections: { h: string; p: ReactNode }[];
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title}>{intro}</PageHero>
      <Section className="max-w-3xl">
        {draft && (
          <div className="mb-8 rounded-xl border border-dashed border-primary bg-accent p-4 text-sm text-accent-foreground">
            Draft template — to be reviewed by a qualified legal advisor before launch.
          </div>
        )}
        <div className="space-y-8">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="text-xl font-bold">{s.h}</h2>
              <div className="mt-2 leading-relaxed text-muted-foreground">{s.p}</div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
