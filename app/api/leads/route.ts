import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { leads } from "@/db/schema";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  budgetRange: z.enum(["<5k", "5k-20k", "20k+"], {
    message: "Please select a budget range",
  }),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = leadSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: z.flattenError(result.error) },
      { status: 400 },
    );
  }

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: result.data.name,
        email: result.data.email,
        budgetRange: result.data.budgetRange,
        message: result.data.message,
        status: "New",
      })
      .returning();

    return NextResponse.json(lead, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
