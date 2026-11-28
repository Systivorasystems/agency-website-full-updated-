import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { overviewData } from "@/lib/admin-api";
import { adminHead } from "@/hooks/use-admin";
import { Page, Loading, Failure } from "@/components/admin/shared";
import { formatDate } from "@/lib/content";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => adminHead("Overview"),
  component: Overview,
});

const labels = [
  "New enquiries",
  "Total enquiries",
  "Published projects",
  "Published posts",
  "Draft posts",
  "Pending testimonials",
  "Approved testimonials",
];

function Overview() {
  const q = useQuery({ queryKey: ["admin", "overview"], queryFn: overviewData });
  return (
    <Page
      title="Overview"
      description="Your agency at a glance. Keep content fresh and conversations moving."
    >
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <Failure retry={() => void q.refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {labels.map((label, i) => (
              <div key={label} className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-3 text-3xl font-semibold text-cyan">{q.data.counts[i]}</p>
              </div>
            ))}
          </div>
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex justify-between gap-3">
              <h2 className="text-lg font-semibold">Recent enquiries</h2>
              <Link to="/admin/enquiries" className="text-sm text-cyan">
                Open inbox →
              </Link>
            </div>
            {q.data.recent.map((r) => (
              <Link
                to="/admin/enquiries"
                key={r.id}
                className="mt-4 block border-t border-border pt-4"
              >
                <span className="font-medium">{r.name}</span>
                <p className="text-sm text-muted-foreground">
                  {r.subject || r.service_title || "Enquiry"} · {formatDate(r.created_at)}
                </p>
              </Link>
            ))}
            {!q.data.recent.length && (
              <p className="mt-5 text-muted-foreground">No enquiries yet.</p>
            )}
          </section>
        </>
      )}
    </Page>
  );
}
