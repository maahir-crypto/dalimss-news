type HNode = {
  type: string;
  tagName?: string;
  value?: string;
  children?: HNode[];
  properties?: Record<string, unknown>;
};

function isBlankText(n: HNode): boolean {
  return n.type === "text" && !(n.value || "").trim();
}

function isAd(n: HNode | undefined): boolean {
  return !!n && n.type === "element" && n.tagName === "ad-slot";
}

/**
 * Rehype plugin: insert one <app-mid-slot> (the mid-article Dalimss News app
 * box) in the middle of the article body, at a paragraph boundary.
 *
 * Run it AFTER rehypeAdSlots. The box never touches an AdSense slot: at least
 * one paragraph or other block must sit between the box and any ad slot on
 * both sides, and the box is never the first or last block of the body. If no
 * safe spot exists (short story), no box is inserted.
 */
export function rehypeAppMidSlot(options: { enabled: boolean }) {
  return function plugin() {
    return function transformer(tree: { children?: HNode[] }) {
      if (!options.enabled || !Array.isArray(tree?.children)) return;
      const children = tree.children;
      const blocks: number[] = [];
      children.forEach((n, i) => {
        if (!isBlankText(n)) blocks.push(i);
      });
      const total = blocks.length;
      if (total < 6) return;

      // Candidate positions: insert after block b (0-based), so the box sits
      // between block b and block b + 1.
      const safe = (b: number): boolean => {
        if (b < 1 || b > total - 3) return false;
        // Neighbours of the inserted box: block b (before) and b + 1 (after).
        if (isAd(children[blocks[b]]) || isAd(children[blocks[b + 1]])) return false;
        // One more block of separation from any ad slot.
        if (b - 1 >= 0 && isAd(children[blocks[b - 1]])) return false;
        if (b + 2 < total && isAd(children[blocks[b + 2]])) return false;
        return true;
      };

      const middle = Math.floor(total / 2) - 1;
      let chosen = -1;
      for (let d = 0; d < total && chosen < 0; d++) {
        for (const b of d === 0 ? [middle] : [middle + d, middle - d]) {
          if (b >= 0 && b < total && safe(b)) {
            chosen = b;
            break;
          }
        }
      }
      if (chosen < 0) return;
      children.splice(blocks[chosen] + 1, 0, {
        type: "element",
        tagName: "app-mid-slot",
        properties: {},
        children: [],
      });
    };
  };
}
