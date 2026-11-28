/**
 * Blog seed (Blog_List.jpg / Single Blog.png).
 *
 * [Placeholder] ALL post titles, excerpts, bodies and comments below are placeholder
 * copy (the PNGs use lorem ipsum). Replace them with real articles before launch;
 * the list is repeated in designs/DESIGN.md → Blog.
 *
 * Categories and tags are the ones in the PNG sidebars ("Launch" fixed to "Lunch").
 * Covers are the crops from Blog_List.jpg / Home.png (designs/assets/blog).
 */
import { randomUUID } from "node:crypto";
import type { PrismaClient } from "../lib/generated/prisma/client";
import { readingMinutes, sanitizePostHtml } from "../lib/blog/html";
import { storageKeys } from "../lib/storage/core";

type Upload = (group: "blog", assetSlug: string, key: string, alt: string) => Promise<{ id: string; url: string; width: number; height: number }>;

export const postCategories = [
  ["Fresh Fruit", "fresh-fruit"],
  ["Vegetables", "vegetables"],
  ["Cooking", "cooking"],
  ["Snacks", "snacks"],
  ["Beverages", "beverages"],
  ["Beauty & Health", "beauty-health"],
  ["Bread & Bakery", "bread-bakery"],
] as const;

export const postTags = [
  ["Healthy", "healthy"],
  ["Low fat", "low-fat"],
  ["Vegetarian", "vegetarian"],
  ["Bread", "bread"],
  ["Kid foods", "kid-foods"],
  ["Vitamins", "vitamins"],
  ["Snacks", "snacks"],
  ["Tiffin", "tiffin"],
  ["Meat", "meat"],
  ["Lunch", "lunch"],
  ["Dinner", "dinner"],
] as const;

type CategorySlug = (typeof postCategories)[number][1];
type TagSlug = (typeof postTags)[number][1];

type SeedPost = {
  slug: string;
  title: string;
  excerpt: string;
  cover: string; // designs/assets/blog/<cover>.png
  category: CategorySlug;
  tags: TagSlug[];
  daysAgo: number;
  status?: "DRAFT" | "SCHEDULED";
  /** Rich body (the Single Blog.png post); others get a generated body. */
  rich?: true;
  comments?: number; // approved placeholder comments
};

// [Placeholder] copy.
const posts: SeedPost[] = [
  {
    slug: "maecenas-tempor-urna-sed-quam-mollis",
    title: "Maecenas tempor urna sed quam mollis, a placerat dui fringill Suspendisse.",
    excerpt: "Maecenas lacinia felis nec placerat sollicitudin. Quisque placerat dolor at scelerisque imperdiet.",
    cover: "post-cover",
    category: "fresh-fruit",
    tags: ["healthy", "low-fat", "vitamins"],
    daysAgo: 1,
    rich: true,
  },
  { slug: "citrus-season-guide", title: "Curabitur porttitor orci eget neque accumsan venenatis. Nunc fermentum.", excerpt: "A citrus season guide: how to pick, store and use oranges, grapefruit and lemons.", cover: "post-1", category: "fresh-fruit", tags: ["healthy", "vitamins"], daysAgo: 3, comments: 4 },
  { slug: "lemon-water-morning-habit", title: "Donec mattis arcu faucibus suscipit viverra.", excerpt: "Why a glass of lemon water is an easy morning habit, and three ways to vary it.", cover: "post-2", category: "beverages", tags: ["healthy", "low-fat"], daysAgo: 6, comments: 2 },
  { slug: "rainbow-vegetable-bowl", title: "Quisque posuere tempus rutrum. Integer velit ex.", excerpt: "Build a rainbow vegetable bowl from whatever is in season this week.", cover: "post-3", category: "vegetables", tags: ["vegetarian", "lunch"], daysAgo: 9, comments: 3 },
  { slug: "bell-peppers-three-ways", title: "Bell peppers three ways: roasted, stuffed and raw", excerpt: "Red, yellow or green: what changes between them and how to cook each.", cover: "post-4", category: "cooking", tags: ["vegetarian", "dinner"], daysAgo: 12, comments: 5 },
  { slug: "one-orange-a-day", title: "One orange a day: vitamin C without the supplements", excerpt: "How much vitamin C an orange really gives you, and what else is in it.", cover: "post-5", category: "beauty-health", tags: ["vitamins", "healthy"], daysAgo: 15, comments: 1 },
  { slug: "orange-orchard-harvest", title: "From the orchard: how our oranges are harvested", excerpt: "A morning with the growers who pick the oranges in your basket.", cover: "post-6", category: "fresh-fruit", tags: ["healthy"], daysAgo: 19, comments: 2 },
  { slug: "strawberry-snack-ideas", title: "Five strawberry snack ideas for the school tiffin", excerpt: "Quick strawberry snacks kids actually finish.", cover: "post-7", category: "snacks", tags: ["kid-foods", "tiffin", "snacks"], daysAgo: 24, comments: 6 },
  { slug: "green-citrus-limes", title: "Limes, kagzi lebu and green citrus explained", excerpt: "The green citrus on our shelves and the dishes each one is best in.", cover: "post-8", category: "cooking", tags: ["healthy", "dinner"], daysAgo: 30, comments: 0 },
  { slug: "fresh-orange-juice-at-home", title: "Fresh orange juice at home, without a juicer", excerpt: "All you need is a fork, a sieve and good oranges.", cover: "post-9", category: "beverages", tags: ["kid-foods", "vitamins"], daysAgo: 36, comments: 2 },
  { slug: "weekly-vegetable-basket", title: "What is in this week's vegetable basket", excerpt: "Radish, cabbage, carrots and more: what is fresh this week and how to use it.", cover: "blog-1", category: "vegetables", tags: ["vegetarian", "healthy"], daysAgo: 42, comments: 3 },
  { slug: "baking-with-whole-grains", title: "Baking with whole grains: a beginner's loaf", excerpt: "A simple whole-grain bread that works in any home oven.", cover: "blog-2", category: "bread-bakery", tags: ["bread", "lunch"], daysAgo: 50, comments: 1 },
  { slug: "low-fat-dinner-plan", title: "A week of low-fat dinners for busy families", excerpt: "Seven low-fat dinners, one shopping list.", cover: "blog-3", category: "cooking", tags: ["low-fat", "dinner", "meat"], daysAgo: 58, comments: 2 },
  // Not public: a draft (404 on the storefront) and one scheduled 3 days ahead.
  { slug: "draft-mango-season-preview", title: "Mango season preview (draft)", excerpt: "Which mango varieties arrive first this summer.", cover: "inline-2", category: "fresh-fruit", tags: ["healthy"], daysAgo: 0, status: "DRAFT" },
  { slug: "scheduled-summer-salads", title: "Summer salads that travel well", excerpt: "Salads that still taste fresh after a morning in the tiffin box.", cover: "post-3", category: "vegetables", tags: ["vegetarian", "tiffin"], daysAgo: -3, status: "SCHEDULED" },
];

// [Placeholder] Single Blog.png body text.
const P = {
  lead: "Maecenas lacinia felis nec placerat sollicitudin. Quisque placerat dolor at scelerisque imperdiet. Phasellus tristique felis dolor.",
  p1: "Maecenas elementum in risus sed condimentum. Duis convallis ante ac tempus maximus. Fusce malesuada sed velit ut dictum. Morbi faucibus vitae orci at euismod. Integer auctor augue in erat vehicula, quis fermentum ex finibus.",
  p2: "Mauris pretium elit a dui pulvinar, in ornare sapien euismod. Nullam interdum nisl ante, id feugiat quam euismod commodo. Sed ultrices lectus ut iaculis rhoncus. Aenean non dignissim justo, at fermentum turpis. Sed molestie, ligula ut molestie ultrices, tellus ligula viverra neque, malesuada consectetur diam sapien volutpat risus. Quisque eget tortor lobortis, facilisis metus eu, elementum est. Nunc sit amet erat quis ex convallis suscipit. ur ridiculus mus.",
  p3: "Sed dictum non nulla eu imperdiet. Duis elit libero, vulputate quis vehicula ut, vestibulum ut mauris. Nullam non felis varius dui rutrum rutrum in a nisi. Suspendisse elementum rutrum lorem sed luctus. Proin iaculis euismod metus non sollicitudin. Duis vel luctus lacus. Nullam faucibus iaculis convallis. In ullamcorper nibh ipsum, eget lacinia eros pulvinar a. Integer accumsan arcu nec faucibus ultricies.",
};

function img(m: { url: string; width: number; height: number }, alt: string) {
  return `<img src="${m.url}" alt="${alt}" width="${m.width}" height="${m.height}">`;
}

/** The Single Blog.png post, plus the rich blocks the PNG doesn't show (to exercise .post-prose). */
function richBody(a: { url: string; width: number; height: number }, b: { url: string; width: number; height: number }) {
  return `
<p>${P.lead}</p>
<p>${P.p1}</p>
<p>${P.p2}</p>
<div class="post-gallery">${img(a, "A bowl of whole oranges with leaves")}${img(b, "A mango cut into cubes on a board")}</div>
<p>${P.p3}</p>
<h2>How to choose good citrus</h2>
<p>Heavy for its size, firm skin, no soft spots. The colour of the peel says less than you think.</p>
<ul><li>Pick fruit that feels heavy for its size</li><li>Avoid soft or wrinkled spots</li><li>Store at room temperature for up to a week</li></ul>
<blockquote><p>Fresh fruit is the simplest fast food there is.</p></blockquote>
<h3>Vitamin C per 100 g</h3>
<table><thead><tr><th scope="col">Fruit</th><th scope="col">Vitamin C</th><th scope="col">Season</th></tr></thead>
<tbody><tr><td>Orange</td><td>53 mg</td><td>Nov – Feb</td></tr><tr><td>Lemon</td><td>53 mg</td><td>All year</td></tr><tr><td>Mango</td><td>36 mg</td><td>May – Jul</td></tr><tr><td>Strawberry</td><td>59 mg</td><td>Dec – Mar</td></tr></tbody></table>
<h3>Quick orange dressing</h3>
<pre><code>juice of 1 orange + 1 tbsp olive oil + 1 tsp honey + pinch of salt
whisk, pour over greens, serve immediately</code></pre>
<p>Read more on our <a href="/shop?category=fresh-fruit">fresh fruit</a> shelf.</p>`;
}

function plainBody(post: SeedPost) {
  return `<p>${post.excerpt}</p><p>${P.p1}</p><h2>What to look for</h2><p>${P.p2}</p><ul><li>Buy what is in season</li><li>Store it properly</li><li>Use it within the week</li></ul><p>${P.p3}</p>`;
}

// [Placeholder] comments: names / dates / text from Single Blog.png.
const PNG_COMMENTS = [
  { name: "Annette Black", daysAgo: 1, body: "In a nisi commodo, porttitor ligula consequat, tincidunt dui. Nulla volutpat, metus eu aliquam malesuada, elit libero venenatis urna, consequat maximus arcu diam non diam." },
  { name: "Devon Lane", daysAgo: 1, body: "Quisque eget tortor lobortis, facilisis metus eu, elementum est. Nunc sit amet erat quis ex convallis suscipit. Nam hendrerit, velit ut aliquam euismod, nibh tortor rutrum nisi, ac sodales nunc eros porta nisi. Sed scelerisque, est eget aliquam venenatis, est sem tempor eros." },
  { name: "Jacob Jones", daysAgo: 1, body: "Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae." },
  { name: "Jane Cooper", daysAgo: 1, body: "Pellentesque feugiat, nibh vel vehicula pretium, nibh nibh bibendum elit, a volutpat arcu dui nec orci. Aenean dui odio, ullamcorper quis turpis ac, volutpat imperdiet ex." },
  { name: "Darrell Steward", daysAgo: 1, body: "Nulla molestie interdum ultricies." },
  { name: "Kristin Watson", daysAgo: 1, body: "Great tips, thank you. The dressing is now a weekly thing at our house." },
  { name: "Ralph Edwards", daysAgo: 1, body: "Does the same storage advice apply to lemons?" },
];
const OTHER_COMMENTS = [
  "Really helpful, thanks for sharing.",
  "Tried this last weekend and the kids loved it.",
  "Could you write one about storing vegetables too?",
  "Simple and to the point. Bookmarked.",
  "Where do you source these from?",
  "This made my weekly shopping easier.",
];
const NAMES = ["Albert Flores", "Bessie Cooper", "Cody Fisher", "Esther Howard", "Guy Hawkins", "Leslie Alexander", "Marvin McKinney", "Theresa Webb"];

const emailFor = (name: string) => `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`;
const minutesAfter = (d: Date, m: number) => new Date(d.getTime() + m * 60_000);

export async function seedBlog(prisma: PrismaClient, upload: Upload, authorId: string) {
  const categoryIds: Record<string, string> = {};
  for (const [i, [name, slug]] of postCategories.entries()) {
    categoryIds[slug] = (await prisma.postCategory.create({ data: { name, slug, sortOrder: i }, select: { id: true } })).id;
  }
  const tagIds: Record<string, string> = {};
  for (const [name, slug] of postTags) {
    tagIds[slug] = (await prisma.postTag.create({ data: { name, slug }, select: { id: true } })).id;
  }

  let commentTotal = 0;
  for (const p of posts) {
    const publishedAt = p.status === "DRAFT" ? null : new Date(Date.now() - p.daysAgo * 86_400_000);
    const post = await prisma.post.create({
      data: {
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        status: p.status ?? "PUBLISHED",
        publishedAt,
        authorId,
        categoryId: categoryIds[p.category]!,
        tags: { connect: p.tags.map((t) => ({ id: tagIds[t]! })) },
        createdAt: publishedAt ?? new Date(),
      },
      select: { id: true },
    });
    const cover = await upload("blog", p.cover, storageKeys.post(post.id, randomUUID(), "png"), p.title);
    const inline = p.rich
      ? await Promise.all([
          upload("blog", "inline-1", storageKeys.post(post.id, randomUUID(), "png"), "A bowl of whole oranges with leaves"),
          upload("blog", "inline-2", storageKeys.post(post.id, randomUUID(), "png"), "A mango cut into cubes on a board"),
        ])
      : [];
    const content = sanitizePostHtml(p.rich ? richBody(inline[0]!, inline[1]!) : plainBody(p));
    await prisma.post.update({
      where: { id: post.id },
      data: {
        coverImageId: cover.id,
        content,
        readingMinutes: readingMinutes(content),
        contentMedia: { connect: inline.map((m) => ({ id: m.id })) },
      },
    });

    if (!publishedAt || p.status) continue;
    let approved = 0;
    if (p.rich) {
      // The PNG's 5 comments come first (newest first), then 2 more so "Load More" has a second page.
      for (const [i, c] of PNG_COMMENTS.entries()) {
        const parent = await prisma.postComment.create({
          data: { postId: post.id, name: c.name, email: emailFor(c.name), body: c.body, status: "APPROVED", createdAt: minutesAfter(publishedAt, 600 - i * 60) },
          select: { id: true },
        });
        approved++;
        if (i === 1) {
          await prisma.postComment.create({
            data: { postId: post.id, parentId: parent.id, name: "Cameron Williamson", email: "editor@ecofy.test", body: "Thanks Devon, glad it helped!", status: "APPROVED", createdAt: minutesAfter(publishedAt, 620) },
          });
          approved++;
        }
      }
      await prisma.postComment.createMany({
        data: [
          { postId: post.id, name: "Pending Visitor", email: "pending@example.com", body: "[Placeholder] This comment is waiting for moderation.", status: "PENDING" },
          { postId: post.id, name: "Cheap Pills", email: "spam@example.com", body: "Buy cheap pills at example dot com", status: "SPAM" },
        ],
      });
    } else {
      for (let i = 0; i < (p.comments ?? 0); i++) {
        const name = NAMES[(i + p.daysAgo) % NAMES.length]!;
        await prisma.postComment.create({
          data: { postId: post.id, name, email: emailFor(name), body: OTHER_COMMENTS[(i + p.daysAgo) % OTHER_COMMENTS.length]!, status: "APPROVED", createdAt: minutesAfter(publishedAt, 30 + i * 90) },
        });
        approved++;
      }
    }
    await prisma.post.update({ where: { id: post.id }, data: { commentCount: approved } });
    commentTotal += approved;
  }
  return { posts: posts.length, published: posts.filter((p) => !p.status).length, comments: commentTotal };
}
