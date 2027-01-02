import HubAppDownloads from "@/components/HubAppDownloads";
import { GetServerSideProps } from "next";
import { setPublicPageCache } from "@/lib/publicCache";
import Head from "next/head";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AuthorProfileLinks } from "@/components/AuthorProfileLinks";
import { Pagination } from "@/components/Pagination";
import { Article } from "@/types";
import {
  SITE_URL,
  SITE_NAME,
  ORGANIZATION_ID,
  metaDescription,
  authorSlug,
  canonicalAuthorName,
  authorNameVariants,
  absoluteImageUrl,
  isNewsroomByline,
  formatDateIST,
} from "@/lib/seo";
import { getCategoriesByDbValue } from "@/lib/categories";
import {
  articleIdsForAuthorVariants,
  findGuestAuthorBySlug,
} from "@/lib/authorMatch";
import prisma from "@/lib/prisma";
import { getAuthorPortrait } from "@/lib/author-portraits";
import {
  authorSameAsUrls,
  formatAuthorRole,
  getAuthorBox,
} from "@/lib/authorBoxes";
import {
  authorPageTarget,
  guestContributorLine,
  guestSchemaJobTitle,
  isGuestAuthor,
  publicAuthorName,
  resolveGuestIdentity,
  storyInEducation,
} from "@/lib/guestAuthor";
import {
  LISTING_PAGE_SIZE,
  listingExcerpt,
  listingArchiveRobots,
  listingPath,
  parsePageParam,
} from "@/lib/pagination";
import { UserCircleIcon } from "@heroicons/react/24/outline";

interface Props {
  authorName: string;
  authorSlugStr: string;
  articles: Article[];
  firstPublished: string;
  beats: string[];
  page: number;
  totalPages: number;
  totalCount: number;
  pageLanguage: "en" | "hi";
  guestProfile: {
    roleLine: string;
    jobTitle: string;
    organizationName: string;
    inEducation: boolean;
  } | null;
  profile: {
    bio: string | null;
    beat: string | null;
    experience: string | null;
    imageUrl: string | null;
    professionalUrl: string | null;
    email: string | null;
  } | null;
}

/**
 * Convert a URL slug back to a display name:
 * "sushant-gaurav" → "Sushant Gaurav"
 */
function slugToName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function AuthorPage({
  authorName,
  authorSlugStr,
  articles,
  firstPublished,
  beats,
  profile,
  page,
  totalPages,
  totalCount,
  pageLanguage,
  guestProfile = null,
}: Props) {
  const hindiPage = pageLanguage === "hi";
  const profileUrl = `${SITE_URL}/author/${authorSlugStr}`;
  const canonicalUrl = `${SITE_URL}${listingPath(
    `/author/${authorSlugStr}`,
    page
  )}`;
  const pageTitle = hindiPage
    ? page > 1
      ? `${authorName} के लेख, पृष्ठ ${page} | ${SITE_NAME}`
      : `${authorName} के लेख | ${SITE_NAME}`
    : page > 1
      ? `Articles by ${authorName} | Page ${page} | ${SITE_NAME}`
      : `Articles by ${authorName} | ${SITE_NAME}`;
  const curated = getAuthorBox(authorName);
  const curatedSameAs = authorSameAsUrls(curated);
  // Dalimss News Desk and other desk labels are the newsroom, not a person.
  const newsroom = isNewsroomByline(authorName);
  const portraitUrl = newsroom
    ? "/logo-square.png"
    : curated?.photoUrl || getAuthorPortrait(authorName) || profile?.imageUrl;
  const absolutePortraitUrl = portraitUrl
    ? absoluteImageUrl(portraitUrl)
    : `${SITE_URL}/logo.png`;
  const newsroomLine = hindiPage
    ? `${authorName} के नाम से छपी खबरें ${SITE_NAME} न्यूज़रूम की ओर से हैं.`
    : `${authorName} covers stories from the ${SITE_NAME} newsroom.`;
  const fullPageDescription = newsroom
    ? `${newsroomLine} ${
        hindiPage
          ? "हर लेख में रिपोर्टिंग का आधार, स्रोत और अपडेट का समय दिया गया है."
          : "Each article names its reporting basis, sources and update history."
      }`
    : curated?.bio ||
    profile?.bio ||
    (hindiPage
      ? `${SITE_NAME} पर ${authorName} के ${totalCount} लेख पढ़ें.`
      : `Read all ${totalCount} article${
          totalCount !== 1 ? "s" : ""
        } by ${authorName} on ${SITE_NAME}.`);

  const pageDescription = metaDescription(fullPageDescription);

  const personSchema = {
    "@type": "Person",
    name: authorName,
    ...(curated?.alternateName && curated.alternateName.length > 0
      ? { alternateName: curated.alternateName }
      : {}),
    url: profileUrl,
    ...(guestProfile
      ? {
          ...(guestSchemaJobTitle(
            guestProfile.jobTitle,
            guestProfile.organizationName
          )
            ? {
                jobTitle: guestSchemaJobTitle(
                  guestProfile.jobTitle,
                  guestProfile.organizationName
                ),
              }
            : {}),
          ...(guestProfile.organizationName.trim() &&
          guestProfile.organizationName.trim().toLowerCase() !==
            SITE_NAME.toLowerCase()
            ? {
                affiliation: {
                  "@type": "Organization",
                  name: guestProfile.organizationName,
                },
              }
            : {}),
        }
      : {
          worksFor: curated
            ? {
                "@type":
                  curated.organizationName === SITE_NAME
                    ? "NewsMediaOrganization"
                    : "Organization",
                name: curated.organizationName,
                ...(curated.organizationName === SITE_NAME
                  ? { "@id": ORGANIZATION_ID }
                  : {}),
              }
            : {
                "@id": ORGANIZATION_ID,
              },
          ...(curated?.jobTitle ? { jobTitle: curated.jobTitle } : {}),
        }),
    ...(curated?.alumniOf && curated.alumniOf.length > 0
      ? {
          alumniOf:
            curated.alumniOf.length === 1
              ? {
                  "@type": "CollegeOrUniversity",
                  name: curated.alumniOf[0],
                }
              : curated.alumniOf.map((school) => ({
                  "@type": "CollegeOrUniversity",
                  name: school,
                })),
        }
      : {}),
    knowsAbout: beats,
    ...(portraitUrl ? { image: absolutePortraitUrl } : {}),
    ...(curatedSameAs.length > 0
      ? { sameAs: curatedSameAs }
      : !curated && profile?.professionalUrl
        ? { sameAs: [profile.professionalUrl] }
        : {}),
    ...(!curated && profile?.email ? { email: profile.email } : {}),
    ...(guestProfile
      ? {}
      : {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "Newsroom",
            email: "editor@dalimss.news",
          },
        }),
  };

  const deskSchema = {
    "@type": "Organization",
    "@id": `${profileUrl}#desk`,
    name: authorName,
    url: profileUrl,
    parentOrganization: { "@id": ORGANIZATION_ID },
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo-square.png`,
      width: 512,
      height: 512,
    },
  };

  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    ...(hindiPage ? { inLanguage: "hi" } : {}),
    mainEntity: newsroom ? deskSchema : personSchema,
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo-square.png`,
        width: 512,
        height: 512,
      },
    },
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        {(totalCount === 0 || listingArchiveRobots(page)) && (
          <meta
            name="robots"
            key="robots"
            content={listingArchiveRobots(page) || "noindex, follow"}
          />
        )}
        {page > 1 && (
          <link
            rel="prev"
            href={`${SITE_URL}${listingPath(
              `/author/${authorSlugStr}`,
              page - 1
            )}`}
          />
        )}
        {page < totalPages && (
          <link
            rel="next"
            href={`${SITE_URL}/author/${authorSlugStr}?page=${page + 1}`}
          />
        )}

        {/* Open Graph */}
        <meta property="og:type" content="profile" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={absolutePortraitUrl} />
        <meta property="og:locale" content={hindiPage ? "hi_IN" : "en_IN"} />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={absolutePortraitUrl} />

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageSchema) }}
        />
      </Head>

      <div
        className="container mx-auto px-4 sm:px-6 lg:px-8 py-8"
        lang={hindiPage ? "hi" : undefined}
      >
        {/* Breadcrumbs */}
        <Breadcrumbs
          homeLabel={hindiPage ? "होम" : "Home"}
          navLabel={hindiPage ? "नेविगेशन पथ" : "Breadcrumb"}
          items={[
            { name: hindiPage ? "लेखक" : "Authors", href: "/authors" },
            { name: authorName, href: `/author/${authorSlugStr}` },
          ]}
        />

        {/* Author Info Section */}
        <section className="mb-10">
          <div className="bg-gradient-to-r from-gray-50 to-white border border-gray-100 rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {portraitUrl ? (
                <img
                  src={portraitUrl}
                  alt={
                    newsroom
                      ? `${SITE_NAME} logo`
                      : curated?.photoAlt ||
                    (hindiPage
                      ? `${authorName} का चित्र`
                      : `Portrait of ${authorName}`)
                  }
                  width={112}
                  height={112}
                  className={
                    newsroom
                      ? "h-24 w-24 rounded-full border-4 border-white bg-white object-contain p-2 shadow-md md:h-28 md:w-28"
                      : "h-24 w-24 rounded-full border-4 border-white object-cover shadow-md md:h-28 md:w-28"
                  }
                />
              ) : (
                <div className="w-24 h-24 md:w-28 md:h-28 bg-red-50 rounded-full flex items-center justify-center border-4 border-white shadow-md">
                  <UserCircleIcon className="w-16 h-16 md:w-20 md:h-20 text-red-300" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl md:text-4xl font-bold font-serif text-gray-900 mb-2">
                {authorName}
              </h1>
              <p className="text-gray-500 text-sm mb-4">
                {newsroom
                  ? hindiPage
                    ? `${SITE_NAME} न्यूज़रूम`
                    : `${SITE_NAME} newsroom`
                  : guestProfile
                  ? guestProfile.roleLine ||
                    guestContributorLine(
                      guestProfile.inEducation,
                      hindiPage ? "hi" : "en"
                    )
                  : curated
                    ? formatAuthorRole(curated)
                    : hindiPage
                      ? `${SITE_NAME} के प्रकाशित लेखक`
                      : `Published contributor at ${SITE_NAME}`}
              </p>
              <p className="text-gray-600 text-sm leading-relaxed max-w-2xl mb-4">
                {newsroom
                  ? pageDescription
                  : curated?.bio ||
                  profile?.bio ||
                  (hindiPage
                    ? `इस पृष्ठ पर ${authorName} के नाम से छपी खबरें एक जगह हैं. हर लेख में रिपोर्टिंग का आधार, स्रोत और अपडेट का समय दिया गया है.`
                    : `This page collects stories published under the ${authorName} byline. Article pages identify their available reporting basis, primary material and update history.`)}
              </p>
              <AuthorProfileLinks
                links={curated?.sameAs}
                className="mb-4 justify-center md:justify-start"
              />
              {!curated && profile?.experience && (
                <p className="text-gray-600 text-sm leading-relaxed max-w-2xl mb-4">
                  <strong className="text-gray-800">
                    {hindiPage ? "अनुभव:" : "Experience:"}
                  </strong>{" "}
                  {profile.experience}
                </p>
              )}
              {!curated && profile?.beat && (
                <p className="text-gray-600 text-sm leading-relaxed max-w-2xl mb-4">
                  <strong className="text-gray-800">
                    {hindiPage ? "रिपोर्टिंग क्षेत्र:" : "Reporting beat:"}
                  </strong>{" "}
                  {profile.beat}
                </p>
              )}
              {beats.length > 0 && (
                <p className="text-gray-600 text-sm leading-relaxed max-w-2xl mb-4">
                  <strong className="text-gray-800">
                    {hindiPage ? "प्रकाशित विषय:" : "Published beats:"}
                  </strong>{" "}
                  {beats.join(", ")}.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm">
                <div className="bg-red-50 text-red-700 px-4 py-2 rounded-full font-semibold">
                  {hindiPage
                    ? `${totalCount} लेख`
                    : `${totalCount} Article${totalCount !== 1 ? "s" : ""}`}
                </div>
                {firstPublished && (
                  <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full">
                    {hindiPage ? "लेखन शुरू: " : "Writing since "}
                    {formatDateIST(firstPublished, {
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                )}
                <Link
                  href="/corrections-policy"
                  className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full hover:text-red-600"
                >
                  {hindiPage ? "सुधार नीति" : "Corrections standards"}
                </Link>
                {!curated && profile?.professionalUrl && (
                  <a
                    href={profile.professionalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full hover:text-red-600"
                  >
                    {hindiPage ? "प्रोफेशनल प्रोफाइल" : "Professional profile"}
                  </a>
                )}
                {!curated && profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full hover:text-red-600"
                  >
                    {hindiPage ? "संपर्क" : "Contact"}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Articles Section */}
        <section>
          <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-6">
            <h2 className="text-xl md:text-2xl font-bold font-serif text-black uppercase tracking-tight relative">
              <span className="relative z-10 pr-4 bg-white">
                {hindiPage ? `${authorName} के लेख` : `Articles by ${authorName}`}
              </span>
              <span className="absolute bottom-0 left-0 w-full h-[1px] bg-red-600 transform translate-y-[1px]" />
            </h2>
          </div>

          {articles.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-xl">
                {hindiPage ? "कोई लेख नहीं मिला." : "No articles found."}
              </p>
              <Link
                href="/"
                className="mt-6 inline-block text-red-600 hover:text-red-700 font-semibold"
              >
                {hindiPage ? "होम पर वापस" : "← Back to Home"}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-8">
                <div className="flex flex-col gap-6">
                  {articles.map((article) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                      variant="horizontal"
                    />
                  ))}
                </div>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-4">
                <div className="sticky top-4 bg-gray-50 rounded-lg p-5 border border-gray-100">
                  <h3 className="text-lg font-bold font-serif text-gray-800 border-b border-red-600 pb-2 mb-4">
                    {hindiPage
                      ? "ताजा लेख"
                      : `Latest by ${authorName.split(" ")[0]}`}
                  </h3>
                  <div className="flex flex-col gap-0">
                    {articles.slice(0, 8).map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        variant="compact"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            pathname={`/author/${authorSlugStr}`}
            labels={
              hindiPage
                ? {
                    summary: `पृष्ठ ${page} / ${totalPages}`,
                    previous: "पिछला",
                    next: "अगला",
                    nav: "पृष्ठ",
                  }
                : undefined
            }
          />

          <HubAppDownloads lang={hindiPage ? "hi" : "en"} placement="author" />
        </section>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const slug = context.params?.slug as string;
  const page = parsePageParam(context.query.page);
  if (page === null) return { notFound: true };

  const authorName = canonicalAuthorName(slugToName(slug));
  const canonicalSlug = authorSlug(authorName);
  if (slug !== canonicalSlug) {
    return {
      redirect: {
        destination: listingPath(`/author/${canonicalSlug}`, page),
        permanent: true,
      },
    };
  }
  const authorVariants = authorNameVariants(authorName);

  try {
    let ids = await articleIdsForAuthorVariants(authorVariants);
    if (ids.length === 0) {
      // A staff journalist with a curated photo and bio gets a page before
      // the first story. It is noindex until a story exists.
      const staffBox = getAuthorBox(authorName);
      if (staffBox && !staffBox.guest && page === 1) {
        if (context.query.page !== undefined) {
          return { redirect: { destination: `/author/${canonicalSlug}`, permanent: true } };
        }
        setPublicPageCache(context.req, context.res);
        return {
          props: {
            authorName: staffBox.name,
            authorSlugStr: canonicalSlug,
            articles: [],
            firstPublished: "",
            beats: [],
            profile: null,
            guestProfile: null,
            page: 1,
            totalPages: 0,
            totalCount: 0,
            pageLanguage: "en",
            htmlLang: "en",
          },
        };
      }
      const legacy = await findGuestAuthorBySlug(slug);
      if (!legacy) return { notFound: true };
      if (legacy.slug !== slug) {
        return {
          redirect: {
            destination: listingPath(`/author/${legacy.slug}`, page),
            permanent: true,
          },
        };
      }
      ids = await articleIdsForAuthorVariants([legacy.byline, legacy.name]);
      if (ids.length === 0) return { notFound: true };
    }
    const where = { id: { in: ids } };

    const totalCount = await prisma.article.count({ where });
    if (totalCount === 0) return { notFound: true };

    const totalPages = Math.ceil(totalCount / LISTING_PAGE_SIZE);
    if (page > totalPages) return { notFound: true };

    const displaySample = await prisma.article.findFirst({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        customAuthor: true,
        authorType: true,
        category: true,
        tags: true,
        reportingBasis: true,
      },
    });
    const stored = canonicalAuthorName(
      displaySample?.customAuthor || authorName
    );
    const curatedForGuest =
      getAuthorBox(stored) || getAuthorBox(publicAuthorName(stored));
    const guest = isGuestAuthor({
      customAuthor: stored,
      authorType: displaySample?.authorType,
      category: displaySample?.category,
      tags: displaySample?.tags,
      reportingBasis: displaySample?.reportingBasis,
      curatedGuest: Boolean(curatedForGuest?.guest),
      curatedStaff: Boolean(curatedForGuest && !curatedForGuest.guest),
    });
    const identity = resolveGuestIdentity({
      customAuthor: stored,
      jobTitle:
        guest && curatedForGuest?.guest ? curatedForGuest.jobTitle : undefined,
      organizationName:
        guest && curatedForGuest?.guest
          ? curatedForGuest.organizationName
          : undefined,
    });
    const pageTarget = authorPageTarget(slug, stored);
    const displayName = pageTarget.displayName || authorName;
    if (slug !== pageTarget.canonicalSlug) {
      return {
        redirect: {
          destination: listingPath(`/author/${pageTarget.canonicalSlug}`, page),
          permanent: true,
        },
      };
    }
    const guestProfile = guest
      ? {
          roleLine: identity.roleLine,
          jobTitle: identity.jobTitle,
          organizationName: identity.organizationName,
          inEducation: storyInEducation(displaySample?.category),
        }
      : null;
    const authorSlugStr = pageTarget.canonicalSlug;
    if (page === 1 && context.query.page !== undefined) {
      return {
        redirect: {
          destination: `/author/${authorSlugStr}`,
          permanent: true,
        },
      };
    }

    const [rows, earliest, categoryRows, profile, hindiCount] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * LISTING_PAGE_SIZE,
        take: LISTING_PAGE_SIZE,
        select: {
          id: true,
          slug: true,
          title: true,
          content: true,
          mediaUrl: true,
          mediaType: true,
          readTimeInMinutes: true,
          category: true,
          customAuthor: true,
          createdAt: true,
          language: true,
        },
      }),
      prisma.article.findFirst({
        where,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: { createdAt: true },
      }),
      prisma.article.findMany({
        where,
        select: { category: true, language: true },
      }),
      prisma.authorProfile.findUnique({
        where: { slug: authorSlugStr },
        select: {
          bio: true,
          beat: true,
          experience: true,
          imageUrl: true,
          professionalUrl: true,
          email: true,
        },
      }),
      prisma.article.count({
        where: { AND: [where, { language: "hi" }] },
      }),
    ]);
    const pageLanguage: "en" | "hi" =
      hindiCount === totalCount ? "hi" : "en";

    const serializedArticles: Article[] = rows.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      content: listingExcerpt(article.content),
      mediaUrl: article.mediaUrl,
      mediaType: article.mediaType as Article["mediaType"],
      createdAt: article.createdAt.toISOString(),
      authorName: publicAuthorName(
        article.customAuthor || "Dalimss News Desk"
      ),
      authorAvatarUrl: "",
      readTimeInMinutes: article.readTimeInMinutes,
      claps: 0,
      commentsCount: 0,
      category: article.category,
      language: article.language,
    }));
    const beats = Array.from(
      new Map(
        categoryRows.flatMap((article) =>
          getCategoriesByDbValue(article.category).map((category) => {
            const label =
              article.language === "hi" && category.nameHi
                ? category.nameHi
                : category.name;
            return [`${category.slug}:${label}`, label] as const;
          })
        )
      ).values()
    );

    setPublicPageCache(context.req, context.res);
    return {
      props: {
        authorName: displayName,
        authorSlugStr,
        articles: serializedArticles,
        firstPublished: earliest?.createdAt.toISOString() || "",
        beats,
        profile,
        guestProfile,
        page,
        totalPages,
        totalCount,
        pageLanguage,
        htmlLang: pageLanguage,
      },
    };
  } catch (error) {
    console.error("Error fetching author articles:", error);
    return { notFound: true };
  }
};
