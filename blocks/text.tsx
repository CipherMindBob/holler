import type { z } from "zod";
import type { TextSchema } from "./schemas";

export function Text({ heading, body }: z.infer<typeof TextSchema>) {
  return (
    <section className="mx-auto max-w-2xl px-6 py-12">
      {heading && <h2 className="mb-4 text-2xl font-semibold">{heading}</h2>}
      {body.split(/\n\s*\n/).map((p, i) => (
        <p key={i} className="mb-4 leading-7 text-muted-foreground">
          {p}
        </p>
      ))}
    </section>
  );
}