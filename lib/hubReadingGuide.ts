import { decodeEntities } from "./decodeEntities";

export type ReadingHub = "varanasi" | "gurugram" | "purvanchal" | "education";
type Story = { slug: string; title: string; createdAt: string };
type Topic = { heading: string; advice: string; pattern: RegExp };

export const HUB_READING_GUIDES: Record<ReadingHub, { heading: string; intro: string; topics: Topic[] }> = {
  varanasi: {
    heading: "Plan your day in Varanasi",
    intro: "Browse the reports below by what you need to check before travelling, visiting a campus or planning a ghat visit. These selections come from the stories on this page; the complete list follows.",
    topics: [
      { heading: "BHU, schools and admissions", advice: "Check the institution, eligibility and application date in the full report before applying.", pattern: /\bbhu\b|\biit\b|\bssvv\b|school|university|admission|board|exam/i },
      { heading: "Getting around Banaras", advice: "Check the route and dates of a diversion or cancellation before setting out.", pattern: /airport|flight|train|rail|traffic|diversion|road|expressway|boat|fare/i },
      { heading: "Ghats and temple visits", advice: "Check the visit date, entry arrangements and booking conditions in each report.", pattern: /ghat|temple|vishwanath|bhairav|darshan|devotee/i },
    ],
  },
  gurugram: {
    heading: "Find your Gurugram update",
    intro: "Use these selections to find neighbourhood, commuting and public service reports in the current list. Gurugram and Gurgaon stories are collected together here.",
    topics: [
      { heading: "Sectors and local business", advice: "Look for the sector, address and opening details in the report when planning a visit.", pattern: /sector|store|mall|business|market|shop|restaurant/i },
      { heading: "Roads, transport and utilities", advice: "Check the affected stretch, service area and notice dates before changing your plans.", pattern: /traffic|road|metro|rrts|power|water|dhbvn|gmda|mcg|diversion/i },
      { heading: "Schools and public notices", advice: "Read the issuing authority and applicable dates in the full story.", pattern: /school|university|exam|admission|police|court|order|notice/i },
    ],
  },
  purvanchal: {
    heading: "काम की खबरें, विषय के अनुसार",
    intro: "इस पृष्ठ की खबरों में से परीक्षा, भर्ती और स्थानीय सूचनाएं यहां अलग से चुनें। सभी खबरों की सूची नीचे है और जिले के पृष्ठ पर उस जिले की रिपोर्ट मिलती हैं।",
    topics: [
      { heading: "परीक्षा और पढ़ाई", advice: "फॉर्म भरने से पहले संस्था, पाठ्यक्रम और अंतिम तिथि पूरी खबर में देखें।", pattern: /परीक्षा|विश्वविद्यालय|प्रवेश|छात्र|स्कूल|कॉलेज|फॉर्म|समय.?सारणी/ },
      { heading: "भर्ती और आवेदन", advice: "पद, पात्रता, आवेदन का तरीका और साक्षात्कार का स्थान संबंधित सूचना से मिलाएं।", pattern: /भर्ती|नियुक्ति|रिक्त|आवेदन|साक्षात्कार|काउंसलिंग|अभ्यर्थ/ },
      { heading: "स्थानीय सेवाएं और निविदाएं", advice: "जिले, कार्य क्षेत्र और सूचना की तारीख देखकर ही बोली या यात्रा की योजना बनाएं।", pattern: /निविदा|बोली|बिजली|सड़क|ट्रेन|न्यायालय|खनन|सफाई|यातायात/ },
    ],
  },
  education: {
    heading: "Find the notice you need",
    intro: "Choose from the education reports on this page by the action you need to take. The full archive below keeps every story available, including older notices.",
    topics: [
      { heading: "Applications and admissions", advice: "Check eligibility, fees, the official application link and the closing date in the full report.", pattern: /admission|registration|application|apply|scholarship|fellowship|diploma/i },
      { heading: "Exam schedules and results", advice: "Match the board, course and session before using a date sheet, admit card or result notice.", pattern: /exam|date.?sheet|admit.?card|result|prelims|practical/i },
      { heading: "School and teaching notices", advice: "Check which schools, classes or posts the circular covers and when it applies.", pattern: /school|teacher|teaching|cbse|kvs|dsssb/i },
    ],
  },
};

/** Bounded, query-free selections from this page only. No inferred deadlines or counts. */
export function hubReadingGroups(hub: ReadingHub, stories: Story[]) {
  const used = new Set<string>();
  return HUB_READING_GUIDES[hub].topics.flatMap((topic) => {
    const items = stories.filter((story) => {
      if (used.has(story.slug) || !topic.pattern.test(decodeEntities(story.title))) return false;
      return true;
    }).slice(0, 2);
    items.forEach((story) => used.add(story.slug));
    return items.length ? [{ heading: topic.heading, advice: topic.advice, items }] : [];
  });
}
