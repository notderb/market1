import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Star, Filter, DollarSign, TrendingUp, Mail, Shield, Cookie } from "lucide-react";

/**
 * PASSIVE(ISH) MONETIZATION ONE-PAGER
 * -------------------------------------------------
 * What this is:
 * - A single-file React site you can deploy to Vercel/Netlify.
 * - Auto-populates with products from a configurable feed (defaults to FakeStore API).
 * - Creates affiliate-ready outbound links to Amazon searches with your tag.
 * - Includes search, category filter, sort, a simple email capture, and legal pages.
 * - Includes placeholders where you can paste ad/analytics scripts (e.g., AdSense).
 *
 * How to use:
 * 1) Replace CONFIG.affiliate.amazonTag with your Amazon Associates tag.
 * 2) (Optional) Change CONFIG.dataFeedUrl to your real deals or affiliate feed (CSV/JSON/API via your own endpoint).
 * 3) Deploy to Vercel/Netlify.
 * 4) Drive traffic (SEO, social, paid). Revenue comes from ad impressions + affiliate clicks.
 */

const CONFIG = {
  siteName: "Niche Deal Finder",
  tagline: "Curated bargains & trending picks — updated automatically",
  dataFeedUrl: "https://fakestoreapi.com/products", // Swap to your own deals API/feed endpoint
  affiliate: {
    amazonTag: "yourtag-20", // <-- replace with your Associates tag
  },
  branding: {
    accent: "from-indigo-500 to-violet-500",
  },
};

function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(CONFIG.dataFeedUrl);
        if (!res.ok) throw new Error(`Feed error: ${res.status}`);
        const data = await res.json();
        if (!abort) setProducts(Array.isArray(data) ? data : (data?.products || []));
      } catch (e) {
        if (!abort) setError(e?.message || "Unknown error");
      } finally {
        if (!abort) setLoading(false);
      }
    })();
    return () => (abort = true);
  }, []);

  return { products, loading, error };
}

function affiliateSearchUrl(title) {
  // Fallback: send users to an Amazon search with your tag attached
  const q = encodeURIComponent(title);
  const tag = CONFIG.affiliate.amazonTag;
  return `https://www.amazon.com/s?k=${q}&tag=${tag}`;
}

function classNames(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function AffiliateDealsOnePager() {
  const { products, loading, error } = useProducts();

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [products]);

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("popular");

  const filtered = useMemo(() => {
    let list = products.map((p) => ({
      id: p.id,
      title: p.title,
      price: Number(p.price || 0),
      image: p.image || p.thumbnail || "",
      rating: p.rating?.rate || Math.round(Math.random() * 20) / 4 + 3, // fake fallback 3.0 - 8.0
      category: p.category || "Other",
      description: p.description || "",
      url: p.url || affiliateSearchUrl(p.title),
    }));

    if (query) {
      const q = query.toLowerCase();
      list = list.filter((x) =>
        x.title.toLowerCase().includes(q) || x.description.toLowerCase().includes(q)
      );
    }
    if (cat !== "All") list = list.filter((x) => x.category === cat);

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "rating-desc") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sort === "popular") list.sort((a, b) => (b.rating || 0) * (b.price || 1) - (a.rating || 0) * (a.price || 1));

    return list;
  }, [products, query, cat, sort]);

  const topPicks = useMemo(() => filtered.slice(0, 4), [filtered]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white text-gray-900">
      {/* HEAD TAGS */}
      <HeadTags />

      {/* HEADER */}
      <header className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500" />
          <div className="flex flex-col">
            <h1 className="text-xl font-bold">{CONFIG.siteName}</h1>
            <p className="text-xs text-gray-500">{CONFIG.tagline}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <TrafficBadge />
            <a
              href="#newsletter"
              className="text-sm px-3 py-2 rounded-xl border border-gray-200 hover:border-gray-300"
            >
              Get deal alerts
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="mx-auto max-w-7xl px-4 pt-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl p-6 bg-white border border-gray-200 shadow-sm"
        >
          <div className="grid md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2">
              <h2 className="text-2xl md:text-3xl font-semibold">
                Turn traffic into <span className="bg-gradient-to-tr from-indigo-500 to-violet-500 bg-clip-text text-transparent">passive revenue</span>
              </h2>
              <p className="text-gray-600 mt-2">
                Monetize instantly with affiliate links and ads. This page refreshes from your product feed — no manual upkeep.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <Badge icon={<DollarSign className="h-3.5 w-3.5" />}>Affiliate-ready</Badge>
                <Badge icon={<TrendingUp className="h-3.5 w-3.5" />}>SEO friendly</Badge>
                <Badge icon={<Shield className="h-3.5 w-3.5" />}>GDPR cookie banner</Badge>
              </div>
            </div>
            <div>
              <div className="rounded-2xl border border-gray-200 p-4 bg-gradient-to-tr from-white to-gray-50">
                <div className="text-sm text-gray-600">Monetization Slots</div>
                <div className="mt-2 h-24 rounded-xl border border-dashed border-gray-300 grid place-items-center text-xs text-gray-400">
                  {/* Paste your ad script (e.g., AdSense) below inside an effect, or place static banner img */}
                  Ad banner placeholder (728×90 / responsive)
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Replace with your AdSense code or affiliate banner. Keep above-the-fold but not intrusive.
                </p>
              </div>
            </div>
          </div>

          {/* CONTROLS */}
          <div className="mt-6 grid md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, brands, topics…"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  className="w-full appearance-none pl-9 pr-8 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={cat}
                  onChange={(e) => setCat(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="relative flex-1">
                <select
                  className="w-full appearance-none px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="price-desc">Price: High → Low</option>
                  <option value="rating-desc">Rating: High → Low</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto max-w-7xl px-4 mt-8">
        <h3 className="text-lg font-semibold mb-3">Today’s Top Picks</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topPicks.map((p) => (
            <ProductCard key={`top-${p.id}`} p={p} featured />
          ))}
        </div>
      </section>

      {/* GRID */}
      <section className="mx-auto max-w-7xl px-4 mt-8">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-lg font-semibold">All Deals</h3>
          <span className="text-sm text-gray-500">{filtered.length} results</span>
        </div>
        {loading ? (
          <div className="p-10 text-center text-gray-500">Loading deals…</div>
        ) : error ? (
          <div className="p-10 text-center text-red-600">{String(error)}</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      {/* NEWSLETTER */}
      <section id="newsletter" className="mx-auto max-w-7xl px-4 mt-12">
        <div className="rounded-3xl p-6 bg-white border border-gray-200 shadow-sm grid md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <h3 className="text-lg font-semibold flex items-center gap-2"><Mail className="h-5 w-5" /> Get a weekly drop of best deals</h3>
            <p className="text-gray-600 text-sm mt-1">Connect to any form provider (ConvertKit, Beehiiv, Mailchimp) by swapping the form action.</p>
          </div>
          <form
            className="flex gap-2"
            action="https://formspree.io/f/your_form_id" // replace with your provider
            method="POST"
            onSubmit={(e) => {
              // Remove this if using a real provider
              e.preventDefault();
              alert("Demo mode — hook this form to your email service.");
            }}
          >
            <input type="email" name="email" required placeholder="you@example.com" className="flex-1 px-3 py-2.5 rounded-xl border border-gray-300" />
            <button className="px-4 py-2.5 rounded-xl bg-gray-900 text-white hover:opacity-90">Subscribe</button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mx-auto max-w-7xl px-4 mt-12 mb-10 text-sm text-gray-600">
        <div className="flex flex-wrap gap-3 items-center">
          <a href="#privacy" onClick={(e) => { e.preventDefault(); document.getElementById("privacy-modal").showModal(); }} className="underline">Privacy</a>
          <a href="#cookies" onClick={(e) => { e.preventDefault(); document.getElementById("cookie-modal").showModal(); }} className="underline">Cookies</a>
          <span className="ml-auto">© {new Date().getFullYear()} {CONFIG.siteName}</span>
        </div>
      </footer>

      {/* LEGAL DIALOGS */}
      <dialog id="privacy-modal" className="rounded-2xl p-0 w-[min(680px,90vw)]">
        <div className="p-5">
          <h4 className="text-lg font-semibold mb-2">Privacy Policy</h4>
          <p className="text-sm text-gray-700">We use cookies/analytics to improve content and measure performance. Outbound links may be affiliate links. As an Amazon Associate we earn from qualifying purchases.</p>
        </div>
        <form method="dialog" className="p-3 border-t border-gray-200 text-right"><button className="px-3 py-1.5 rounded-xl border">Close</button></form>
      </dialog>

      <dialog id="cookie-modal" className="rounded-2xl p-0 w-[min(680px,90vw)]">
        <div className="p-5">
          <h4 className="text-lg font-semibold mb-2 flex items-center gap-2"><Cookie className="h-4 w-4" /> Cookie Notice</h4>
          <p className="text-sm text-gray-700">This site uses cookies for personalization and analytics. You can disable non-essential cookies in your browser settings.</p>
        </div>
        <form method="dialog" className="p-3 border-t border-gray-200 text-right"><button className="px-3 py-1.5 rounded-xl border">Close</button></form>
      </dialog>
    </div>
  );
}

function ProductCard({ p, featured = false }) {
  return (
    <motion.a
      href={p.url}
      target="_blank"
      rel="nofollow sponsored noopener"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      className={classNames(
        "group block rounded-2xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow",
        featured && "ring-1 ring-indigo-100"
      )}
    >
      <div className="aspect-square bg-gray-50 grid place-items-center overflow-hidden">
        {p.image ? (
          <img src={p.image} alt={p.title} className="h-full w-full object-contain group-hover:scale-[1.02] transition-transform" />
        ) : (
          <div className="text-xs text-gray-400">No image</div>
        )}
      </div>
      <div className="p-4">
        <div className="text-sm font-medium line-clamp-2 min-h-[2.5rem]">{p.title}</div>
        <div className="mt-1 flex items-center gap-1 text-amber-500">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={classNames("h-4 w-4", i < Math.round((p.rating || 0) / 2) ? "fill-current" : "opacity-30")} />
          ))}
          <span className="ml-1 text-xs text-gray-500">{(p.rating || 0).toFixed(1)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="text-lg font-semibold">${p.price.toFixed(2)}</div>
          <span className="text-xs px-2 py-1 rounded-lg bg-gradient-to-r from-emerald-100 to-emerald-50 text-emerald-700 border border-emerald-200">Deal</span>
        </div>
      </div>
    </motion.a>
  );
}

function Badge({ children, icon }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-gray-200 bg-white">
      {icon}
      {children}
    </span>
  );
}

function TrafficBadge() {
  return (
    <div className="hidden sm:flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-gray-200">
      <TrendingUp className="h-3.5 w-3.5" />
      Passive monetization
    </div>
  );
}

function HeadTags() {
  return (
    <>
      {/* META / SEO */}
      <title>{CONFIG.siteName} – {CONFIG.tagline}</title>
      <meta name="description" content="Affiliate-ready deal aggregator that auto-updates from your feed. Deploy in minutes, monetize with ads and links." />
      <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%235a67d8'/><stop offset='1' stop-color='%237b5cff'/></linearGradient></defs><rect width='100' height='100' rx='22' fill='url(%23g)'/></svg>" />

      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: CONFIG.siteName,
        url: "https://example.com",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://example.com/?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      }) }} />

      {/* PLACEHOLDER: analytics / ad tags */}
      {/* e.g., Google tag (gtag.js) or AdSense; add your scripts here */}
    </>
  );
}
