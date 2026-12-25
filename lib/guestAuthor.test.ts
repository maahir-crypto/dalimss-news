import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { authorBoxes, getAuthorBox } from "./authorBoxes";
import {
  articleAuthorView,
  authorPageTarget,
  authorTypeFromPipeline,
  buildArticleAuthorNode,
  expandAuthorLookupNames,
  guestAuthorCard,
  guestInitials,
  isGuestAuthor,
  publicAuthorPath,
  resolveGuestIdentity,
} from "./guestAuthor";

const ARCHANA_LIVE = JSON.parse(
  readFileSync(
    new URL("./fixtures/archana-s-mankotia.json", import.meta.url),
    "utf8"
  )
) as {
  customAuthor: string;
  category: string;
  tags: string;
  reportingBasis: string;
  language: string | null;
  authorType: string | null;
  authorJobTitle: string | null;
  authorOrganization: string | null;
};

const ARCHANA =
  "Archana S Mankotia, Director, Maharani Gayatri Devi Girls' School";
const ARCHANA_BASIS =
  "Guest email Q&A sent to Dalimss News Education by Archana S Mankotia, Director, Maharani Gayatri Devi Girls' School, on 2026-12-07T04:38.";

describe("isGuestAuthor", () => {
  it("detects the Archana education Q&A from the byline, sources and Education Voices", () => {
    assert.equal(
      isGuestAuthor({
        customAuthor: ARCHANA,
        category: "Education, Opinion",
        tags: "Education Voices, Education, Opinion",
        reportingBasis: ARCHANA_BASIS,
      }),
      true
    );
  });

  it("accepts an explicit authorType, guest flag, role or contributor tag", () => {
    assert.equal(
      isGuestAuthor({ customAuthor: "Jane Doe", authorType: "guest" }),
      true
    );
    assert.equal(
      isGuestAuthor({ customAuthor: "Jane Doe", authorType: "contributor" }),
      true
    );
    assert.equal(isGuestAuthor({ customAuthor: "Jane Doe", guest: true }), true);
    assert.equal(
      isGuestAuthor({ customAuthor: "Jane Doe", role: "contributor" }),
      true
    );
    assert.equal(
      isGuestAuthor({ customAuthor: "Jane Doe", tags: "Education, contributor" }),
      true
    );
    assert.equal(
      isGuestAuthor({
        customAuthor: "Dr Sangeeta Bhatia",
        curatedGuest: true,
      }),
      true
    );
  });

  it("falls back to sources text, Education Voices, or a title after a comma", () => {
    assert.equal(
      isGuestAuthor({
        customAuthor: "Asha Verma",
        sourcesText: "Q&A sent to the education desk",
      }),
      true
    );
    assert.equal(
      isGuestAuthor({
        customAuthor: "Asha Verma",
        reportingBasis:
          "A column contributed to the education desk by Asha Verma after an interview.",
      }),
      true
    );
    assert.equal(
      isGuestAuthor({ customAuthor: "Asha Verma", tags: "Education Voices" }),
      true
    );
    assert.equal(
      isGuestAuthor({ customAuthor: "Asha Verma", category: "Education Voices" }),
      true
    );
    assert.equal(isGuestAuthor({ customAuthor: ARCHANA }), true);
  });

  it("leaves staff, desk and newsroom bylines unchanged", () => {
    assert.equal(
      isGuestAuthor({
        customAuthor: "Fizaa Madhok",
        curatedStaff: true,
        category: "Education",
        reportingBasis: "Guest documents contributed by the school",
        tags: "Education Voices, contributor",
      }),
      false
    );
    assert.equal(
      isGuestAuthor({
        customAuthor: "Jhinuk Barman",
        curatedStaff: true,
        category: "Education",
        tags: "Education",
      }),
      false
    );
    assert.equal(
      isGuestAuthor({ customAuthor: "Jhinuk Barman", category: "Education" }),
      false
    );
    assert.equal(
      isGuestAuthor({
        customAuthor: "Dalimss Editorial Team",
        authorType: "guest",
        reportingBasis: ARCHANA_BASIS,
      }),
      false
    );
    assert.equal(isGuestAuthor({ customAuthor: "Dalimss News Desk" }), false);
    assert.equal(
      isGuestAuthor({
        customAuthor: "Sanya Kapoor, Technology Correspondent, Dalimss News",
      }),
      false
    );
    assert.equal(isGuestAuthor({ customAuthor: "Singh, Varanasi" }), false);
  });

  it("lets an explicit staff flag override the comma heuristic", () => {
    assert.equal(
      isGuestAuthor({ customAuthor: ARCHANA, authorType: "staff" }),
      false
    );
  });
});

describe("guest display", () => {
  it("splits Archana's name from her title and organisation without inventing a bio", () => {
    const card = guestAuthorCard({
      customAuthor: ARCHANA,
      category: "Education, Opinion",
      storyCount: 1,
      bio: "",
    });
    assert.equal(card.name, "Archana S Mankotia");
    assert.equal(
      card.roleLine,
      "Director, Maharani Gayatri Devi Girls' School"
    );
    assert.equal(
      card.contributorLine,
      "Guest contributor to Dalimss News Education"
    );
    assert.equal(card.bio, "");
    assert.equal(card.pieceLine, "Contributed 1 piece to Dalimss News");
    assert.equal(card.initials, "AS");
    assert.equal(card.moreFromLabel, "More from Archana S Mankotia");
    assert.equal(card.contributorLine.includes("reports for"), false);
  });

  it("uses Education only when this story is in Education", () => {
    const card = guestAuthorCard({
      customAuthor: "Asha Verma",
      category: "India",
      storyCount: 2,
    });
    assert.equal(card.contributorLine, "Guest contributor to Dalimss News");
    assert.equal(card.pieceLine, "Contributed 2 pieces to Dalimss News");
    assert.equal(card.roleLine, "");
    assert.equal(card.initials, "AV");
  });

  it("prefers explicit title and organisation fields", () => {
    const identity = resolveGuestIdentity({
      customAuthor: ARCHANA,
      jobTitle: "Head of School",
      organizationName: "MGD Girls' School",
    });
    assert.equal(identity.name, "Archana S Mankotia");
    assert.equal(identity.jobTitle, "Head of School");
    assert.equal(identity.organizationName, "MGD Girls' School");
    assert.equal(identity.roleLine, "Head of School, MGD Girls' School");
  });

  it("passes a real bio through and does not invent one", () => {
    const card = guestAuthorCard({
      customAuthor: "Dr Sangeeta Bhatia",
      jobTitle: "Founder and Principal, KIIT World School, Delhi",
      organizationName: "KIIT World School, Delhi",
      bio: "Dr Sangeeta Bhatia is the principal of KIIT World School, Delhi.",
      storyCount: 1,
      category: "Education",
    });
    assert.equal(
      card.bio,
      "Dr Sangeeta Bhatia is the principal of KIIT World School, Delhi."
    );
    assert.equal(card.initials, "SB");
  });

  it("takes initials from the first two name tokens", () => {
    assert.equal(guestInitials("Archana S Mankotia"), "AS");
    assert.equal(guestInitials("Fizaa Madhok"), "FM");
    assert.equal(guestInitials("Dr Sangeeta Bhatia"), "SB");
  });
});

describe("guest author schema", () => {
  it("describes Archana as a Person with affiliation and no newsroom employer", () => {
    const identity = resolveGuestIdentity({ customAuthor: ARCHANA });
    const node = buildArticleAuthorNode({
      authorName: ARCHANA,
      authorUrl: "https://dalimss.news/author/archana-s-mankotia-director-maharani-gayatri-devi-girls-school",
      newsroomByline: false,
      guest: true,
      identity,
    }) as {
      name: string;
      url: string;
      jobTitle: string;
      affiliation: { "@type": string; name: string };
      worksFor?: unknown;
    };
    assert.equal(node.name, "Archana S Mankotia");
    assert.equal(node.jobTitle, "Director");
    assert.deepEqual(node.affiliation, {
      "@type": "Organization",
      name: "Maharani Gayatri Devi Girls' School",
    });
    assert.equal(node.url, "https://dalimss.news/author/archana-s-mankotia");
    assert.equal(node.worksFor, undefined);
    assert.equal(JSON.stringify(node).includes("worksFor"), false);
    assert.equal(JSON.stringify(node).includes("reports for"), false);
  });

  it("keeps Fizaa Madhok on the staff worksFor shape", () => {
    const fizaa = authorBoxes["Fizaa Madhok"];
    const node = buildArticleAuthorNode({
      authorName: "Fizaa Madhok",
      authorUrl: "https://dalimss.news/author/fizaa-madhok",
      authorProfile: fizaa,
      newsroomByline: false,
      guest: false,
      identity: resolveGuestIdentity({
        customAuthor: "Fizaa Madhok",
        jobTitle: fizaa.jobTitle,
        organizationName: fizaa.organizationName,
      }),
    }) as {
      name: string;
      jobTitle: string;
      image?: string;
      worksFor: { name: string };
      affiliation?: unknown;
    };
    assert.equal(node.name, "Fizaa Madhok");
    assert.equal(node.jobTitle, "Additional Director");
    assert.equal(node.worksFor.name, "Dalimss Sunbeam Group of Schools");
    assert.equal(node.affiliation, undefined);
    assert.equal(node.image, fizaa.photoUrl);
    assert.equal(JSON.stringify(node).includes(fizaa.bio), false);
  });

  it("keeps a Dalimss News staff job title intact", () => {
    const maahir = authorBoxes["Maahir Madhok"];
    const node = buildArticleAuthorNode({
      authorName: "Maahir Madhok",
      authorUrl: "https://dalimss.news/author/maahir-madhok",
      authorProfile: maahir,
      newsroomByline: false,
      guest: false,
      identity: resolveGuestIdentity({ customAuthor: "Maahir Madhok" }),
    }) as { jobTitle: string; worksFor: { name: string } };
    assert.equal(node.jobTitle, "Founder and CEO, Dalimss News");
    assert.equal(node.worksFor.name, "Dalimss News");
  });

  it("gives a curated guest affiliation instead of worksFor", () => {
    const sangeeta = authorBoxes["Dr Sangeeta Bhatia"];
    const node = buildArticleAuthorNode({
      authorName: "Dr Sangeeta Bhatia",
      newsroomByline: false,
      guest: true,
      authorProfile: sangeeta,
      identity: resolveGuestIdentity({
        customAuthor: "Dr Sangeeta Bhatia",
        jobTitle: sangeeta.jobTitle,
        organizationName: sangeeta.organizationName,
      }),
    }) as {
      name: string;
      jobTitle: string;
      affiliation: { name: string };
      worksFor?: unknown;
    };
    assert.equal(node.name, "Dr Sangeeta Bhatia");
    assert.equal(node.jobTitle, "Founder and Principal");
    assert.equal(node.affiliation.name, "KIIT World School, Delhi");
    assert.equal(node.worksFor, undefined);
  });

  it("keeps a joint guest byline as separate people with affiliation", () => {
    const joint = authorBoxes["Ms. Ishita Dwivedi and Prof. Shyju P J"];
    const node = buildArticleAuthorNode({
      authorName: joint.name,
      authorUrl: "https://dalimss.news/author/ms-ishita-dwivedi-and-prof-shyju-p-j",
      authorProfile: joint,
      newsroomByline: false,
      guest: true,
      identity: resolveGuestIdentity({ customAuthor: joint.name }),
    }) as Array<{ name: string; affiliation: { name: string }; worksFor?: unknown }>;
    assert.equal(node.length, 2);
    assert.equal(node[0].name, "Ms. Ishita Dwivedi");
    assert.equal(node[1].name, "Prof. Shyju P J");
    assert.equal(node[0].affiliation.name, "Banaras Hindu University");
    assert.equal(node[0].worksFor, undefined);
    assert.equal(JSON.stringify(node).includes("worksFor"), false);
  });

  it("emits a newsroom desk as the publishing Organization", () => {
    const node = buildArticleAuthorNode({
      authorName: "Dalimss News Desk",
      authorUrl: "https://dalimss.news/author/dalimss-news-desk",
      newsroomByline: true,
      guest: false,
      identity: resolveGuestIdentity({ customAuthor: "Dalimss News Desk" }),
    }) as { "@type": string; "@id"?: string; name: string; jobTitle?: string; worksFor?: unknown };
    assert.equal(node["@type"], "Organization");
    assert.equal(node["@id"], "https://dalimss.news/#organization");
    assert.equal(node.name, "Dalimss News");
    assert.equal(node.jobTitle, undefined);
    assert.equal(node.worksFor, undefined);
  });
});

describe("author lookup", () => {
  it("points a guest comma byline at the clean author path", () => {
    assert.equal(publicAuthorPath(ARCHANA), "/author/archana-s-mankotia");
    assert.deepEqual(expandAuthorLookupNames([ARCHANA]), [
      ARCHANA,
      "Archana S Mankotia",
    ]);
  });

  it("reads the pipeline flag", () => {
    assert.equal(authorTypeFromPipeline({}), undefined);
    assert.equal(authorTypeFromPipeline({ authorType: "guest" }), "guest");
    assert.equal(authorTypeFromPipeline({ guest: true }), "guest");
    assert.equal(authorTypeFromPipeline({ authorType: "staff" }), "staff");
    assert.equal(authorTypeFromPipeline({ authorType: "" }), null);
  });
});

describe("Archana live article payload", () => {
  it("splits the byline the production page actually stores", () => {
    const view = articleAuthorView({
      ...ARCHANA_LIVE,
      sourcesText: ARCHANA_LIVE.reportingBasis,
      storyCount: 1,
    });
    assert.equal(view.guest, true);
    assert.equal(view.name, "Archana S Mankotia");
    assert.equal(
      view.roleLine,
      "Director, Maharani Gayatri Devi Girls' School"
    );
    assert.equal(
      view.contributorLine,
      "Guest contributor to Dalimss News Education"
    );
    assert.equal(view.pieceLine, "Contributed 1 piece to Dalimss News");
    assert.equal(view.bio, "");
    assert.equal(view.initials, "AS");
    assert.equal(view.moreFromLabel, "More from Archana S Mankotia");
    assert.equal(view.authorPath, "/author/archana-s-mankotia");
    assert.equal(view.name.includes(","), false);

    const schema = view.schemaAuthor as {
      name: string;
      url: string;
      jobTitle?: string;
      affiliation?: { name: string };
      worksFor?: unknown;
    };
    assert.equal(schema.name, "Archana S Mankotia");
    assert.equal(schema.jobTitle, "Director");
    assert.equal(
      schema.affiliation?.name,
      "Maharani Gayatri Devi Girls' School"
    );
    assert.equal(
      schema.url,
      "https://dalimss.news/author/archana-s-mankotia"
    );
    assert.equal(schema.worksFor, undefined);
    assert.equal(JSON.stringify(schema).includes("worksFor"), false);
  });

  it("still splits when the byline uses a nbsp or a curly apostrophe", () => {
    const curly = ARCHANA_LIVE.customAuthor
      .replace(/ /g, "\u00A0")
      .replace(/'/g, "\u2019");
    const view = articleAuthorView({
      ...ARCHANA_LIVE,
      customAuthor: curly,
      sourcesText: ARCHANA_LIVE.reportingBasis,
      storyCount: 1,
    });
    assert.equal(view.name, "Archana S Mankotia");
    assert.equal(view.roleLine.includes("Director"), true);
    assert.equal(view.authorPath, "/author/archana-s-mankotia");
  });

  it("keeps the clean author URL and does not send it to the long slug", () => {
    const clean = authorPageTarget(
      "archana-s-mankotia",
      ARCHANA_LIVE.customAuthor
    );
    assert.equal(clean.displayName, "Archana S Mankotia");
    assert.equal(clean.canonicalSlug, "archana-s-mankotia");

    const long = authorPageTarget(
      "archana-s-mankotia-director-maharani-gayatri-devi-girls-school",
      ARCHANA_LIVE.customAuthor
    );
    assert.equal(long.displayName, "Archana S Mankotia");
    assert.equal(long.canonicalSlug, "archana-s-mankotia");
    assert.notEqual(
      long.canonicalSlug,
      "archana-s-mankotia-director-maharani-gayatri-devi-girls-school"
    );
  });
});

describe("staff allowlist", () => {
  const staffBylines = [
    "Fizaa Madhok, Additional Director, Dalimss Sunbeam Group of Schools",
    "Maahir Madhok, Founder and CEO, Dalimss News",
    "Jhinuk Barman, Content Head, Education, Dalimss News",
    "Saurav Yadav, Editor-in-Chief, Dalimss News",
    "Dalimss Editorial Team",
  ];

  for (const byline of staffBylines) {
    it(`does not treat ${byline} as a guest`, () => {
      assert.equal(
        isGuestAuthor({
          customAuthor: byline,
          category: "Education, Opinion",
          tags: "Education Voices, contributor",
          reportingBasis:
            "Guest email Q&A sent to Dalimss News Education. A column contributed by the writer.",
        }),
        false
      );
    });
  }

  it("looks up Fizaa's staff record from the clean name inside a title byline", () => {
    const box = getAuthorBox(
      "Fizaa Madhok, Additional Director, Dalimss Sunbeam Group of Schools"
    );
    assert.equal(box?.name, "Fizaa Madhok");
    assert.equal(box?.guest, undefined);
    assert.equal(box?.photoUrl, authorBoxes["Fizaa Madhok"].photoUrl);
    const view = articleAuthorView({
      customAuthor:
        "Fizaa Madhok, Additional Director, Dalimss Sunbeam Group of Schools",
      category: "Education",
      tags: "Education Voices",
    });
    assert.equal(view.guest, false);
    assert.equal(view.name, "Fizaa Madhok");
    assert.equal(view.curated?.bio, authorBoxes["Fizaa Madhok"].bio);
    const schema = view.schemaAuthor as {
      name: string;
      worksFor?: { name: string };
      affiliation?: unknown;
    };
    assert.equal(schema.name, "Fizaa Madhok");
    assert.equal(schema.worksFor?.name, "Dalimss Sunbeam Group of Schools");
    assert.equal(schema.affiliation, undefined);
  });
});
