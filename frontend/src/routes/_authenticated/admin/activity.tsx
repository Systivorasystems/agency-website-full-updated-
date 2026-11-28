import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { conversionStats, listConversionEvents } from "@/lib/admin-api";
import { adminHead } from "@/hooks/use-admin";
import { Page, Loading, Failure, Choice, Pager } from "@/components/admin/shared";
import { formatDate } from "@/lib/content";
import { CONVERSION_EVENTS, conversionLabels } from "@backend/tracking-schema";

export const Route = createFileRoute("/_authenticated/admin/activity")({
  head: () => adminHead("Activity"),
  component: Activity,
});

function Activity() {
  const [event, setEvent] = useState("all");
  const [page, setPage] = useState(0);
  const stats = useQuery({ queryKey: ["admin", "analytics-stats"], queryFn: conversionStats });
  const rows = useQuery({
    queryKey: ["admin", "activity", event, page],
    queryFn: () => listConversionEvents({ event, page }),
  });
  return (
    <Page
      title="Activity"
      description="Anonymous counts of quote, WhatsApp, email and demo clicks, and every enquiry form sent."
    >
      {stats.isPending ? (
        <Loading />
      ) : stats.isError ? (
        <Failure retry={() => void stats.refetch()} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CONVERSION_EVENTS.map((name) => (
            <div key={name} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">{conversionLabels[name]}</p>
              <p className="mt-1 text-3xl font-semibold">{stats.data.counts[name] ?? 0}</p>
            </div>
          ))}
        </div>
      )}
      <div className="max-w-xs">
        <Choice
          label="Event"
          value={event}
          options={["all", ...CONVERSION_EVENTS]}
          onChange={(v) => {
            setEvent(v);
            setPage(0);
          }}
        />
      </div>
      {rows.isPending ? (
        <Loading />
      ) : rows.isError ? (
        <Failure retry={() => void rows.refetch()} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-card text-muted-foreground">
                <tr>
                  {["Event", "Page", "Detail", "When"].map((x) => (
                    <th className="p-4" key={x}>
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.data.rows.map((row) => (
                  <tr className="border-t border-border" key={row.id}>
                    <td className="p-4">{conversionLabels[row.event]}</td>
                    <td className="p-4 font-mono text-xs">{row.page}</td>
                    <td className="p-4">{row.detail || "—"}</td>
                    <td className="p-4 whitespace-nowrap">{formatDate(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.data.rows.length && (
              <p className="p-8 text-muted-foreground">No events match this filter.</p>
            )}
          </div>
          <Pager page={page} setPage={setPage} hasNext={(page + 1) * 25 < rows.data.count} />
        </>
      )}
    </Page>
  );
}
