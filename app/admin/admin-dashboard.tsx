"use client";

import { useMemo, useState } from "react";
import type { Lead } from "@/db/schema";
import { LEAD_STATUSES } from "@/db/schema";

const MESSAGE_PREVIEW_LENGTH = 60;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

type LeadStatus = (typeof LEAD_STATUSES)[number];

export function AdminDashboard({
  initialLeads,
  onSignOut,
}: {
  initialLeads: Lead[];
  onSignOut: () => Promise<void>;
}) {
  const [leads, setLeads] = useState(initialLeads);
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return leads;
    return leads.filter(
      (lead) =>
        lead.name.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query),
    );
  }, [leads, search]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    const previousStatus = leads.find((lead) => lead.id === id)?.status;

    setLeads((prev) =>
      prev.map((lead) => (lead.id === id ? { ...lead, status } : lead)),
    );
    setPendingIds((prev) => new Set(prev).add(id));

    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }
    } catch {
      if (previousStatus) {
        setLeads((prev) =>
          prev.map((lead) =>
            lead.id === id ? { ...lead, status: previousStatus } : lead,
          ),
        );
      }
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-10">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Leads
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {leads.length} total
            </p>
          </div>
          <form action={onSignOut}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Sign out
            </button>
          </form>
        </div>

        <div className="mt-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full max-w-sm rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </div>

        <div className="mt-6 flex-1 overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-zinc-100 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Name
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Email
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Budget range
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Message
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Status
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Created
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead, index) => {
                const isExpanded = expandedIds.has(lead.id);
                const isLong = lead.message.length > MESSAGE_PREVIEW_LENGTH;
                const displayMessage =
                  isExpanded || !isLong
                    ? lead.message
                    : `${lead.message.slice(0, MESSAGE_PREVIEW_LENGTH)}...`;

                return (
                  <tr
                    key={lead.id}
                    className={
                      index % 2 === 0
                        ? "bg-white dark:bg-zinc-950"
                        : "bg-zinc-50 dark:bg-zinc-900/50"
                    }
                  >
                    <td className="px-4 py-3 align-top text-zinc-900 dark:text-zinc-100">
                      {lead.name}
                    </td>
                    <td className="px-4 py-3 align-top text-zinc-600 dark:text-zinc-400">
                      {lead.email}
                    </td>
                    <td className="px-4 py-3 align-top text-zinc-600 dark:text-zinc-400">
                      {lead.budgetRange}
                    </td>
                    <td className="max-w-xs px-4 py-3 align-top text-zinc-600 dark:text-zinc-400">
                      {displayMessage}
                      {isLong && (
                        <button
                          type="button"
                          onClick={() => toggleExpanded(lead.id)}
                          className="ml-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          {isExpanded ? "show less" : "show more"}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <select
                        value={lead.status}
                        disabled={pendingIds.has(lead.id)}
                        onChange={(e) =>
                          handleStatusChange(
                            lead.id,
                            e.target.value as LeadStatus,
                          )
                        }
                        className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      >
                        {LEAD_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 align-top whitespace-nowrap text-zinc-600 dark:text-zinc-400">
                      {dateFormatter.format(new Date(lead.createdAt))}
                    </td>
                  </tr>
                );
              })}
              {filteredLeads.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-zinc-500 dark:text-zinc-400"
                  >
                    {leads.length === 0
                      ? "No leads yet."
                      : "No leads match your search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
