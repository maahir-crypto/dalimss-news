import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: [
      "@prisma/client",
      ".prisma/client",
      "@prisma/adapter-neon",
      "@prisma/adapter-pg",
      "@neondatabase/serverless",
      "pg",
    ],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = config.externals || [];
      if (Array.isArray(config.externals)) {
        config.externals.push("pg", "pg-native", "@prisma/adapter-pg", "@prisma/adapter-neon");
      }
    }
    return config;
  },

  // Vercel sets VERCEL_ENV at build (production, preview, or development)
  // and does not send it to the browser. Inline it so Clarity in
  // pages/_app.tsx can skip preview and dev without a server/client
  // mismatch. Empty means the variable was not set; the snippet then
  // loads only on dalimss.news.
  env: {
    NEXT_PUBLIC_VERCEL_ENV:
      process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV || "",
  },

  images: {
    // 31-day edge cache for optimized images. WebP only, so each
    // photo is not also encoded as AVIF. deviceSizes drops 2048 and
    // 3840; layout slots are 768px or smaller and featured images are
    // 1600x900, so 1920 is enough. imageSizes covers the fixed slots
    // the layout actually uses (nav, portraits, cards, related thumbs).
    // OG images and max-image-preview are untouched.
    // Article images use 70; Next.js and SEO images default to 75.
    qualities: [70, 75],
    minimumCacheTTL: 2678400,
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [32, 64, 96, 128, 160, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com", // <-- Google profile images
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com", // Vercel Blob storage
      },
      {
        protocol: "https",
        hostname: "media.dalimss.news",
      },
      {
        protocol: "https",
        hostname: "pub-22bd6b0188e047c2adbd9660cb723e75.r2.dev",
      },
    ],
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.dalimss.news" }],
        destination: "https://dalimss.news/:path*",
        permanent: true,
      },
      {
        source: "/rss",
        destination: "/feed.xml",
        permanent: true,
      },
      {
        source: "/rss.xml",
        destination: "/feed.xml",
        permanent: true,
      },
      {
        source: "/feed",
        destination: "/feed.xml",
        permanent: true,
      },
      {
        source: "/sitemap",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/sitemap_index.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/apps",
        destination: "/app",
        permanent: true,
      },
      {
        source: "/download",
        destination: "/app",
        permanent: true,
      },
      {
        source: "/download-app",
        destination: "/app",
        permanent: true,
      },
      {
        source: "/corrections",
        destination: "/corrections-policy",
        permanent: true,
      },
      {
        source: "/terms",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/varanasi",
        destination: "/varanasi-news",
        permanent: true,
      },
      {
        source: "/gurugram",
        destination: "/gurugram-news",
        permanent: true,
      },
      {
        source: "/gurgaon",
        destination: "/gurugram-news",
        permanent: true,
      },
      // City category archives fold onto the topic hubs. Next.js forwards
      // the request query, so ?page=N is preserved. Trailing slashes follow
      // the same default strip as the other permanent redirects.
      {
        source: "/purvanchal",
        destination: "/purvanchal-news",
        permanent: true,
      },
      {
        source: "/banaras-news",
        destination: "/varanasi-news",
        permanent: true,
      },
      {
        source: "/category/purvanchal",
        destination: "/purvanchal-news",
        permanent: true,
      },
      {
        source: "/category/varanasi",
        destination: "/varanasi-news",
        permanent: true,
      },
      {
        source: "/category/gurugram",
        destination: "/gurugram-news",
        permanent: true,
      },
      {
        source: "/category/gurgaon",
        destination: "/gurugram-news",
        permanent: true,
      },
      {
        source: "/technology",
        destination: "/category/technology",
        permanent: true,
      },
      {
        source: "/world",
        destination: "/category/world",
        permanent: true,
      },
      {
        source: "/lifestyle",
        destination: "/category/lifestyle",
        permanent: true,
      },
      {
        source: "/automotive",
        destination: "/category/automotive",
        permanent: true,
      },
      {
        source: "/education",
        destination: "/category/education",
        permanent: true,
      },
      {
        source: "/gurgaon-news",
        destination: "/gurugram-news",
        permanent: true,
      },
      {
        source: "/podcasts",
        destination: "/ott",
        permanent: true,
      },
      {
        source: "/podcasts/:path((?!feed\\.xml$).*)",
        destination: "/ott/:path",
        permanent: true,
      },
      {
        source: "/courses",
        destination: "/",
        permanent: true,
      },
      {
        source: "/my-courses",
        destination: "/",
        permanent: true,
      },
      {
        source: "/authors/:slug",
        destination: "/author/:slug",
        permanent: true,
      },
      {
        source: "/dalimss-news/about",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/articles/what-is-artificial-intelligence-ai",
        destination:
          "/articles/vda-cracks-down-on-illegal-constructions-in-zone-4-multiple-buildings-sealed",
        permanent: true,
      },
      // Thin-audit merges, 19 Nov 2026. Duplicate English or one-spec URLs
      // 301 to the surviving guide. Articles are not deleted.
      {
        source: "/articles/varanasi-census-self-enumeration-launch-id-nov16-2026",
        destination: "/articles/varanasi-census-self-enumeration-launch-nov16-2026",
        permanent: true,
      },
      {
        source: "/articles/gurugram-mcg-9am-cleaning-january-road-target-november-16",
        destination: "/articles/gurugram-road-cleaning-january-15-weekly-inspections-nov16",
        permanent: true,
      },
      {
        source: "/articles/xiaomi-18-pro-oppo-reno17-specs-india-launch-status",
        destination: "/articles/xiaomi-18-pro-global-launch-uk-prices-specs",
        permanent: true,
      },
      {
        source: "/articles/backpack-clearing-cftc-registration-exchange-pending",
        destination: "/articles/backpack-cftc-exchange-designation-november-2026",
        permanent: true,
      },
      {
        source: "/articles/ipad-a16-price-list-49900-to-103900",
        destination: "/articles/ipad-a16-49900-103900",
        permanent: true,
      },
      {
        source: "/articles/redmi-a7-pro-64gb-2tb",
        destination: "/articles/redmi-a7-pro-5g-4-6",
        permanent: true,
      },
      {
        source: "/articles/nokia-210-4g-24",
        destination: "/articles/nokia-210-4g-ai-180-days-2999",
        permanent: true,
      },
      {
        source: "/articles/nokia-110-4g-177",
        destination: "/articles/nokia-110-4g-2599",
        permanent: true,
      },
      {
        source: "/articles/nokia-106-4g-contacts-mobile-home-number-field",
        destination: "/articles/nokia-106-4g-hmd-101-4g-2599-2199",
        permanent: true,
      },
      {
        source: "/articles/ipad-pro-m5-139900-163900",
        destination: "/articles/ipad-pro-m5-2500-8900",
        permanent: true,
      },
      {
        source: "/articles/skoda-octavia-rs-park-assist",
        destination: "/articles/skoda-octavia-rs-price-5669000",
        permanent: true,
      },
      // 20 Nov 2026 Varanasi desk same-event merges.
      // The short land-lease slug is not a published article, so it stays
      // out of MERGED_ARTICLE_REDIRECTS and is config-only.
      {
        source: "/articles/varanasi-ganga-mahotsav-artist-programme-nov18-2026",
        destination: "/articles/varanasi-ganga-mahotsav-artists-namo-ghat-nov18-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-central-forces-land-lease-419-acres-nov19-2026",
        destination: "/articles/varanasi-dham-security-land-lease-nov18-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-central-forces-land-lease-419-acres-nov19",
        destination: "/articles/varanasi-dham-security-land-lease-nov18-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-svanidhi-vendor-welfare-award-nov20-2026",
        destination:
          "/articles/varanasi-vendor-welfare-award-scheme-linkages-nov20-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-kashi-security-land-lease-approved-nov18-2026",
        destination: "/articles/varanasi-dham-security-land-lease-nov18-2026",
        permanent: true,
      },
      // 24 Nov 2026 Gurugram desk same-event merges.
      {
        source:
          "/articles/gurugram-public-places-smoking-signboards-november23",
        destination:
          "/articles/gurugram-smoking-ban-parks-markets-signs-november-23",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-local-government-water-revenue-meet-november-23",
        destination:
          "/articles/gurugram-local-body-water-grants-upkeep-conference-nov23",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-panchayat-assets-caretakers-conference-nov23",
        destination:
          "/articles/gurugram-local-body-water-grants-upkeep-conference-nov23",
        permanent: true,
      },
      // 25 Nov 2026 Varanasi and Gurugram desk same-event merges.
      {
        source:
          "/articles/varanasi-ignca-accounts-post-karaundi-nov23-2026",
        destination:
          "/articles/varanasi-ignca-accounts-post-dec8-notice-nov23-2026",
        permanent: true,
      },
      {
        source:
          "/articles/apeda-varanasi-meeting-farrukhabad-qatar-nov20-2026",
        destination:
          "/articles/varanasi-apeda-export-meeting-support-nov24-2026",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-ten-debris-sites-500-acre-search-november-24",
        destination:
          "/articles/gurugram-ten-waste-sites-network-review-november-24",
        permanent: true,
      },
      // 27 Nov 2026 Varanasi and Gurugram desk same-event merges.
      {
        source: "/articles/varanasi-dengue-176-cases-nov26-2026",
        destination:
          "/articles/varanasi-dengue-176-cases-urban-rural-nov26-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-sangamam-first-207-delegates-depart-nov26-2026",
        destination:
          "/articles/varanasi-sangamam-first-207-delegates-train-nov26-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-nov28-cantt-bhu-traffic-restrictions-2026",
        destination:
          "/articles/varanasi-nov28-traffic-bus-diversions-bhu-timings-2026",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-university-event-agencies-december-3-bid-november-26",
        destination:
          "/articles/gurugram-university-event-contract-bids-december-3-nov26",
        permanent: true,
      },
      // 29 Nov 2026 Gurugram and Varanasi desk same-event merges.
      {
        source:
          "/articles/gurugram-smartworks-creditor-hearing-february23-notice-nov28",
        destination:
          "/articles/gurugram-smartworks-385-crore-hearing-notice-nov28",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-housing-society-energy-award-deadline-december-23",
        destination:
          "/articles/gurugram-housing-societies-energy-awards-december23-nov27",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-parking-176421-challans-police-update-november-27",
        destination:
          "/articles/gurugram-parking-challans-45-day-review-november-27",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-ayurveda-spark-awareness-closed-deadline-nov29-2026",
        destination:
          "/articles/varanasi-spark-reminder-nov16-cutoff-nov29-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-biennale-public-opening-nov28-2026",
        destination:
          "/articles/varanasi-biennale-exhibitions-open-bharat-kala-nov27-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-sangamam-150-pupils-namo-ghat-nov30-2026",
        destination:
          "/articles/varanasi-namo-ghat-150-students-reading-nov30-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-ravidas-yatra-departs-khuralgarh-nov30-2026",
        destination:
          "/articles/varanasi-ravidas-yatra-seer-govardhanpur-nov30-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-dec1-two-memu-cancelled-express-diversions-2026",
        destination:
          "/articles/varanasi-padav-road-bridge-two-memus-dec1-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-padav-ramnagar-closure-dec1-memu-changes-2026",
        destination:
          "/articles/varanasi-padav-road-bridge-two-memus-dec1-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-council-revised-budget-lane-drainage-nov30-2026",
        destination:
          "/articles/varanasi-council-revised-budget-2890-crore-nov30-2026",
        permanent: true,
      },
      // 4 Dec 2026 Varanasi desk same-event merges.
      {
        source: "/articles/varanasi-namo-hanuman-ghat-350-bachche-dec3-2026-hi",
        destination:
          "/articles/varanasi-hanuman-namo-ghat-lekhak-350-vidyarthi-dec3-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-manikarnika-ngt-inspection-order-dec1-2026",
        destination:
          "/articles/varanasi-manikarnika-ghat-ngt-inspection-dec1-2026",
        permanent: true,
      },
      // 5 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
      {
        source:
          "/articles/indiaai-catch-2-cancer-ai-grants-eligibility-deadline",
        destination:
          "/articles/catch-2-cancer-care-startup-pilot-grants-december-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-sunder-bagiya-cancer-trial-posts-dec11-2026",
        destination:
          "/articles/varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-sunder-bagiya-hospital-three-roles-dec4-2026",
        destination:
          "/articles/varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-lahartara-sunder-bagiya-jobs-dec11-2026",
        destination:
          "/articles/varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-sunder-bagiya-imaging-fellows-dec4-2026",
        destination:
          "/articles/varanasi-sunder-bagiya-imaging-fellowships-dec4-2026",
        permanent: true,
      },
      // 6 Dec 2026 Varanasi desk same-event merges. Keeper kept, facts folded into the keeper in the CMS.
      {
        source:
          "/articles/varanasi-hanuman-ghat-bhu-farm-session-dec5-2026",
        destination:
          "/articles/varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-lanka-bhu-farm-exchange-dec5-2026",
        destination:
          "/articles/varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-lanka-namo-hanuman-ghat-farm-visit-dec5-2026",
        destination:
          "/articles/varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026",
        permanent: true,
      },
      // 7 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
      {
        source:
          "/articles/varanasi-sangamam-52-teachers-school-update-dec2-2026",
        destination:
          "/articles/varanasi-sangamam-52-teachers-three-cities-dec2-2026",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-gmda-commissioner-mcg-transfer-order-december6",
        destination:
          "/articles/gurugram-mcg-joint-commissioner-postings-december6",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-mcg-joint-commissioners-behera-division-december6",
        destination:
          "/articles/gurugram-mcg-joint-commissioner-postings-december6",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-three-tehsils-land-registry-probe-december4",
        destination:
          "/articles/gurugram-land-registry-acb-three-tehsils-december4",
        permanent: true,
      },
      // 8 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
      {
        source:
          "/articles/varanasi-karaundi-rojgar-mela-documents-dec15-16-2026",
        destination:
          "/articles/varanasi-karaundi-job-fair-registration-dec15-2026",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-workplace-awards-december18-notice-december7",
        destination:
          "/articles/gurugram-workplace-award-december18-confirmation-dec7",
        permanent: true,
      },
      {
        source:
          "/articles/gurugram-fortis-six-hospitals-gleneagles-deal-december7",
        destination:
          "/articles/gurugram-fortis-gleneagles-vote-december8-notice-dec7",
        permanent: true,
      },
      // 9 Dec 2026 same-event merge. Keeper kept (no unique facts in the copy).
      {
        source:
          "/articles/gurugram-cbse-affiliation-meeting-register-december15",
        destination:
          "/articles/cbse-open-house-affiliation-meeting-registration",
        permanent: true,
      },
      // 10 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
      {
        source:
          "/articles/gurugram-gita-video-contest-december14-deadline-dec9",
        destination:
          "/articles/gurugram-gita-video-entry-deadline-december14-festival",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-ramnagar-homes-skills-job-letters-dec8-2026",
        destination:
          "/articles/varanasi-ramnagar-aftercare-four-appointments-dec8-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-shahanshahpur-iivr-seed-training-dec11-2026",
        destination:
          "/articles/varanasi-jakkhini-iivr-seed-course-ten-dec9-2026",
        permanent: true,
      },
      // 11 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
      {
        source: "/articles/varanasi-lanka-iit-bhu-paving-tender-dec9-2026",
        destination: "/articles/varanasi-lanka-iit-bhu-paving-bids-dec9-2026",
        permanent: true,
      },
      {
        source:
          "/articles/varanasi-dec12-13-regional-fog-warning-dec10-2026",
        destination: "/articles/varanasi-weekend-fog-warning-dec10-2026",
        permanent: true,
      },
      // 12 Dec 2026 same-event merge. Keeper kept, facts folded into the keeper in the CMS.
      {
        source: "/articles/varanasi-lanka-bhu-13878-degrees-dec10-2026",
        destination: "/articles/varanasi-lanka-bhu-joshi-chief-guest-dec10-2026",
        permanent: true,
      },
      // 13 Dec 2026 same-event merges. Keepers kept, facts folded into the keepers in the CMS.
      {
        source: "/articles/varanasi-vasundhara-colony-hospital-2031-dec12-2026",
        destination: "/articles/varanasi-vasundhara-hospital-first-phase-2031-dec12-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-paras-health-500-bed-hospital-2031-vasundhara-colony",
        destination: "/articles/varanasi-vasundhara-hospital-first-phase-2031-dec12-2026",
        permanent: true,
      },
      {
        source: "/articles/frido-250-crore-claypond-orbimed-consumer-health",
        destination: "/articles/frido-250-crore-claypond-orbimed-comfort-stores",
        permanent: true,
      },
      {
        source: "/articles/bhashini-maharashtra-mahavistaar-15000-voice-calls",
        destination: "/articles/mahavistaar-bhashini-voice-ai-15000-farmer-calls",
        permanent: true,
      },
      // 14 Dec 2026 same-event merge. The keeper already carries every fact in the copy.
      {
        source: "/articles/iit-kanpur-drone-hub-500-crore-military-technology",
        destination: "/articles/iit-kanpur-drone-hub-500-crore-startup-research",
        permanent: true,
      },
      // 16 Dec 2026 same-event merge. Unique sourced facts from the copy were folded into the keeper.
      {
        source: "/articles/varanasi-lanka-bhu-teacher-arrest-dec15-2026",
        destination: "/articles/varanasi-lanka-bhu-teacher-suspended-dec15-2026",
        permanent: true,
      },
      // 17 Dec 2026 same-event merges. Unique sourced facts from the copies were folded into the keepers.
      {
        source: "/articles/varanasi-uptet-revised-result-2287-dec14-2026",
        destination: "/articles/uptet-revised-result-qualified-candidates",
        permanent: true,
      },
      {
        source: "/articles/varanasi-circuit-house-road-repairs-dec15-2026",
        destination: "/articles/varanasi-cantt-shelter-road-review-dec15-2026",
        permanent: true,
      },
      // 25 Dec 2026 same-event merges. Keepers kept; retired URLs 308 to the surviving story.
      {
        source: "/articles/varanasi-mgkvp-semester-fee-exam-deadlines-oct30-2026",
        destination: "/articles/varanasi-maldahiya-mgkvp-exam-forms-dec16-2026",
        permanent: true,
      },
      {
        source: "/articles/varanasi-challan-lok-adalat-help-contacts-nov28-2026",
        destination: "/articles/varanasi-national-lok-adalat-december-12-2026",
        permanent: true,
      },
      // 30 Dec 2026 same-event merges. Keepers kept; retired URLs 308 to the surviving story.
      {
        source: "/articles/varanasi-acc-admit-cards-noon-exam-jan4-2027",
        destination: "/articles/acc-cee-2027-january-4-exam-noon-admit-card",
        permanent: true,
      },
      {
        source: "/articles/gurugram-water-shutdown-december30-end-times-conflict",
        destination: "/articles/gurugram-water-shutdown-dec31-10am-update-dec29",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    return {
      // afterFiles runs after public files and non-dynamic pages (robots.txt,
      // ads.txt, llms.txt) and before dynamic routes. A Pages Router file
      // named [key].txt does not keep the ".txt" suffix in its route regex,
      // so the key file is this rewrite instead of a dynamic page.
      beforeFiles: [],
      afterFiles: [
        {
          source: "/:key.txt",
          destination: "/api/indexnow-key?key=:key",
        },
        {
          source: "/prices/:hub.csv",
          destination: "/api/price-hub-csv?hub=:hub",
        },
      ],
      fallback: [],
    };
  },

  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/auth/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/articles/:slug/edit',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/stories/:slug/edit',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/profile',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/ott/new',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/ott/:slug/edit',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive'
          }
        ]
      },
      {
        source: '/.well-known/assetlinks.json',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/json; charset=utf-8'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600'
          }
        ]
      },
      {
        source: '/.well-known/apple-app-site-association',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/json'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600'
          }
        ]
      },
      {
        source: '/llms.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=3600, stale-while-revalidate=86400'
          }
        ]
      },
      {
        source: '/llms-full.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=3600, stale-while-revalidate=86400'
          }
        ]
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/uploads/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/ott-media/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/newsroom-portraits/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/brand/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/preferred-source/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/favorites/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/logo.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/logo-square.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/favicon.ico',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/favicon.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000'
          }
        ]
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
          }
        ]
      }
    ]
  }
};

export default nextConfig;

// Lets `next dev` see Wrangler bindings. No-ops on a normal Vercel build.
initOpenNextCloudflareForDev();
