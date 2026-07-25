import { desc } from "drizzle-orm";
import { signOut } from "@/auth";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { AdminDashboard } from "./admin-dashboard";

export default async function AdminPage() {
  const allLeads = await db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt));

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return <AdminDashboard initialLeads={allLeads} onSignOut={handleSignOut} />;
}
