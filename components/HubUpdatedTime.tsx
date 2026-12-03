import { hubUpdatedLabel } from "@/lib/hubSeo";

type Props = { iso: string | null; lang?: "en" | "hi"; className?: string };

/** Visible "Last updated" line for listing hubs, from the newest story time. */
export default function HubUpdatedTime({ iso, lang = "en", className = "mt-1 text-xs text-gray-500" }: Props) {
  if (!iso) return null;
  return (
    <p className={className}>
      {lang === "hi" ? "अंतिम अपडेट: " : "Last updated: "}
      <time dateTime={iso}>{hubUpdatedLabel(iso)}</time>
    </p>
  );
}
