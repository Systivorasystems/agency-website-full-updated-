import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { deleteSubscriber, listSubscribers } from "@/lib/admin-api";
import { adminHead, useAdminMutation } from "@/hooks/use-admin";
import { Page, Loading, Failure, Field, Pager, Confirm } from "@/components/admin/shared";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/content";

export const Route = createFileRoute("/_authenticated/admin/subscribers")({
  head: () => adminHead("Subscribers"),
  component: Subscribers,
});

function Subscribers() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const rows = useQuery({
    queryKey: ["admin", "subscribers", search, page],
    queryFn: () => listSubscribers({ search, page }),
  });
  const remove = useAdminMutation(async (id: string) => {
    await deleteSubscriber(id);
  });
  return (
    <Page
      title="Subscribers"
      description="Everyone who signed up for the newsletter from the website."
    >
      <div className="max-w-sm">
        <Field label="Search subscribers">
          <Input
            placeholder="Search by email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </Field>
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
                  {["Email", "Source", "Joined", "Status", ""].map((x) => (
                    <th className="p-4" key={x}>
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.data.rows.map((row) => (
                  <tr className="border-t border-border" key={row.id}>
                    <td className="p-4 font-medium">{row.email}</td>
                    <td className="p-4">{row.source}</td>
                    <td className="p-4 whitespace-nowrap">{formatDate(row.consented_at)}</td>
                    <td className="p-4">
                      {row.unsubscribed_at ? (
                        <Badge variant="outline">Unsubscribed</Badge>
                      ) : (
                        <Badge variant="secondary">Subscribed</Badge>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <Confirm
                        disabled={remove.isPending}
                        description={`${row.email} will be removed from the newsletter list.`}
                        onConfirm={() => remove.mutateAsync(row.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.data.rows.length && (
              <p className="p-8 text-muted-foreground">
                {search ? "No subscribers match this search." : "No subscribers yet."}
              </p>
            )}
          </div>
          <Pager page={page} setPage={setPage} hasNext={(page + 1) * 25 < rows.data.count} />
        </>
      )}
    </Page>
  );
}
