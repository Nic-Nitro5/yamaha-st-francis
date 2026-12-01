import { Suspense } from "react";
import { requireAdmin } from "../../_lib/auth";
import NewsForm from "../../NewsForm";
import { FormShell } from "../../FormShell";

export default function NewNewsPage() {
  return (
    <FormShell title="Add news post">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <Gate />
      </Suspense>
    </FormShell>
  );
}

async function Gate() {
  await requireAdmin();
  return <NewsForm />;
}
