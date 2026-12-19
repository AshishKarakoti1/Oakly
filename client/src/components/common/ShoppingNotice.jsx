import { useShopping } from "../../hooks/useShopping";

export default function ShoppingNotice({ inline = false }) {
  const { notice, reload, info, dismiss } = useShopping();
  if (!notice && !info) return null;
  return (
    <div role={notice ? "alert" : "status"} className={inline ? "border-b border-warm-grey py-3 text-sm" :
      "fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-lg border border-warm-grey bg-ivory px-5 py-3 text-sm text-ink"}>
      {notice || info}
      <button type="button" className="ml-3 min-h-11 underline underline-offset-4" onClick={notice ? reload : dismiss}>
        {notice ? "Reload" : "Dismiss"}
      </button>
    </div>
  );
}
