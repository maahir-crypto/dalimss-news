import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAuthorBox } from "@/lib/authorBoxes";
import { expandAuthorLookupNames } from "@/lib/guestAuthor";
import {
  INDEX_AUTHOR_SLUGS,
  authorNameVariants,
  authorSlug,
  canonicalAuthorName,
  isNewsroomByline,
} from "@/lib/seo";

const DEPARTED = [
  "Harsh Mehra",
  "Sumit Arora",
  "Kiara Kapoor",
  "Anahita Desai",
  "Sushant Gaurav",
  "SUSHANT GAUARAV",
  "Pooja Kapoor ",
  "Aishwarya Jaiswal",
  "Siddhart Srivastava",
  "Priyanka Kapoor",
  "Shivam Iyer",
];

const NEW_STAFF = [
  ["Ajay Verma", "News Editor"],
  ["Riya Singh", "Journalist"],
  ["Sonu Kumar", "Journalist"],
  ["Saisa Khandelwal", "Intern Reporter"],
  ["Anamika Pandey", "Senior Journalist"],
] as const;

describe("departed bylines", () => {
  it("show as Dalimss News Desk, a newsroom byline with no person page", () => {
    for (const name of DEPARTED) {
      assert.equal(canonicalAuthorName(name), "Dalimss News Desk", name);
      assert.equal(isNewsroomByline(name), true, name);
      assert.equal(authorSlug(name), "dalimss-news-desk", name);
    }
  });

  it("still match the stored rows on the Dalimss News Desk page", () => {
    const variants = authorNameVariants("Dalimss News Desk").map((v) =>
      v.toLowerCase()
    );
    for (const name of ["harsh mehra", "sumit arora", "kiara kapoor"]) {
      assert.ok(variants.includes(name), name);
    }
    const expanded = expandAuthorLookupNames(["Harsh Mehra"]).map((v) =>
      v.toLowerCase()
    );
    assert.ok(expanded.includes("harsh mehra"));
    assert.ok(expanded.includes("dalimss news desk"));
  });

  it("keep real staff, Fizaa Madhok and guests under their own names", () => {
    for (const name of [
      "Saurav Yadav",
      "Jhinuk Barman",
      "Fizaa Madhok",
      "Tanishka Upadhyay",
      "Appurva Singh",
      "Aditya Rudraksh Sehgal",
      "Pankaj Yadav",
      "Ansh Sisodia",
      "Dr Sangeeta Bhatia",
      "Sumita Khanna Wahi",
    ]) {
      assert.equal(canonicalAuthorName(name), name, name);
    }
  });

  it("are not offered on the authors index", () => {
    for (const slug of ["harsh-mehra", "sumit-arora", "kiara-kapoor", "anahita-desai"]) {
      assert.equal(INDEX_AUTHOR_SLUGS.has(slug), false, slug);
    }
  });
});

describe("new staff authors", () => {
  it("have a photo, a bio and a title", () => {
    for (const [name, title] of NEW_STAFF) {
      const box = getAuthorBox(name);
      assert.ok(box, name);
      assert.equal(box?.jobTitle, title);
      assert.ok(box?.photoUrl.startsWith("/newsroom-portraits/"), name);
      assert.ok((box?.bio.length ?? 0) > 60, name);
      assert.ok(!(box?.bio ?? "").includes("\u2014"), "no em dash");
      assert.ok(!box?.guest, name);
      assert.equal(INDEX_AUTHOR_SLUGS.has(authorSlug(name)), true, name);
    }
  });
});
