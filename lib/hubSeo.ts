import { formatDateIST, toISOWithTZ } from "./seo";

type Dated = { createdAt?: string | Date | null };

/** Newest createdAt among listed stories, as an IST ISO string, or null. */
export function latestArticleIso(articles: Dated[]): string | null {
  let newest = 0;
  for (const article of articles) {
    if (!article.createdAt) continue;
    const time = new Date(article.createdAt).getTime();
    if (!Number.isNaN(time) && time > newest) newest = time;
  }
  return newest ? toISOWithTZ(new Date(newest)) : null;
}

/** Visible hub freshness label in IST, e.g. "4 December 2026, 9:15 am IST". */
export function hubUpdatedLabel(iso: string): string {
  const label = formatDateIST(iso, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return label ? `${label} IST` : "";
}

type District = { nameEn: string; nameHi: string };

/**
 * Purvanchal hub copy. Titles, H1s and visible intros stay Hindi only.
 * The English "Eastern UP" alias appears only in the meta description.
 */
export function purvanchalHubCopy(district?: District) {
  if (district) {
    return {
      title: `${district.nameHi} समाचार: ${district.nameHi} न्यूज़, आज की ताजा खबरें | Dalimss News`,
      h1: `${district.nameHi} समाचार: आज की ताजा खबरें`,
      intro: `Dalimss News पर ${district.nameHi} की परीक्षा, नौकरी, स्कूल, बिजली, मौसम और परिवहन से जुड़ी ताजा खबरें आधिकारिक स्रोतों के साथ पढ़ें।`,
      metaDescription: `${district.nameHi} समाचार: ${district.nameHi} की परीक्षा, नौकरी, स्कूल, बिजली, मौसम और परिवहन की ताजा खबरें हिंदी में। ${district.nameEn} news in Hindi from Purvanchal (Eastern UP).`,
    };
  }
  return {
    title: "पूर्वांचल समाचार: पूर्वी उत्तर प्रदेश की ताजा न्यूज़ | Dalimss News",
    h1: "पूर्वांचल समाचार: पूर्वी उत्तर प्रदेश की आज की ताजा खबरें",
    intro:
      "Dalimss News का पूर्वांचल डेस्क वाराणसी न्यूजरूम से पूर्वी उत्तर प्रदेश के 16 जिलों की खबरें हिंदी में आप तक पहुंचाता है। गोरखपुर, आजमगढ़, जौनपुर, गाजीपुर, बलिया, मऊ और मिर्जापुर समेत इन जिलों की परीक्षा, भर्ती, स्थानीय सेवाओं और प्रशासनिक सूचनाओं के लिए नीचे विषय या जिला चुनें। आवेदन, साक्षात्कार या निविदा की तारीख पूरी खबर में देखें। पुरानी रिपोर्ट अगले पृष्ठों पर उपलब्ध हैं। वाराणसी शहर की खबरों का अलग पृष्ठ है।",
    metaDescription:
      "पूर्वांचल समाचार: गोरखपुर, आजमगढ़, जौनपुर, गाजीपुर और बलिया समेत 16 जिलों की ताजा हिंदी खबरें। Purvanchal and Eastern UP news.",
  };
}

function hubPlaceName(title: string): string {
  return title.replace(/\s+News$/i, "").trim();
}

/** Title, H1 and meta description for an English topic hub on page N >= 2. */
export function englishHubOlderStoriesCopy(
  title: string,
  page: number
): { h1: string; title: string; description: string } {
  const name = hubPlaceName(title);
  return {
    h1: `${name} news: older stories, page ${page}`,
    title: `${name} News: Older Stories, Page ${page} | Dalimss News`,
    description: `This page lists older ${name} stories, page ${page}.`,
  };
}

/** Title, H1 and meta description for a Hindi Purvanchal hub on page N >= 2. */
export function purvanchalOlderStoriesCopy(
  district: { nameHi: string } | undefined,
  page: number
): { h1: string; title: string; description: string } {
  const name = district?.nameHi || "पूर्वांचल";
  const h1 = `${name} समाचार: पुरानी खबरें, पृष्ठ ${page}`;
  return {
    h1,
    title: `${h1} | Dalimss News`,
    description: `${name} की पुरानी खबरों की सूची, पृष्ठ ${page}.`,
  };
}
