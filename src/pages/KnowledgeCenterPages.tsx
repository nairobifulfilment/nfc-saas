import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, ChevronRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { getKnowledgeArticleBySlug, KNOWLEDGE_ARTICLES, KnowledgeArticle } from '../data/knowledgeArticles';
import { NotFoundPage } from './LegalAndNotFoundPages';

const CATEGORIES = [
  'All Guides',
  'Market Entry',
  '3PL Switching',
  'Warehousing & WMS',
  'COD & Finance',
  'Storefront Tech',
  'Courier & Last-Mile',
] as const;

export const KnowledgeIndexPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All Guides');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const visibleArticles =
    selectedCategory === 'All Guides'
      ? KNOWLEDGE_ARTICLES
      : KNOWLEDGE_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="bg-white">
      <SeoHead routeKey="resources" />

      <section className="bg-[#181818] text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
            <Link to="/" className="hover:text-[#FCC002] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#FCC002] font-medium">Resources &amp; Logistics Knowledge Centre</span>
          </nav>

          <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">
            NFC Knowledge Centre · 15 Comprehensive Kenya 3PL &amp; Courier Guides
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance max-w-4xl">
            Operational Expertise for E-Commerce Fulfilment, COD &amp; 3PL Migration in Kenya.
          </h1>
          <p className="text-base text-neutral-300 leading-relaxed max-w-3xl">
            Detailed playbooks written by Nairobi Fulfilment Center specialists covering Kenyan warehousing, stock
            reconciliation, Cash on Delivery controls, switching 3PL providers, Shopify/WooCommerce integration, and
            nationwide fleet logistics.
          </p>
        </div>
      </section>

      <section className="py-12 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#101010] text-white border-[#101010]'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#101010]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleArticles.map((art) => (
              <article
                key={art.slug}
                className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between space-y-4 hover:border-[#D58002] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
                    <span className="text-[#A85F00] font-semibold">{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readMinutes} min read</span>
                    <span aria-hidden="true">·</span>
                    <span>Updated {art.updatedAt}</span>
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#101010] leading-snug">
                    <Link to={`/resources/${art.slug}`} className="hover:text-[#A85F00] transition-colors">
                      {art.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-neutral-600 leading-relaxed">{art.summary}</p>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/resources/${art.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101010] hover:text-[#A85F00]"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#D58002]" />
                    <span>Read Full Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CORE COMPLIANCE SUMMARY */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Inbound Freight & Customs Checklist',
              desc: 'Prepare commercial invoices, packing lists, HS codes, and KEBS/product certificates before booking a Nairobi ASN receiving slot.',
            },
            {
              title: 'Barcode & Packaging Standards',
              desc: 'Label master cartons with ASN numbers and individual sellable units with scannable EAN/UPC or NFC SKU barcodes.',
            },
            {
              title: 'COD Call Confirmation Standards',
              desc: 'Supply valid +254 buyer phone numbers and zone/county fields so our Nairobi call centre confirms orders swiftly.',
            },
            {
              title: 'KYC / KYB Beneficiary Verification',
              desc: 'Submit corporate registration, director ID, and verified bank or M-Pesa settlement instructions prior to payout activation.',
            },
          ].map((card) => (
            <div key={card.title} className="p-5 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <h3 className="font-display font-bold text-sm text-[#101010]">{card.title}</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const KnowledgeArticlePage: React.FC<{ slugOverride?: string }> = ({ slugOverride }) => {
  const { slug: routeSlug } = useParams();
  const slug = slugOverride || routeSlug || '';
  const article: KnowledgeArticle | undefined = getKnowledgeArticleBySlug(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!article) {
    return <NotFoundPage />;
  }

  const related = KNOWLEDGE_ARTICLES.filter(
    (a) => a.slug !== article.slug && (a.category === article.category || a.slug.includes('switch') || a.slug.includes('cod'))
  ).slice(0, 3);

  return (
    <div className="bg-white">
      <SeoHead routeKey={`resource:${article.slug}`} customFaqs={article.faqs} />

      <section className="bg-[#181818] text-white py-14 border-b border-neutral-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
            <Link to="/" className="hover:text-[#FCC002] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/resources" className="hover:text-[#FCC002] transition-colors">
              Knowledge Centre
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#FCC002] font-medium truncate max-w-[260px]">{article.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-300">
            <span className="text-[#FCC002] font-semibold uppercase">{article.heroEyebrow}</span>
            <span aria-hidden="true">·</span>
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>Updated {article.updatedAt}</span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
            {article.title}
          </h1>
          <p className="text-base text-neutral-300 leading-relaxed">{article.summary}</p>
        </div>
      </section>

      <section className="py-14 border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <article className="lg:col-span-8 space-y-8">
            {article.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="font-display font-bold text-2xl text-[#101010]">{sec.heading}</h2>
                {sec.paragraphs.map((p) => (
                  <p key={p} className="text-base text-neutral-700 leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="space-y-2 pt-1">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-neutral-800">
                        <Check className="w-4 h-4 text-[#D58002] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="bg-[#F5F5F5] border border-neutral-200 rounded-xl p-6 space-y-3">
              <h2 className="font-display font-bold text-lg text-[#101010]">NFC Operational Checklist</h2>
              <ul className="space-y-2">
                {article.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-800">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {article.faqs.length > 0 && (
              <div className="space-y-4 pt-2">
                <h2 className="font-display font-bold text-2xl text-[#101010]">Frequently Asked Questions</h2>
                <div className="divide-y divide-neutral-200 border-y border-neutral-200">
                  {article.faqs.map((faq) => (
                    <div key={faq.q} className="py-4 space-y-1.5">
                      <h3 className="font-display font-semibold text-base text-[#101010]">{faq.q}</h3>
                      <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#101010] text-white rounded-xl p-6 space-y-4">
              <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">Take Action With NFC</p>
              <h3 className="font-display font-bold text-xl">Ready to Operate From Nairobi?</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Choose the onboarding track that matches your business stage in Kenya.
              </p>
              <div className="space-y-2.5 pt-1">
                <Link
                  to={article.relatedServicePath}
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
                >
                  <span>{article.relatedServiceLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/switch-to-nfc/"
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold border border-neutral-700 text-white rounded-md hover:border-[#FCC002] transition-colors"
                >
                  <span>Already in Kenya? Switch to NFC</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/international-ecommerce-fulfilment/"
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold border border-neutral-700 text-white rounded-md hover:border-[#FCC002] transition-colors"
                >
                  <span>International Merchant Entry</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/book-courier"
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold border border-neutral-700 text-[#FCC002] rounded-md hover:border-[#FCC002] transition-colors"
                >
                  <span>Book On-Demand Courier</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-[#F5F5F5] border border-neutral-200 rounded-xl p-6 space-y-3">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">Related Guides</p>
              <ul className="space-y-3">
                {related.map((rel) => (
                  <li key={rel.slug}>
                    <Link
                      to={`/resources/${rel.slug}`}
                      className="text-sm font-semibold text-[#101010] hover:text-[#A85F00] transition-colors block"
                    >
                      {rel.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/resources" className="inline-flex items-center gap-1 text-xs font-semibold text-[#A85F00] pt-1">
                <span>Browse All 15 Guides</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
