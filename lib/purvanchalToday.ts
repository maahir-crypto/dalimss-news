/**
 * Hindi "today" block and FAQ for the Purvanchal hub (Hindi only).
 * Built in getServerSideProps so server and client HTML match.
 */
import {
  buildCityTodayBlock,
  cityTodayDateTime,
  isCityStoryFromToday,
  type CityTodayStory,
} from "@/lib/cityToday";

export const PURVANCHAL_TODAY_LIMIT = 10;

const HINDI_MONTHS = [
  "जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून",
  "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर",
];
const HINDI_WEEKDAYS = [
  "रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार",
];
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export type PurvanchalTodayItem = {
  slug: string;
  title: string;
  dateTime: string;
  label: string;
};

export type PurvanchalTodayBlock = {
  heading: string;
  items: PurvanchalTodayItem[];
};

function indiaParts(value: string | Date) {
  const ms = (value instanceof Date ? value : new Date(value)).getTime();
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms + INDIA_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

/** "10 दिसंबर, 16:05 IST" (24-hour clock, India time). */
export function formatHindiTime(value: string | Date): string {
  const p = indiaParts(value);
  if (!p) return "";
  const hh = String(p.hour).padStart(2, "0");
  const mm = String(p.minute).padStart(2, "0");
  return `${p.day} ${HINDI_MONTHS[p.month]}, ${hh}:${mm} IST`;
}

/** "गुरुवार, 10 दिसंबर 2026" in India time. */
export function formatHindiDate(value: string | Date): string {
  const p = indiaParts(value);
  if (!p) return "";
  return `${HINDI_WEEKDAYS[p.weekday]}, ${p.day} ${HINDI_MONTHS[p.month]} ${p.year}`;
}

/**
 * Newest Purvanchal stories with a Hindi heading. The heading says
 * "आज की ... खबरें" with the date only when a listed story is from the
 * last 24 hours; otherwise "... की ताजा खबरें". Null when nothing qualifies.
 */
export function buildPurvanchalTodayBlock(input: {
  placeHi: string;
  stories: CityTodayStory[];
  now: string | Date;
  limit?: number;
}): PurvanchalTodayBlock | null {
  const base = buildCityTodayBlock({
    cityName: "Purvanchal",
    stories: input.stories,
    now: input.now,
    limit: input.limit ?? PURVANCHAL_TODAY_LIMIT,
  });
  if (!base) return null;
  const fresh = base.items.some((item) =>
    isCityStoryFromToday(item.dateTime, input.now)
  );
  const date = formatHindiDate(input.now);
  const heading = fresh && date
    ? `आज की ${input.placeHi} खबरें: ${date}`
    : `${input.placeHi} की ताजा खबरें`;
  return {
    heading,
    items: base.items.map((item) => ({
      slug: item.slug,
      title: item.title,
      dateTime: cityTodayDateTime(item.dateTime),
      label: formatHindiTime(item.dateTime),
    })),
  };
}

export const PURVANCHAL_HUB_FAQS: { question: string; answer: string }[] = [
  {
    question: "पूर्वांचल की आज की ताजा खबरें कहां पढ़ें?",
    answer:
      "Dalimss News के इस पूर्वांचल समाचार पेज पर सबसे नई खबरें सबसे ऊपर दिखती हैं। ऊपर के 'आज की पूर्वांचल खबरें' हिस्से में पिछले 24 घंटे में प्रकाशित खबरें समय के साथ दी जाती हैं और नई खबर आते ही पेज अपडेट होता है।",
  },
  {
    question: "Dalimss News पूर्वांचल के किन जिलों की खबरें देता है?",
    answer:
      "पूर्वांचल डेस्क 16 जिलों की खबरें हिंदी में देता है: गोरखपुर, देवरिया, कुशीनगर, महराजगंज, आजमगढ़, बलिया, मऊ, जौनपुर, गाजीपुर, चंदौली, मिर्जापुर, भदोही, सोनभद्र, बस्ती, संत कबीर नगर और सिद्धार्थनगर। हर जिले का अलग पेज है, जैसे गोरखपुर समाचार और बलिया समाचार।",
  },
  {
    question: "क्या पूर्वी उत्तर प्रदेश (Eastern UP) की खबरें भी यहीं मिलती हैं?",
    answer:
      "हां। पूर्वांचल और पूर्वी उत्तर प्रदेश एक ही क्षेत्र के नाम हैं, इसलिए Dalimss News की पूर्वी उत्तर प्रदेश की सभी हिंदी खबरें इसी पेज और जिलों के पेज पर मिलती हैं। वाराणसी शहर की खबरें अंग्रेजी में वाराणसी समाचार पेज पर हैं।",
  },
  {
    question: "पूर्वांचल की खबरों में किन विषयों को कवर किया जाता है?",
    answer:
      "विश्वविद्यालय और स्कूल की परीक्षा व परिणाम, भर्ती और नौकरी की सूचना, बिजली कटौती, मौसम और कृषि सलाह, ट्रेन और सड़क, मंडी, जिला प्रशासन के आदेश और सरकारी योजनाओं की अंतिम तिथि। हर खबर में उस आधिकारिक सूचना का नाम दिया जाता है जिस पर वह आधारित है।",
  },
  {
    question: "पूर्वांचल की खबर या सुधार कैसे भेजें?",
    answer:
      "खबर का लिंक और दस्तावेज editor@dalimss.news पर ईमेल करें या +91 95194 51993 पर संपर्क करें। जांच के बाद सुधार उसी खबर में किया जाता है।",
  },
];
