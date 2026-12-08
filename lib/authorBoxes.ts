import { canonicalAuthorName } from "@/lib/seo";

export interface AuthorProfileLink {
  label: string;
  url: string;
}

export interface GuestContributor {
  name: string;
  jobTitle: string;
  organizationName: string;
  bio: string;
}

export interface AuthorBoxProfile {
  name: string;
  /** Other names the person is known by. Emitted as schema.org alternateName. */
  alternateName?: string[];
  photoUrl: string;
  photoAlt: string;
  jobTitle: string;
  organizationName: string;
  /**
   * Outside contributor, not a Dalimss News reporter. The author card
   * omits the staff byline, and article JSON-LD must not list this
   * person as newsroom staff.
   */
  guest?: boolean;
  /**
   * Joint guest byline. Each person gets their own bio in the author
   * card and their own Person in article JSON-LD.
   */
  contributors?: GuestContributor[];
  bio: string;
  /** Schools named in the bio. Author pages use these for Person JSON-LD. */
  alumniOf?: string[];
  /**
   * Public profile links. Rendered on the author page and emitted as
   * schema.org sameAs. Other authors can add links the same way.
   */
  sameAs?: AuthorProfileLink[];
}

/** Role line shown under an author name. Skips a repeated organization. */
export function formatAuthorRole(profile: AuthorBoxProfile): string {
  const title = profile.jobTitle.trim();
  const organization = profile.organizationName.trim();
  if (
    !organization ||
    title === organization ||
    title.endsWith(`, ${organization}`)
  ) {
    return title;
  }
  return `${title}, ${organization}`;
}

export function authorSameAsUrls(
  profile: { sameAs?: AuthorProfileLink[] } | null | undefined
): string[] {
  return (profile?.sameAs ?? [])
    .map((link) => link.url.trim())
    .filter((url) => url.length > 0);
}

/**
 * Curated author boxes, keyed by canonical author name.
 * Add a writer by inserting one entry under that name.
 */
export const authorBoxes: Record<string, AuthorBoxProfile> = {
  "Fizaa Madhok": {
    name: "Fizaa Madhok",
    photoUrl:
      "https://8mjpruwgqc0qkgho.public.blob.vercel-storage.com/dalimss-news/articles/image/1790920701678-fizaa-madhok-author-yOWjDXzHieFjnT0R7JshNaOVRrKaYH.jpg",
    photoAlt: "Fizaa Madhok",
    jobTitle: "Additional Director",
    organizationName: "Dalimss Sunbeam Group of Schools",
    bio: "Fizaa Madhok is Additional Director at the Dalimss Sunbeam Group of Schools. She gives her working hours to the betterment of the foundation school and works with toddlers who struggle with separation anxiety. Fizaa writes about parenting and working women.",
  },
  "Jhinuk Barman": {
    name: "Jhinuk Barman",
    photoUrl: "/newsroom-portraits/jhinuk-barman.png",
    photoAlt:
      "Jhinuk Barman, Content Head for Education at Dalimss News",
    jobTitle: "Content Head, Education",
    organizationName: "Dalimss News",
    bio: "Jhinuk Barman is Content Head for Education at Dalimss News. Originally from Assam, she is based in Varanasi and holds a postgraduate degree in Philosophy from Banaras Hindu University (BHU). She leads the education desk's content and also works on social issues, interviews, ground reports and digital journalism. Her philosophy background and her interest in gender and society shape how she reports. She looks past the headline to why a story matters and explains complicated subjects in plain language.",
    alumniOf: ["Banaras Hindu University"],
  },
  "Appurva Singh": {
    name: "Appurva Singh",
    photoUrl: "/newsroom-portraits/appurva-singh.png",
    photoAlt: "Appurva Singh, Journalist and News Anchor at Dalimss News",
    jobTitle: "Journalist and News Anchor",
    organizationName: "Dalimss News",
    bio: "Appurva Singh is a Journalist and News Anchor at Dalimss News. She completed her graduation in Mass Communication from the School of Management Sciences (SMS), Varanasi, and is now pursuing her postgraduate studies in Mass Communication at Mahatma Gandhi Kashi Vidyapith (MGKVP), Varanasi. She reports and presents the news with a focus on clear facts and on stories that connect with people, aiming to make news easier to follow and more meaningful for viewers.",
    alumniOf: [
      "School of Management Sciences, Varanasi",
      "Mahatma Gandhi Kashi Vidyapith",
    ],
  },
  "Ansh Sisodia": {
    name: "Ansh Sisodia",
    alternateName: ["Rana Anshuman Singh"],
    photoUrl:
      "https://8mjpruwgqc0qkgho.public.blob.vercel-storage.com/dalimss-news/articles/image/1791295872535-ansh-sisodia-author-q4DTm9UilIT6lJzmhp8ukuDp3hDFAi.jpg",
    photoAlt: "Ansh Sisodia, Editor and Content Head for India at Dalimss News",
    jobTitle: "Editor and Content Head, India",
    organizationName: "Dalimss News",
    bio: "Ansh Sisodia, also known as Rana Anshuman Singh, is Editor and Content Head for India at Dalimss News, where he oversees the newsroom's India news and current affairs coverage. He holds a master's degree in Mass Communication from Mahatma Gandhi Kashi Vidyapith, Varanasi. His work spans reporting, research, script writing, video production and social media.",
    alumniOf: ["Mahatma Gandhi Kashi Vidyapith"],
  },
  "Pankaj Yadav": {
    name: "Pankaj Yadav",
    photoUrl:
      "https://8mjpruwgqc0qkgho.public.blob.vercel-storage.com/dalimss-news/articles/image/1791295874252-pankaj-yadav-author-8euwS8kTrOleqHLeIp0jxxGrX5wqxn.jpg",
    photoAlt: "Pankaj Yadav, Editor and Journalist at Dalimss News",
    jobTitle: "Editor and Journalist",
    organizationName: "Dalimss News",
    bio: "Pankaj Yadav is an editor and journalist at Dalimss News. He holds a postgraduate degree in Mass Communication from Mahatma Gandhi Kashi Vidyapith, Varanasi. Pankaj specialises in visual storytelling, video production and graphic design, and his focus is on making every story clear and easy to follow, in words and in pictures.",
    alumniOf: ["Mahatma Gandhi Kashi Vidyapith"],
  },
  "Tanishka Upadhyay": {
    name: "Tanishka Upadhyay",
    photoUrl:
      "https://8mjpruwgqc0qkgho.public.blob.vercel-storage.com/dalimss-news/articles/image/1791296311996-tanishka-upadhyay-author-v2-R9xtB905fMW5782fERTnYfQEaa0whN.jpg",
    photoAlt: "Tanishka Upadhyay, Journalist and News Anchor at Dalimss News",
    jobTitle: "Journalist and News Anchor",
    organizationName: "Dalimss News",
    bio: "Tanishka Upadhyay is a journalist and news anchor at Dalimss News. A Mass Communication graduate of Mahatma Gandhi Kashi Vidyapith, Varanasi, she covers important news, current affairs and public-interest stories, and cares most about explaining them clearly.",
    alumniOf: ["Mahatma Gandhi Kashi Vidyapith"],
  },
  "Aditya Rudraksh Sehgal": {
    name: "Aditya Rudraksh Sehgal",
    alternateName: ["Rudraksh Sehgal"],
    photoUrl:
      "https://8mjpruwgqc0qkgho.public.blob.vercel-storage.com/dalimss-news/articles/image/1791629473113-aditya-rudraksh-sehgal-author-oyC2cAdXwtEKynTwsajRhmA45wt4C5.jpg",
    photoAlt: "Aditya Rudraksh Sehgal, journalist at Dalimss News",
    jobTitle: "Journalist, Varanasi and Automotive",
    organizationName: "Dalimss News",
    bio: "Aditya Rudraksh Sehgal is a Varanasi-based journalist, host and automotive storyteller. He completed his BA in Mass Communication and Journalism at Mahatma Gandhi Kashi Vidyapith in 2020 and began his career in automotive journalism, hosting Rolling Pistons in Gurgaon and later Trakin Auto in Pune. He has also worked on national and international assignments, including coordinating between the Government of India and YPO during the first Silicon Investment Corridor hosted by President Droupadi Murmu, and he is the Asia Correspondent for Adventure Rider Magazine, covering motorcycling and travel across the region. At Dalimss News he reports from the ground in Varanasi, with a focus on the city's culture, people, civic issues and changing urban landscape. His experience spans automotive journalism, live hosting, field reporting and cultural storytelling.",
    alumniOf: ["Mahatma Gandhi Kashi Vidyapith"],
  },
  "Saurav Yadav": {
    name: "Saurav Yadav",
    photoUrl:
      "https://8mjpruwgqc0qkgho.public.blob.vercel-storage.com/dalimss-news/articles/image/1791295877261-saurav-yadav-author-h6jmLfLS0AA3Q2AWUBt0M1q3mlC1Iv.jpg",
    photoAlt: "Saurav Yadav, Editor-in-Chief of Dalimss News",
    jobTitle: "Editor-in-Chief",
    organizationName: "Dalimss News",
    bio: "Saurav Yadav is the Editor-in-Chief of Dalimss News. He leads the newsroom's editorial strategy, daily operations and digital content. Saurav holds a master's degree in Communication and Media Studies from Banaras Hindu University, and his focus is on accurate, credible journalism and a stronger digital presence for Dalimss News.",
    alumniOf: ["Banaras Hindu University"],
  },
  "Ajay Verma": {
    name: "Ajay Verma",
    photoUrl: "/newsroom-portraits/ajay-verma.jpg",
    photoAlt: "Ajay Verma, News Editor at Dalimss News",
    jobTitle: "News Editor",
    organizationName: "Dalimss News",
    bio: "Ajay Verma is a News Editor at Dalimss News. He is passionate about checking facts and searching for the truth.",
  },
  "Riya Singh": {
    name: "Riya Singh",
    photoUrl: "/newsroom-portraits/riya-singh.jpg",
    photoAlt: "Riya Singh, Journalist at Dalimss News",
    jobTitle: "Journalist",
    organizationName: "Dalimss News",
    bio: "Riya Singh is a journalist at Dalimss News, where she works in news reporting and content presentation. She has a strong interest in news anchoring, reporting and digital journalism, and has professional experience with ABP Network digital content. She is passionate about journalism, storytelling and delivering impactful news to audiences.",
  },
  "Sonu Kumar": {
    name: "Sonu Kumar",
    photoUrl: "/newsroom-portraits/sonu-kumar.jpg",
    photoAlt: "Sonu Kumar, Journalist at Dalimss News",
    jobTitle: "Journalist",
    organizationName: "Dalimss News",
    bio: "Sonu Kumar is a Crime Journalist on camera and an investigative journalist at Dalimss News. He received his education in Varanasi and has been associated with journalism since 2017. His work involves news gathering, crime reporting and highlighting public concerns, guided by impartiality, accuracy and factual reporting.",
  },
  "Saisa Khandelwal": {
    name: "Saisa Khandelwal",
    photoUrl: "/newsroom-portraits/saisa-khandelwal.jpg",
    photoAlt: "Saisa Khandelwal, Intern Reporter at Dalimss News",
    jobTitle: "Intern Reporter",
    organizationName: "Dalimss News",
    bio: "Saisa Khandelwal is an Intern Reporter at Dalimss News and a Mass Communication student. She works in digital content creation, social media management, news reporting and video production, and is developing her skills in journalism, reporting and news presentation. She has also interned at Red FM, AI Margdarshak and Khula Aasman Sanstha, and creates content for her YouTube channel Banarasi Warriors and the Instagram news platform News and Noise.",
  },
  "Anamika Pandey": {
    name: "Anamika Pandey",
    photoUrl: "/newsroom-portraits/anamika-pandey.jpg",
    photoAlt: "Anamika Pandey, Senior Journalist at Dalimss News",
    jobTitle: "Senior Journalist",
    organizationName: "Dalimss News",
    bio: "Anamika Pandey is a Senior Journalist at Dalimss News, specialising in news reporting, field journalism and digital news presentation. She has experience covering major social, political and regional developments, with a focus on impactful and informative storytelling. She studied Journalism and Mass Communication at Banaras Hindu University (BHU) and Makhanlal Chaturvedi National University, and brings a research-oriented, professional approach to responsible and credible reporting.",
    alumniOf: [
      "Banaras Hindu University",
      "Makhanlal Chaturvedi National University",
    ],
  },
  "Maahir Madhok": {
    name: "Maahir Madhok",
    photoUrl: "https://maahirmadhok.in/img/maahir-madhok.jpg",
    photoAlt: "Portrait of Maahir Madhok",
    jobTitle: "Founder and CEO, Dalimss News",
    organizationName: "Dalimss News",
    bio: "Maahir Madhok is the CEO of Dalimss News, a digital news network he launched in February 2024, headquartered in Gurugram and Varanasi. He is also Additional Director of Dalimss Sunbeam Group of Schools, a CBSE school group in Varanasi founded in 1972, a role he has held since October 2021. He writes about how Indian schools can prepare children for adult life and an AI-shaped world.",
    sameAs: [
      { label: "Website", url: "https://maahirmadhok.in" },
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/maahir-madhok-b1b336b9",
      },
      { label: "X", url: "https://x.com/maahirmadhok" },
      { label: "Facebook", url: "https://www.facebook.com/maahirmadhok" },
      { label: "Instagram", url: "https://www.instagram.com/madhokmaahir" },
      { label: "Wikidata", url: "https://www.wikidata.org/wiki/Q141636630" },
    ],
  },
  // Public author slug: dr-sangeeta-bhatia
  "Dr Sangeeta Bhatia": {
    name: "Dr Sangeeta Bhatia",
    photoUrl: "",
    photoAlt: "Dr Sangeeta Bhatia",
    jobTitle: "Founder and Principal, KIIT World School, Delhi",
    organizationName: "KIIT World School, Delhi",
    guest: true,
    bio: "Dr Sangeeta Bhatia is the principal of KIIT World School, Delhi. She writes here as a guest contributor, and the views in this piece are her own.",
  },
  // Joint guest byline on the Varanasi festivals feature (article 3699).
  "Ms. Ishita Dwivedi and Prof. Shyju P J": {
    name: "Ms. Ishita Dwivedi and Prof. Shyju P J",
    photoUrl: "",
    photoAlt: "Ms. Ishita Dwivedi and Prof. Shyju P J",
    jobTitle: "Guest contributors, Banaras Hindu University",
    organizationName: "Banaras Hindu University",
    guest: true,
    bio: "Ms. Ishita Dwivedi is pursuing research in Tourism Management from Banaras Hindu University. She is a native of Ramnagar. Prof. Shyju P J is the Coordinator of Centre for Tourism & Hospitality Studies at Banaras Hindu University.",
    contributors: [
      {
        name: "Ms. Ishita Dwivedi",
        jobTitle: "Research scholar, Tourism Management",
        organizationName: "Banaras Hindu University",
        bio: "Ms. Ishita Dwivedi is pursuing research in Tourism Management from Banaras Hindu University. She is a native of Ramnagar.",
      },
      {
        name: "Prof. Shyju P J",
        jobTitle: "Coordinator, Centre for Tourism & Hospitality Studies",
        organizationName: "Banaras Hindu University",
        bio: "Prof. Shyju P J is the Coordinator of Centre for Tourism & Hospitality Studies at Banaras Hindu University.",
      },
    ],
  },
};

export function getAuthorBox(
  name: string | null | undefined
): AuthorBoxProfile | null {
  if (!name) return null;
  const canonical = canonicalAuthorName(name);
  if (authorBoxes[canonical]) return authorBoxes[canonical];
  const comma = canonical.indexOf(",");
  if (comma === -1) return null;
  const clean = canonicalAuthorName(canonical.slice(0, comma));
  return authorBoxes[clean] ?? null;
}
