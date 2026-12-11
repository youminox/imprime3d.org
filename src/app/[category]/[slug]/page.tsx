import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdBanner from "@/components/AdBanner";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { getContextualAmazonProducts } from "@/lib/amazon";
import {
  getAllPosts,
  getPostBySlug,
  getCategoryBySlug,
  getPostsByCategory,
  getRelatedPosts,
  getContextualRelatedPosts,
  getFeaturedBuyingGuides,
  getTroubleshootingGuides,
  getTopSeoPosts,
  getPostUrl,
  getImageUrl,
  generateExcerpt,
  SITE_NAME,
  SITE_URL,
} from "@/lib/data";

type Params = Promise<{ category: string; slug: string }>;

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    category: post.category,
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: `Artículo no encontrado | ${SITE_NAME}` };
  }

  const description = post.excerpt || generateExcerpt(post.content, 158);
  const seoTitle = post.seoTitle || post.title;
  const absoluteImageUrl = `${SITE_URL}${getImageUrl(post.featuredImageUrl)}`;
  const canonicalUrl = `${SITE_URL}/${post.category}/${post.slug}/`;

  return {
    title: seoTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${seoTitle} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: "article",
      locale: "es_ES",
      siteName: SITE_NAME,
      authors: ["Charlie Lingán"],
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description,
      images: [absoluteImageUrl],
    },
  };
}

interface TocItem {
  id: string;
  text: string;
}

function addHeadingIdsAndExtractToc(html: string): {
  enhancedHtml: string;
  toc: TocItem[];
} {
  const toc: TocItem[] = [];
  let index = 0;

  const enhancedHtml = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (fullMatch, attrs, inner) => {
      const plainText = inner
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (!plainText) return fullMatch;
      index += 1;
      const id = `seccion-${index}`;
      toc.push({ id, text: plainText });
      if (/id=/i.test(attrs)) {
        return fullMatch;
      }
      return `<h2 id="${id}"${attrs}>${inner}</h2>`;
    }
  );

  return { enhancedHtml, toc };
}

function splitContentAtThirdH2(htmlContent: string): [string, string | null] {
  const h2Matches = [...htmlContent.matchAll(/<h2[^>]*>/gi)];
  if (h2Matches.length < 3) {
    return [htmlContent, null];
  }
  const splitIndex = h2Matches[2].index;
  if (splitIndex === undefined || splitIndex <= 0) {
    return [htmlContent, null];
  }
  return [htmlContent.slice(0, splitIndex), htmlContent.slice(splitIndex)];
}

function extractFaqPairs(
  htmlContent: string
): { question: string; answer: string }[] {
  const faqs: { question: string; answer: string }[] = [];
  const regex =
    /<h[23][^>]*>\s*(?:<[^>]+>)*\s*(¿[^<]+\?)\s*(?:<\/[^>]+>)*\s*<\/h[23]>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(htmlContent)) !== null && faqs.length < 6) {
    const question = match[1]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const answer = match[2]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (question.length > 10 && answer.length > 20) {
      faqs.push({ question, answer });
    }
  }
  return faqs;
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { category: categorySlug, slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    const validCat = getCategoryBySlug(categorySlug);
    if (validCat) {
      permanentRedirect(`/${categorySlug}/`);
    }
    notFound();
  }

  if (categorySlug !== post.category) {
    permanentRedirect(`/${post.category}/${post.slug}/`);
  }

  const category = getCategoryBySlug(post.category);
  const guiasCount = getPostsByCategory("guias").length;
  const relatedPosts = getRelatedPosts(post, 4);
  const contextualPosts = getContextualRelatedPosts(post, 3);
  const buyingGuides = getFeaturedBuyingGuides(5).filter(
    (p) => p.id !== post.id
  );
  const troubleshootingGuides = getTroubleshootingGuides(5).filter(
    (p) => p.id !== post.id
  );
  const topSeoPosts = getTopSeoPosts(10).filter((p) => p.id !== post.id);

  const isBuyingOrReviewArticle =
    post.category === "guias" ||
    post.category === "resenas" ||
    post.category === "principios-basicos";
  const isWarpingPowerPage =
    post.slug === "como-evitar-errores-de-warping-en-impresion-3d";

  const { enhancedHtml, toc } = addHeadingIdsAndExtractToc(post.content);
  const [firstHalfContent, secondHalfContent] =
    splitContentAtThirdH2(enhancedHtml);
  const faqPairs = extractFaqPairs(post.content);
  const amazonContext = getContextualAmazonProducts(
    post.slug,
    post.category,
    post.title
  );

  const breadcrumbItems = [
    { label: "Inicio", href: "/" },
    { label: category?.name || post.categoryName, href: `/${post.category}/` },
    { label: post.title },
  ];

  const absoluteImageUrl = `${SITE_URL}${getImageUrl(post.featuredImageUrl)}`;
  const canonicalUrl = `${SITE_URL}/${post.category}/${post.slug}/`;
  const publishedDate = (post.date || "2024-06-01").split(" ")[0];
  const modifiedDate = (post.modified || post.date || publishedDate).split(" ")[0];
  const formattedModifiedDate = new Date(`${modifiedDate}T12:00:00Z`).toLocaleDateString(
    "es-ES",
    { day: "numeric", month: "short", year: "numeric" }
  );

  const isPrinterReview = post.category === "resenas";
  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": isPrinterReview ? "TechArticle" : "BlogPosting",
    headline: post.title,
    description: post.excerpt || generateExcerpt(post.content, 160),
    image: absoluteImageUrl,
    datePublished: publishedDate,
    dateModified: modifiedDate,
    inLanguage: "es",
    ...(isPrinterReview
      ? {
          about: {
            "@type": "Thing",
            name: post.title.split(":")[0].trim(),
          },
        }
      : {}),
    author: {
      "@type": "Person",
      name: "Charlie Lingán",
      url: `${SITE_URL}/hola-hablamos/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/imprime3d-og-portada.webp`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };

  const faqSchema =
    faqPairs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqPairs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostingSchema),
        }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema),
          }}
        />
      )}

      {/* Dinamica.pe Article Page Layout adapted for Imprime3D.org */}
      <main className="min-h-screen bg-white pt-10 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:gap-12">
            {/* Main Article Column */}
            <article className="min-w-0 flex-1 lg:max-w-3xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <Link
                  href={`/${post.category}/`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-primary"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                    />
                  </svg>
                  Volver a {category?.name || post.categoryName}
                </Link>
              </div>

              <Breadcrumbs items={breadcrumbItems} />

              {/* Category Pill & Verification Meta */}
              <div className="mt-4 mb-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/${post.category}/`}
                  className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-white transition"
                >
                  {category?.name || post.categoryName}
                </Link>
                <span className="text-sm font-medium text-slate-500">
                  ⏱️ {post.readTime} de lectura
                </span>
                <span className="text-sm text-slate-300">·</span>
                <time
                  dateTime={modifiedDate}
                  className="text-xs sm:text-sm font-medium text-slate-500"
                >
                  Actualizado: {formattedModifiedDate}
                </time>
                <span className="text-sm text-slate-300">·</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  ✓ Guía Técnica Verificada
                </span>
              </div>

              {/* H1 Title */}
              <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
                {post.title}
              </h1>

              {/* Featured Image — Optimized via next/image with priority for LCP */}
              {post.featuredImageUrl && (
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-100 shadow-md">
                  <Image
                    src={getImageUrl(post.featuredImageUrl)}
                    alt={post.title}
                    width={1200}
                    height={675}
                    priority
                    sizes="(max-width: 1024px) 100vw, 768px"
                    className="w-full max-h-[430px] object-cover"
                  />
                </div>
              )}

              {/* Automatic Table of Contents (TOC) & AI Overview Summary */}
              {toc.length >= 2 && (
                <nav
                  aria-label="Tabla de contenidos"
                  className="my-8 rounded-2xl border border-slate-200 bg-light-bg/80 p-6"
                >
                  <p className="text-sm font-extrabold uppercase tracking-wider text-primary-dark mb-3 flex items-center gap-2">
                    <span>🧊</span> Puntos clave y contenido de esta guía
                  </p>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {toc.map((item, idx) => (
                      <li key={item.id} className="truncate">
                        <a
                          href={`#${item.id}`}
                          className="text-slate-700 hover:text-primary font-medium transition-colors"
                        >
                          <span className="font-bold text-primary mr-1.5">
                            {idx + 1}.
                          </span>
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Content Part 1 */}
              <div
                className="article-content mt-8 max-w-none"
                dangerouslySetInnerHTML={{ __html: firstHalfContent }}
              />

              {/* Mid-Article Contextual Amazon Affiliate Product Card */}
              <AmazonAffiliateBox
                variant="inline"
                sectionTitle={amazonContext.sectionTitle}
                sectionSubtitle={amazonContext.sectionSubtitle}
                products={amazonContext.products}
              />

              {/* Contextual Internal Links Box + In-Article AdSense */}
              {secondHalfContent && (
                <>
                  {contextualPosts.length > 0 && (
                    <aside className="my-10 rounded-2xl border-l-4 border-primary bg-sky-50/70 p-6 shadow-xs">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-primary-dark mb-3">
                        🔧 También te puede interesar en{" "}
                        {category?.name || post.categoryName}
                      </p>
                      <ul className="space-y-2.5">
                        {contextualPosts.map((cp) => (
                          <li key={cp.id}>
                            <Link
                              href={getPostUrl(cp)}
                              className="text-sm sm:text-base font-bold text-slate-900 hover:text-primary transition-colors flex items-start gap-2"
                            >
                              <span className="text-primary font-extrabold">
                                →
                              </span>
                              <span>{cp.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </aside>
                  )}

                  <AdBanner className="my-8" />

                  <div
                    className="article-content max-w-none"
                    dangerouslySetInnerHTML={{ __html: secondHalfContent }}
                  />
                </>
              )}

              {/* Power Page Hub on the #1 Organic Ranking Warping Page */}
              {isWarpingPowerPage && (
                <section className="my-12 rounded-2xl border-2 border-sky-400/70 bg-gradient-to-br from-sky-50/80 via-white to-light-bg p-6 sm:p-8 shadow-sm">
                  <span className="inline-block rounded-full bg-sky-200/80 px-3 py-1 text-xs font-extrabold text-primary-dark">
                    ★ Especial Diagnóstico y Calibración 3D
                  </span>
                  <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
                    Continúa optimizando la adherencia y calidad de tus
                    impresiones 3D
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Selección de nuestros manuales técnicos más consultados para
                    eliminar atascos, nivelar la cama y configurar tu Slicer:
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {topSeoPosts.slice(0, 8).map((tp) => (
                      <Link
                        key={tp.id}
                        href={getPostUrl(tp)}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-bold text-slate-900 hover:border-primary hover:text-primary transition shadow-2xs"
                      >
                        <span className="block text-[10px] font-extrabold uppercase text-primary">
                          {tp.categoryName}
                        </span>
                        {tp.title}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Internal 3D Printer Comparison Hub (Replaces former Amazon clusters) */}
              {isBuyingOrReviewArticle && (
                <section className="my-12 rounded-2xl border border-slate-200 bg-light-bg p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                        🏆 Comparativas y Reseñas Técnicas
                      </span>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        Guías Recomendadas de Impresoras 3D FDM y Resina
                      </h2>
                    </div>
                    <Link
                      href="/guias/"
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Ver las {guiasCount} guías →
                    </Link>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {buyingGuides.slice(0, 4).map((guide) => (
                      <Link
                        key={guide.id}
                        href={getPostUrl(guide)}
                        className="group flex gap-3.5 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-primary hover:shadow-md"
                      >
                        <Image
                          src={getImageUrl(guide.featuredImageUrl)}
                          alt={guide.title}
                          width={160}
                          height={128}
                          className="h-16 w-20 shrink-0 rounded-lg object-cover bg-slate-100"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                            {guide.title}
                          </h3>
                          <span className="mt-1 inline-block text-[11px] font-bold text-primary">
                            Ver comparativa →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* End-of-Article 3-Product Amazon Showcase */}
              <AmazonAffiliateBox
                variant="showcase"
                sectionTitle={amazonContext.sectionTitle}
                sectionSubtitle={amazonContext.sectionSubtitle}
                products={amazonContext.products}
              />

              {/* End-of-Article AdSense Banner */}
              <AdBanner className="my-10" />

              {/* CTA Banner inside article — Dinamica.pe style adapted for Imprime3D */}
              <div className="mt-12 rounded-2xl bg-gradient-to-br from-slate-950 via-[#0b192c] to-slate-900 p-8 sm:p-10 text-center text-white shadow-lg border border-sky-500/30">
                <span className="inline-block rounded-full bg-sky-400/20 px-3 py-1 text-xs font-bold text-sky-300">
                  🧊 Comunidad Imprime3D.org
                </span>
                <h3 className="mt-3 text-2xl font-extrabold">
                  ¿Buscas tu próxima impresora 3D o necesitas resolver un fallo
                  de impresión?
                </h3>
                <p className="mt-2 text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
                  Utiliza nuestro centro de diagnóstico interactivo o explora
                  nuestras {guiasCount} comparativas de equipos FDM y de resina UV.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
                  <Link
                    href="/guias/"
                    className="inline-block rounded-xl bg-sky-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-sky-300"
                  >
                    Explorar Guías de Compra
                  </Link>
                  <Link
                    href="/problemas-y-soluciones/"
                    className="inline-block rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    Ver Solución de Problemas
                  </Link>
                </div>
              </div>

              {/* Author Box (E-E-A-T) */}
              <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col sm:flex-row items-center gap-5">
                <img
                  src="/images/charlie-lingan.jpg"
                  alt="Charlie Lingán"
                  className="h-20 w-20 rounded-2xl object-cover shrink-0 border border-primary shadow-xs"
                  loading="lazy"
                />
                <div className="text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <Link
                      href="/hola-hablamos/"
                      className="text-base font-extrabold text-slate-900 hover:text-primary"
                    >
                      Charlie Lingán
                    </Link>
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-primary-dark">
                      Editor & Fundador
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Experto en ecommerce, innovación tecnológica y
                    emprendimiento. En <strong>Imprime en 3D</strong>{" "}
                    compartimos manuales técnicos verificados, comparativas de
                    equipos y soluciones prácticas para dominar la impresión 3D.
                  </p>
                </div>
              </div>

              {/* Bottom Related Posts Grid */}
              {relatedPosts.length > 0 && (
                <section className="mt-14 pt-10 border-t border-slate-200">
                  <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
                    Más guías sobre {category?.name || post.categoryName}
                  </h2>
                  <div className="grid gap-6 sm:grid-cols-2">
                    {relatedPosts.map((rp) => (
                      <Link
                        key={rp.id}
                        href={getPostUrl(rp)}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg hover:border-primary/40"
                      >
                        <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                          <Image
                            src={getImageUrl(rp.featuredImageUrl)}
                            alt={rp.title}
                            width={640}
                            height={360}
                            sizes="(max-width: 640px) 100vw, 384px"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] font-bold text-primary uppercase">
                              {rp.categoryName}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                              {rp.title}
                            </h3>
                          </div>
                          <span className="mt-3 inline-block text-xs font-bold text-primary">
                            Leer guía completa →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </article>

            {/* Sticky Sidebar — Dinamica.pe style */}
            <aside className="mt-12 lg:mt-0 lg:w-80 lg:flex-shrink-0">
              <div className="sticky top-24 space-y-8">
                {/* Sticky Amazon Affiliate Box in Sidebar */}
                <AmazonAffiliateBox
                  variant="sidebar"
                  sectionTitle={amazonContext.sectionTitle}
                  sectionSubtitle={amazonContext.sectionSubtitle}
                  products={amazonContext.products}
                />

                {/* Related Articles Box */}
                {relatedPosts.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                    <h3 className="mb-4 text-base font-extrabold text-slate-900">
                      Artículos Relacionados
                    </h3>
                    <div className="space-y-4">
                      {relatedPosts.map((p) => (
                        <Link
                          key={p.id}
                          href={getPostUrl(p)}
                          className="group flex gap-3 rounded-xl p-2 transition hover:bg-white"
                        >
                          <Image
                            src={getImageUrl(p.featuredImageUrl)}
                            alt={p.title}
                            width={160}
                            height={128}
                            className="h-16 w-20 flex-shrink-0 rounded-lg object-cover bg-slate-200"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-primary transition line-clamp-2 leading-snug">
                              {p.title}
                            </h4>
                            <span className="mt-1 block text-[11px] text-slate-400">
                              ⏱️ {p.readTime}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Featured Troubleshooting & Buying Guides Box */}
                <div className="rounded-2xl border border-slate-200 bg-light-bg/70 p-6">
                  <h3 className="mb-4 text-base font-extrabold text-slate-900">
                    🛠️ Soluciones Más Consultadas
                  </h3>
                  <ul className="space-y-3">
                    {troubleshootingGuides.slice(0, 5).map((fg) => (
                      <li
                        key={fg.id}
                        className="border-b border-slate-200/70 pb-2.5 last:border-0 last:pb-0"
                      >
                        <Link
                          href={getPostUrl(fg)}
                          className="text-xs font-bold text-slate-800 hover:text-primary transition-colors line-clamp-2"
                        >
                          → {fg.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Sidebar Sticky AdSense Unit */}
                <AdBanner format="vertical" className="min-h-[250px]" />
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
