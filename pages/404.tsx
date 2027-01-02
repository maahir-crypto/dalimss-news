import Head from "next/head";
import Link from "next/link";

const links = [
  { href: "/", label: "Latest news" },
  { href: "/varanasi-news", label: "Varanasi news" },
  { href: "/gurugram-news", label: "Gurugram news" },
  { href: "/purvanchal-news", label: "पूर्वांचल समाचार" },
  { href: "/category/education", label: "Education news" },
  { href: "/category/technology", label: "Technology news" },
  { href: "/articles", label: "All articles" },
  { href: "/app", label: "Dalimss News app" },
];

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>Page not found | Dalimss News</title>
        <meta name="robots" key="robots" content="noindex, follow" />
      </Head>
      <div className="container mx-auto px-4 py-16">
        <h1 className="font-serif text-3xl font-bold text-gray-900">Page not found</h1>
        <p className="mt-3 max-w-2xl text-gray-700">
          This page may have moved or the address may be incorrect. These sections have the latest reporting from Dalimss News.
        </p>
        <nav aria-label="News sections" className="mt-8">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-lg border border-gray-200 px-4 py-3 font-semibold text-red-700 hover:bg-gray-50"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
