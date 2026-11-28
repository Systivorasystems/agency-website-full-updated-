import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  CONTACT_STATUSES,
  deleteEnquiry,
  getEnquiry,
  listAllEnquiries,
  listEnquiries,
  updateEnquiry,
  type EnquiryRow,
} from "@/lib/admin-api";
import { adminHead, useAdminMutation, exportCSV } from "@/hooks/use-admin";
import { Page, Loading, Failure, Choice, Field, Pager, Confirm } from "@/components/admin/shared";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { formatDate } from "@/lib/content";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/enquiries")({
  head: () => adminHead("Enquiries"),
  component: Enquiries,
});

function Enquiries() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [exporting, setExporting] = useState(false);
  const rows = useQuery({
    queryKey: ["admin", "enquiries", search, status, page],
    queryFn: () => listEnquiries({ search, status, page }),
  });
  const mutation = useAdminMutation(
    async ({ row, remove = false }: { row: EnquiryRow; remove?: boolean }) => {
      if (remove) await deleteEnquiry(row.id);
      else await updateEnquiry(row.id, row.status, row.admin_notes);
    },
  );
  const csv = useAdminMutation(async () => {
    setExporting(true);
    try {
      exportCSV("enquiries.csv", await listAllEnquiries({ search, status }));
    } finally {
      setExporting(false);
    }
  });
  const details = selected
    ? Object.entries(selected).filter(
        ([k]) => !["id", "status", "admin_notes", "name", "email", "phone"].includes(k),
      )
    : [];
  const openRow = async (row: EnquiryRow) => {
    setSelected(row);
    try {
      const full = await getEnquiry(row.id);
      setSelected((cur) => (cur && cur.id === full.id ? full : cur));
    } catch {
      toast.error("Could not load the full enquiry.");
    }
  };
  return (
    <Page
      title="Enquiries"
      description="Turn conversations into lasting partnerships."
      actions={
        <Button variant="outline" disabled={exporting} onClick={() => csv.mutate(undefined)}>
          Export CSV
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Search enquiries">
          <Input
            placeholder="Name, email or subject"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </Field>
        <Choice
          label="Status"
          value={status}
          options={["all", ...CONTACT_STATUSES]}
          onChange={(v) => {
            setStatus(v);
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
                  {["Name / email", "Subject", "Service", "Status", "Received"].map((x) => (
                    <th className="p-4" key={x}>
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.data.rows.map((row) => (
                  <tr className="border-t border-border hover:bg-primary/10" key={row.id}>
                    <td className="p-4">
                      <button
                        className="text-left font-medium text-cyan"
                        onClick={() => void openRow(row)}
                      >
                        {row.name}
                        <span className="block text-xs text-muted-foreground">{row.email}</span>
                      </button>
                    </td>
                    <td className="p-4">{row.subject || "—"}</td>
                    <td className="p-4">{row.service_title || "—"}</td>
                    <td className="p-4">{row.status.replaceAll("_", " ").toLowerCase()}</td>
                    <td className="p-4 whitespace-nowrap">{formatDate(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.data.rows.length && (
              <p className="p-8 text-muted-foreground">No enquiries match these filters.</p>
            )}
          </div>
          <Pager page={page} setPage={setPage} hasNext={(page + 1) * 25 < rows.data.count} />
        </>
      )}
      <Sheet
        open={!!selected}
        onOpenChange={(v) => {
          if (!v && !mutation.isPending) setSelected(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{selected?.name}</SheetTitle>
            <SheetDescription>Enquiry details and follow-up</SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap gap-4 text-sm text-cyan">
                <a href={`mailto:${selected.email}`}>Email</a>
                {selected.phone && (
                  <>
                    <a href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}>Call</a>
                    <a
                      href={`https://wa.me/${selected.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                  </>
                )}
              </div>
              <dl className="space-y-3">
                {details.map(([k, v]) => (
                  <div key={k} className="border-b border-border pb-3">
                    <dt className="text-xs uppercase text-muted-foreground">
                      {k.replaceAll("_", " ")}
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap break-words text-sm">
                      {v === null
                        ? "—"
                        : typeof v === "boolean"
                          ? v
                            ? "Yes"
                            : "No"
                          : k === "created_at" && typeof v === "string"
                            ? formatDate(v)
                            : String(v)}
                    </dd>
                  </div>
                ))}
              </dl>
              <Choice
                label="Status"
                value={selected.status}
                options={CONTACT_STATUSES}
                onChange={(v) => setSelected({ ...selected, status: v })}
              />
              <Field label="Internal notes">
                <Textarea
                  rows={6}
                  value={selected.admin_notes}
                  onChange={(e) => setSelected({ ...selected, admin_notes: e.target.value })}
                />
              </Field>
              <div className="flex gap-3">
                <Button
                  disabled={mutation.isPending}
                  onClick={async () => {
                    try {
                      await mutation.mutateAsync({ row: selected });
                      setSelected(null);
                    } catch {
                      /* useAdminMutation already surfaces the error toast */
                    }
                  }}
                >
                  Save
                </Button>
                <Confirm
                  disabled={mutation.isPending}
                  onConfirm={async () => {
                    await mutation.mutateAsync({ row: selected, remove: true });
                    setSelected(null);
                  }}
                />
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </Page>
  );
}
