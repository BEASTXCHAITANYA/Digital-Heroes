"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ElegantShape } from "@/components/ui/elegant-shape";

const budgetOptions = [
  { value: "<5k", label: "Less than $5k" },
  { value: "5k-20k", label: "$5k – $20k" },
  { value: "20k+", label: "$20k+" },
] as const;

const leadFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  budgetRange: z.enum(["<5k", "5k-20k", "20k+"], {
    message: "Please select a budget range",
  }),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

export default function Home() {
  const [submitState, setSubmitState] = useState<"idle" | "success" | "error">("idle");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: "",
      email: "",
      budgetRange: undefined,
      message: "",
    },
  });

  const onSubmit = async (values: LeadFormValues) => {
    setSubmitState("idle");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      setSubmitState("success");
      reset();
    } catch {
      setSubmitState("error");
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center bg-[#030303]">
      {/* Hero */}
      <section className="relative flex w-full min-h-[520px] flex-col items-center justify-center overflow-hidden bg-[#030303] px-6 py-20 sm:min-h-[620px] sm:py-28">
        <div
          className="absolute inset-0"
          style={{
            maskImage:
              "radial-gradient(ellipse 65% 65% at 50% 50%, black 45%, transparent 85%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 65% at 50% 50%, black 45%, transparent 85%)",
          }}
        >
          <ElegantShape
            delay={0.3}
            width={480}
            height={110}
            rotate={12}
            gradient="from-indigo-500/[0.15]"
            className="left-[-10%] top-[15%] md:left-[-5%] md:top-[18%]"
          />
          <ElegantShape
            delay={0.5}
            width={400}
            height={95}
            rotate={-15}
            gradient="from-rose-500/[0.15]"
            className="right-[-5%] top-[68%] md:right-[0%] md:top-[72%]"
          />
          <ElegantShape
            delay={0.4}
            width={260}
            height={70}
            rotate={-8}
            gradient="from-violet-500/[0.15]"
            className="bottom-[8%] left-[8%] md:bottom-[12%] md:left-[12%]"
          />
          <ElegantShape
            delay={0.6}
            width={180}
            height={55}
            rotate={20}
            gradient="from-amber-500/[0.15]"
            className="right-[15%] top-[10%] md:right-[20%] md:top-[12%]"
          />
          <ElegantShape
            delay={0.7}
            width={130}
            height={40}
            rotate={-25}
            gradient="from-cyan-500/[0.15]"
            className="left-[20%] top-[6%] md:left-[25%] md:top-[8%]"
          />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-5 text-center">
          <span className="animate-in fade-in slide-in-from-bottom-10 fill-mode-backwards duration-500 delay-500 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-300 uppercase">
            LeadDesk
          </span>
          <h1 className="animate-in fade-in slide-in-from-bottom-10 fill-mode-backwards duration-500 delay-100 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Turn website visitors into qualified leads
          </h1>
          <p className="animate-in fade-in slide-in-from-bottom-10 fill-mode-backwards duration-500 delay-200 max-w-md text-lg leading-7 text-white/60">
            LeadDesk captures, organizes, and routes every inbound lead so
            your sales team never misses an opportunity.
          </p>
        </div>
      </section>

      <main className="flex w-full max-w-2xl flex-1 flex-col items-center px-6 pt-14 pb-20 sm:pb-28">
        {/* Lead form */}
        <section className="w-full rounded-2xl border border-white/10 bg-zinc-900 p-8 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] sm:p-10">
          <h2 className="text-xl font-semibold text-zinc-50">
            Get in touch
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Tell us a bit about your project and we&apos;ll follow up shortly.
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-8 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="name"
                className="text-sm font-medium text-zinc-300"
              >
                Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                {...register("name")}
                aria-invalid={errors.name ? "true" : "false"}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-zinc-50 outline-none transition-colors duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/50"
                placeholder="Jane Doe"
              />
              {errors.name && (
                <p className="text-sm text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-zinc-300"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                aria-invalid={errors.email ? "true" : "false"}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-zinc-50 outline-none transition-colors duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/50"
                placeholder="jane@company.com"
              />
              {errors.email && (
                <p className="text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="budgetRange"
                className="text-sm font-medium text-zinc-300"
              >
                Budget range
              </label>
              <div className="relative">
                <select
                  id="budgetRange"
                  defaultValue=""
                  {...register("budgetRange")}
                  aria-invalid={errors.budgetRange ? "true" : "false"}
                  className="w-full appearance-none rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 pr-10 text-zinc-50 outline-none transition-colors duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/50"
                >
                  <option value="" disabled>
                    Select a range
                  </option>
                  {budgetOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              </div>
              {errors.budgetRange && (
                <p className="text-sm text-red-400">
                  {errors.budgetRange.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="message"
                className="text-sm font-medium text-zinc-300"
              >
                Message
              </label>
              <textarea
                id="message"
                rows={4}
                {...register("message")}
                aria-invalid={errors.message ? "true" : "false"}
                className="resize-none rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-zinc-50 outline-none transition-colors duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/50"
                placeholder="Tell us about your project..."
              />
              {errors.message && (
                <p className="text-sm text-red-400">
                  {errors.message.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:scale-[1.02] hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 disabled:hover:shadow-none"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>

            {submitState === "success" && (
              <p className="text-center text-sm font-medium text-green-400">
                Thanks! Your message has been sent — we&apos;ll be in touch soon.
              </p>
            )}
            {submitState === "error" && (
              <p className="text-center text-sm font-medium text-red-400">
                Something went wrong. Please try again.
              </p>
            )}
          </form>
        </section>

        <footer className="mt-16 pt-12 text-center">
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-600 hover:text-zinc-500 hover:underline"
          >
            Built for Digital Heroes Training Task
          </a>
        </footer>
      </main>
    </div>
  );
}
