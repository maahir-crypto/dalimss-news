/**
 * Education exam and board topic hubs at /education/<topic>.
 * A story belongs to a topic when its English title or slug matches the
 * topic pattern. Topics with fewer than EDUCATION_TOPIC_MIN_STORIES stories
 * render noindex and stay out of the sitemap and hub nav, so no thin page
 * is offered to search engines.
 */
import {
  buildCityTodayBlock,
  formatCityTodayDate,
  isCityStoryFromToday,
  type CityTodayBlock,
  type CityTodayStory,
} from "@/lib/cityToday";

export const EDUCATION_TOPIC_MIN_STORIES = 3;
export const EDUCATION_TOPIC_PAGE_SIZE = 30;

export type EducationTopic = {
  slug: string;
  name: string;
  h1: string;
  seoTitle: string;
  description: string;
  intro: string;
  /** Lower-case substrings used to pre-filter rows in the database. */
  tokens: string[];
  /** Final match against `${title} ${slug}` in lower case. */
  pattern: RegExp;
};

export const EDUCATION_TOPICS: EducationTopic[] = [
  {
    slug: "board-exams",
    name: "Board Exams",
    h1: "Board Exam News: CBSE, UP Board and State Boards",
    seoTitle: "Board Exam News 2027: Date Sheets, Admit Cards, Results | Dalimss News Education",
    description:
      "Board exam news for 2027 from Dalimss News Education: CBSE, UP Board and state board date sheets, practicals, admit cards, attendance rules and results from official circulars.",
    intro:
      "Board exam news, newest first: date sheets, practical exam windows, admit cards, attendance and eligibility rules, and results for CBSE, UP Board and other state boards. Every story links the board circular or notice it is based on.",
    tokens: ["board exam", "board-exam", "date sheet", "date-sheet", "datesheet", "cbse", "up board", "up-board", "upmsp", "cisce", "icse"],
    pattern: /board[ -]exam|date[ -]?sheet|\bcbse\b|up[ -]board|\bupmsp\b|\bcisce\b|\bicse\b/,
  },
  {
    slug: "cbse",
    name: "CBSE",
    h1: "CBSE News: Circulars, Date Sheet, Admit Card and Results",
    seoTitle: "CBSE News Today: Circulars, Date Sheet, Results | Dalimss News Education",
    description:
      "CBSE news from Dalimss News Education: board circulars, Class 10 and 12 date sheets, practicals, admit cards, affiliation and results, each linked to the official CBSE notice.",
    intro:
      "CBSE news, newest first: Class 10 and Class 12 circulars, date sheets, practical exams, admit cards, attendance rules, affiliation updates and results, written from official CBSE notices.",
    tokens: ["cbse"],
    pattern: /\bcbse\b/,
  },
  {
    slug: "up-board",
    name: "UP Board",
    h1: "UP Board News: UPMSP Exams, Admit Card and Results",
    seoTitle: "UP Board News 2027: UPMSP Exams, Admit Card, Result | Dalimss News Education",
    description:
      "UP Board (UPMSP) news from Dalimss News Education: High School and Intermediate exam dates, practicals, admit cards, registration and results from official notices.",
    intro:
      "UP Board news, newest first: Uttar Pradesh Madhyamik Shiksha Parishad (UPMSP) High School and Intermediate exam dates, practicals, admit cards, registration and results, written from official board notices.",
    tokens: ["up board", "up-board", "upmsp", "madhyamik shiksha parishad"],
    pattern: /up[ -]board|\bupmsp\b|madhyamik shiksha parishad/,
  },
  {
    slug: "neet",
    name: "NEET",
    h1: "NEET News: NEET UG and PG Counselling, Admit Card, Results",
    seoTitle: "NEET News: UG and PG Counselling, Admit Card, Result | Dalimss News Education",
    description:
      "NEET news from Dalimss News Education: NEET UG and NEET PG registration, admit cards, counselling rounds, stray vacancy rounds and results from NTA, MCC and state notices.",
    intro:
      "NEET news, newest first: NEET UG and NEET PG registration, admit cards, MCC and state counselling rounds, stray vacancy rounds and results, written from NTA, MCC and state counselling notices.",
    tokens: ["neet"],
    pattern: /\bneet\b/,
  },
  {
    slug: "jee",
    name: "JEE",
    h1: "JEE News: JEE Main and Advanced Dates, Admit Card, Results",
    seoTitle: "JEE Main and Advanced News: Dates, Admit Card, Result | Dalimss News Education",
    description:
      "JEE news from Dalimss News Education: JEE Main and JEE Advanced registration, exam dates, admit cards, answer keys, results and JoSAA counselling from official notices.",
    intro:
      "JEE news, newest first: JEE Main and JEE Advanced registration, exam dates, admit cards, answer keys, results and JoSAA counselling, written from NTA and IIT notices.",
    tokens: ["jee"],
    pattern: /\bjee\b/,
  },
  {
    slug: "cuet",
    name: "CUET",
    h1: "CUET News: CUET UG and PG Registration, Admit Card, Results",
    seoTitle: "CUET News: UG and PG Registration, Admit Card, Result | Dalimss News Education",
    description:
      "CUET news from Dalimss News Education: CUET UG and CUET PG registration, exam city slips, admit cards, answer keys, results and university admissions from official notices.",
    intro:
      "CUET news, newest first: CUET UG and CUET PG registration, city slips, admit cards, answer keys, results and the university admissions that use them, written from NTA and university notices.",
    tokens: ["cuet"],
    pattern: /\bcuet\b/,
  },
  {
    slug: "ugc-net",
    name: "UGC NET",
    h1: "UGC NET News: Admit Card, Exam City Slip, Dates and Result",
    seoTitle: "UGC NET News: Admit Card, City Slip, Exam Dates, Result | Dalimss News Education",
    description:
      "UGC NET news from Dalimss News Education: application, exam city slip, admit card, exam schedule, answer key and result updates from official NTA notices.",
    intro:
      "UGC NET news, newest first: application windows, exam city intimation slips, admit cards, the subject-wise exam schedule, answer keys and results, written from official NTA notices with the link to the NTA page.",
    tokens: ["ugc net", "ugc-net"],
    pattern: /ugc[ -]net/,
  },
  {
    slug: "scholarships",
    name: "Scholarships",
    h1: "Scholarship News: NSP, State and University Scholarships",
    seoTitle: "Scholarship News 2026: NSP and State Scholarships, Last Dates | Dalimss News Education",
    description:
      "Scholarship news from Dalimss News Education: National Scholarship Portal (NSP), state and university scholarships, eligibility, last dates and how to apply from official notices.",
    intro:
      "Scholarship news, newest first: National Scholarship Portal (NSP), state and university scholarships, eligibility, last dates and application steps, written from official portals and notices.",
    tokens: ["scholarship"],
    pattern: /scholarship/,
  },
  {
    slug: "admit-cards",
    name: "Admit Cards",
    h1: "Admit Card News: Exam Admit Cards and Hall Tickets",
    seoTitle: "Admit Card News: Exam Hall Tickets and Download Steps | Dalimss News Education",
    description:
      "Admit card news from Dalimss News Education: release dates, download steps and exam-day rules for national, state and university exams, from official notices.",
    intro:
      "Admit card news, newest first: release dates, download steps and exam-day rules for national, state, board and university exams, written from the official exam notice with the link to download.",
    tokens: ["admit card", "admit-card", "hall ticket", "hall-ticket"],
    pattern: /admit[ -]card|hall[ -]ticket/,
  },
  {
    slug: "gurugram-university",
    name: "Gurugram University",
    h1: "Gurugram University News: Date Sheet, Admit Card and Results",
    seoTitle: "Gurugram University News: Date Sheet, Admit Card, Result | Dalimss News Education",
    description:
      "Gurugram University news from Dalimss News: exam date sheets, paper changes, admit cards, re-evaluation results, admissions and recruitment notices, each linked to the official university notice.",
    intro:
      "Gurugram University news, newest first: semester exam date sheets and paper changes, reappear forms, admit cards, re-evaluation results, admissions and recruitment notices, written by our Gurugram desk from notices on the official university website.",
    tokens: ["gurugram university", "gurugram-university", "gurgaon university"],
    pattern: /gurugram[ -]university|gurgaon[ -]university/,
  },
  {
    slug: "results",
    name: "Results",
    h1: "Exam Result News: Board, Entrance and University Results",
    seoTitle: "Exam Results 2027: Board, NEET, JEE and University Results | Dalimss News Education",
    description:
      "Exam result news for 2027 from Dalimss News Education: CBSE, UP Board, NEET, JEE, CUET, university and recruitment results, each linked to the official result notice.",
    intro:
      "Exam result news, newest first: board, entrance, university and recruitment results, scorecards and counselling cut-offs, written from the official result notice with the link to check.",
    tokens: ["result", "results", "scorecard", "score card"],
    pattern: /\bresults?\b|score[ -]?card/,
  },
  {
    slug: "admissions",
    name: "Admissions",
    h1: "Admission News: School, College and University Admissions",
    seoTitle: "Admission News 2027: School, College and University Admissions | Dalimss News Education",
    description:
      "Admission news for 2027 from Dalimss News Education: school, college, university and entrance admissions, eligibility, last dates and counselling from official notices.",
    intro:
      "Admission news, newest first: school, college, university and entrance admissions, eligibility, last dates and counselling rounds, written from official admission notices.",
    tokens: ["admission", "admissions"],
    pattern: /\badmissions?\b/,
  },
  {
    slug: "haryana-board",
    name: "Haryana Board",
    h1: "Haryana Board News: BSEH Exams, Admit Card and Results",
    seoTitle: "Haryana Board News 2027: BSEH Exams, Admit Card, Result | Dalimss News Education",
    description:
      "Haryana Board (BSEH) news from Dalimss News Education: Class 10 and 12 exam dates, practicals, admit cards, registration and results from official BSEH notices.",
    intro:
      "Haryana Board news, newest first: Board of School Education Haryana (BSEH) Class 10 and Class 12 exam dates, practicals, admit cards, registration and results, written from official board notices.",
    tokens: ["haryana board", "haryana-board", "bseh", "hbse", "board of school education haryana"],
    pattern: /haryana[ -]board|\bbseh\b|\bhbse\b|board of school education haryana/,
  },
  {
    slug: "school-holidays",
    name: "School Holidays",
    h1: "School Holiday News: Closures, Vacation and Timing Orders",
    seoTitle: "School Holiday News: Closures, Vacation and Timing Orders | Dalimss News Education",
    description:
      "School holiday news from Dalimss News Education: district closure orders, winter and summer vacation dates, and revised school timings from official notices.",
    intro:
      "School holiday news, newest first: district closure orders, winter and summer vacation dates, and revised school timings, written from the official order with the date it applies.",
    tokens: [
      "school holiday",
      "school-holiday",
      "school holidays",
      "schools closed",
      "school closed",
      "winter vacation",
      "summer vacation",
      "school timing",
    ],
    pattern:
      /school[s]?[ -]holidays?|schools? closed|winter vacation|summer vacation|school timings?/,
  },
];

export function getEducationTopic(slug: string | undefined): EducationTopic | undefined {
  return EDUCATION_TOPICS.find((topic) => topic.slug === slug);
}

export function matchesEducationTopic(
  topic: EducationTopic,
  row: { title?: string | null; slug?: string | null }
): boolean {
  const haystack = `${row.title || ""} ${row.slug || ""}`.toLowerCase();
  return topic.pattern.test(haystack);
}

/** Prisma OR clause that pre-filters rows for a topic (title or slug contains a token). */
export function educationTopicTokenWhere(topic: EducationTopic) {
  return topic.tokens.flatMap((token) => [
    { title: { contains: token, mode: "insensitive" as const } },
    { slug: { contains: token.replace(/\s+/g, "-"), mode: "insensitive" as const } },
  ]);
}

/** Every token of every topic, for one pre-filter query. */
export function allEducationTopicTokenWhere() {
  return EDUCATION_TOPICS.flatMap((topic) => educationTopicTokenWhere(topic));
}

/** Matching story counts per topic slug. */
export function educationTopicCounts(
  rows: { title?: string | null; slug?: string | null }[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const topic of EDUCATION_TOPICS) {
    counts[topic.slug] = rows.filter((row) => matchesEducationTopic(topic, row)).length;
  }
  return counts;
}

export function educationTopicIsIndexable(count: number): boolean {
  return count >= EDUCATION_TOPIC_MIN_STORIES;
}

/**
 * "Education news today: Thursday, 10 December 2026" block for the
 * /category/education hub. The dated heading appears only when a listed
 * story is from the last 24 hours.
 */
export function buildEducationTodayBlock(input: {
  stories: CityTodayStory[];
  now: string | Date;
  limit?: number;
}): CityTodayBlock | null {
  const base = buildCityTodayBlock({
    cityName: "Education",
    stories: input.stories,
    now: input.now,
    limit: input.limit ?? 8,
  });
  if (!base) return null;
  const fresh = base.items.some((item) => isCityStoryFromToday(item.dateTime, input.now));
  const date = formatCityTodayDate(input.now);
  return {
    heading: fresh && date ? `Education news today: ${date}` : "Latest education news",
    items: base.items,
  };
}

export const EDUCATION_HUB_FAQS: { question: string; answer: string }[] = [
  {
    question: "Where can I read education news today?",
    answer:
      "This page lists the newest Dalimss News Education stories first. The Education news today block at the top shows stories filed in the last 24 hours with their time in IST, and the topic pages below collect CBSE, UP Board, NEET, JEE, CUET, UGC NET, scholarship and admit card news.",
  },
  {
    question: "Which exams and boards does Dalimss News Education cover?",
    answer:
      "CBSE and UP Board circulars, date sheets and results; national exams such as NEET, JEE, CUET and UGC NET; scholarships on the National Scholarship Portal; admit cards; and university and school notices from Varanasi, Purvanchal and Gurugram, including BHU and Gurugram University.",
  },
  {
    question: "Where do Dalimss News Education stories get their facts?",
    answer:
      "Each story is written from the official notice: the board or NTA circular, the university notification or the government order. The notice is named and linked in the story, and dates are checked against it before publishing.",
  },
  {
    question: "Who writes Dalimss News Education stories?",
    answer:
      "New Dalimss News Education stories are published under the Jhinuk Barman byline. Her author page at dalimss.news/author/jhinuk-barman lists her stories.",
  },
  {
    question: "How can a school, college or reader send an education notice or correction?",
    answer:
      "Email editor@dalimss.news or call +91 95194 51993 with the notice or document. Verified corrections are made on the story itself under the corrections policy.",
  },
];
