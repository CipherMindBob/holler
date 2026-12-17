import Link from "next/link";
import type { z } from "zod";
import { buttonVariants } from "@/components/ui/button";
import type { HeroSchema } from "./schemas";

export function Hero({ title, subtitle, buttonText, buttonLink }: z.infer<typeof HeroSchema>) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
      {subtitle && <p className="mt-6 text-lg text-muted-foreground">{subtitle}</p>}
      {buttonText && buttonLink && (
        <Link href={buttonLink} className={buttonVariants({ size: "lg", className: "mt-10" })}>
          {buttonText}
        </Link>
      )}
    </section>
  );
}