import Link from "next/link";
import { HUB_READING_GUIDES, hubReadingGroups, type ReadingHub } from "@/lib/hubReadingGuide";
import { articlePath } from "@/lib/publicPaths";
import { decodeEntities } from "@/lib/decodeEntities";
import { formatDateIST } from "@/lib/seo";
import { formatHindiDate } from "@/lib/purvanchalToday";

type Props = {
  hub: ReadingHub;
  articles: { slug: string; title: string; createdAt: string }[];
};

export default function HubReadingGuide({ hub, articles }: Props) {
  const guide = HUB_READING_GUIDES[hub];
  const groups = hubReadingGroups(hub, articles);
  if (!groups.length) return null;
  return (
    <section aria-labelledby="hub-reading-heading" className="mb-8 rounded-lg border border-gray-200 p-5">
      <h2 id="hub-reading-heading" className="font-serif text-xl font-bold text-gray-900">{guide.heading}</h2>
      <p className="mt-2 text-sm text-gray-600">{guide.intro}</p>
      <div className="mt-4 grid gap-5 md:grid-cols-3">
        {groups.map((group) => (
          <div key={group.heading}>
            <h3 className="font-semibold text-gray-900">{group.heading}</h3>
            <p className="mt-1 text-sm text-gray-600">{group.advice}</p>
            <ul className="mt-2 space-y-3">
              {group.items.map((story) => (
                <li key={story.slug}>
                  <Link href={articlePath(story.slug)} className="text-sm font-semibold text-red-700 hover:underline">
                    {decodeEntities(story.title)}
                  </Link>
                  <time dateTime={story.createdAt} className="mt-1 block text-xs text-gray-500">
                    {hub === "purvanchal"
                      ? formatHindiDate(story.createdAt)
                      : formatDateIST(story.createdAt, { day: "numeric", month: "long", year: "numeric" })}
                  </time>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
