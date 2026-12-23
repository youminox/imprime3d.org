import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_NAME, SITE_URL } from "@/lib/data";

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Imprime3D.org",
  description:
    "Página oficial de titularidad y transparencia editorial de Imprime3D.org, portal de guías técnicas de impresoras 3D FDM y resina propiedad de Carlos Eden Lingan Borja (Charlie Lingan).",
  alternates: {
    canonical: `${SITE_URL}/carlos-eden-lingan-borja/`,
  },
  openGraph: {
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Imprime3D.org",
    description:
      "Conoce al propietario legal y director editorial de Imprime3D.org, su enfoque en guías de impresión 3D y el canal de contacto oficial.",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    siteName: SITE_NAME,
    locale: "es_ES",
    type: "profile",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/carlos-eden-lingan-borja/#profilepage`,
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    name: "Carlos Eden Lingan Borja — Titular de Imprime3D.org",
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Titular Legal y Director Editorial de Imprime3D.org",
      knowsAbout: [
        "Impresoras 3D FDM y resina MSLA",
        "Calibración de filamentos y perfiles de laminador",
        "Diagnóstico de fallos de impresión 3D",
      ],
    },
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <main className="min-h-screen bg-slate-50/70 pb-20">
        {/* Hero editorial variante 2: cabecera oscura con ficha lateral de verificación */}
        <section className="hero border-b border-slate-800 py-12 sm:py-16">
          <div className="hero-grid" aria-hidden="true" />
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="mb-6 text-slate-300 [&_a]:text-sky-300 [&_a:hover]:text-white [&_span]:text-slate-400">
              <Breadcrumbs
                items={[
                  { label: "Inicio", href: "/" },
                  { label: "Carlos Eden Lingan Borja" },
                ]}
              />
            </div>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
                  Propiedad Legal y Transparencia Editorial · Imprime3D.org
                </span>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
                  CARLOS EDEN LINGAN BORJA
                  <span className="mt-2 block text-xl sm:text-2xl font-bold text-sky-300">
                    Más conocido como Charlie Lingan
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                  Fundador, propietario legal y director editorial responsable de{" "}
                  <strong className="text-white">Imprime3D.org</strong>, un
                  repositorio independiente dedicado a impresoras 3D de filamento
                  FDM y resina MSLA, calibración de materiales y resolución
                  práctica de fallos de impresión.
                </p>
              </div>

              <div className="lg:col-span-5">
                <aside className="rounded-3xl border border-white/15 bg-slate-900/80 p-6 sm:p-7 shadow-2xl backdrop-blur-sm">
                  <div className="flex items-center gap-4 border-b border-slate-800 pb-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500 text-lg font-black text-slate-950 shadow-lg">
                      CL
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-sky-400">
                        Titular Verificado del Dominio
                      </p>
                      <p className="text-base font-extrabold text-white">
                        CARLOS EDEN LINGAN BORJA
                      </p>
                      <p className="text-xs text-slate-400">
                        Alias público: Charlie Lingan
                      </p>
                    </div>
                  </div>
                  <dl className="mt-5 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Sitio web</dt>
                      <dd className="font-semibold text-white">imprime3d.org</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Rol responsable</dt>
                      <dd className="font-semibold text-white text-right">
                        Titular y Dirección Editorial
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Correo oficial</dt>
                      <dd>
                        <a
                          href="mailto:info@charlielingan.com"
                          className="font-semibold text-sky-300 underline underline-offset-2 hover:text-sky-200"
                        >
                          info@charlielingan.com
                        </a>
                      </dd>
                    </div>
                  </dl>
                </aside>
              </div>
            </div>
          </div>
        </section>

        {/* Cuerpo principal variante 2: rejilla asimétrica de bloques editoriales */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Columna principal izquierda */}
            <div className="lg:col-span-7 space-y-8">
              <section className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm">
                <span className="eyebrow">Identidad y Cumplimiento</span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Titularidad legal y responsabilidad editorial en Imprime3D.org
                </h2>
                <div className="mt-5 space-y-4 text-slate-600 leading-relaxed">
                  <p>
                    El dominio <strong>imprime3d.org</strong> es propiedad
                    directa de{" "}
                    <strong className="text-slate-900">
                      CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                    </strong>
                    , quien asume la titularidad jurídica del proyecto, la
                    supervisión de la línea editorial y la validación de los
                    criterios técnicos publicados en cada guía y comparativa.
                  </p>
                  <p>
                    Esta página se publica para ofrecer total claridad sobre
                    quién respalda el contenido de Imprime3D.org, cumpliendo de
                    forma explícita con los requisitos de transparencia de{" "}
                    <strong className="text-slate-900">Google AdSense</strong>,
                    las divulgaciones exigidas por el{" "}
                    <strong className="text-slate-900">
                      Acuerdo Operativo de Amazon Afiliados
                    </strong>{" "}
                    y los principios de experiencia, conocimiento, autoridad y
                    confiabilidad (
                    <strong className="text-slate-900">E-E-A-T</strong>) de
                    Google.
                  </p>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm">
                <span className="eyebrow">Propósito del Portal Técnico</span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Por qué creamos guías técnicas de impresoras 3D FDM, resina y
                  laminadores
                </h2>
                <div className="mt-5 space-y-4 text-slate-600 leading-relaxed">
                  <p>
                    Imprime3D.org nació al detectar cuántas personas que inician
                    en la fabricación aditiva pierden horas y bobinas completas
                    por configuraciones imprecisas en el laminador, boquillas
                    atascadas, problemas de adherencia o compras de equipos que
                    no encajan con el tipo de pieza que necesitan fabricar.
                  </p>
                  <p>
                    Cada comparativa de impresoras FDM y resina MSLA, cada
                    manual sobre calibración de filamentos PLA, PETG o ABS y
                    cada protocolo frente al warping o al stringing busca
                    traducir parámetros complejos en pasos claros, datos
                    verificables y criterios honestos que permitan ahorrar
                    tiempo, material y presupuesto desde la primera impresión.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-slate-100">
                  <Link
                    href="/guias/"
                    className="rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100 transition-colors"
                  >
                    Guías de Compra 3D
                  </Link>
                  <Link
                    href="/tutoriales/"
                    className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Tutoriales de Calibración
                  </Link>
                  <Link
                    href="/problemas-y-soluciones/"
                    className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Solución de Fallos
                  </Link>
                </div>
              </section>

              <section className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-slate-50 p-7 sm:p-9 shadow-sm">
                <span className="eyebrow">Sitio Personal del Fundador</span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Perfil completo del creador de Imprime3D.org en su sitio
                  personal
                </h2>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  Si deseas profundizar en la trayectoria empresarial, proyectos
                  de comercio electrónico y publicaciones corporativas de
                  CARLOS EDEN LINGAN BORJA más allá de la impresión 3D, puedes
                  consultar su espacio personal oficial en{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-sky-700 underline decoration-sky-400 decoration-2 underline-offset-4 hover:text-sky-900"
                  >
                    charlielingan.com
                  </a>
                  , donde centraliza su historia profesional y sus iniciativas
                  vigentes.
                </p>
              </section>
            </div>

            {/* Columna lateral derecha */}
            <div className="lg:col-span-5 space-y-8">
              <section className="rounded-3xl border border-slate-800 bg-slate-950 p-7 sm:p-8 text-slate-200 shadow-lg">
                <span className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                  Credenciales Empresariales
                </span>
                <h2 className="mt-4 text-2xl font-extrabold text-white">
                  Respaldo empresarial detrás de Imprime3D.org: You Minox,
                  Venzzio y Proflimsa
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Charlie Lingan es un emprendedor digital y constructor de
                  marcas consolidadas con experiencia real gestionando
                  operaciones comerciales, comercio electrónico y servicios
                  empresariales de alto estándar.
                </p>

                <div className="mt-6 space-y-3.5">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">
                        You Minox
                      </span>
                      <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                        Marca Ecommerce
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      Marca especializada de comercio electrónico escalada con
                      control de calidad de producto y posicionamiento digital.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">
                        Venzzio
                      </span>
                      <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold text-orange-300">
                        Marca Propia
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      Línea de productos propios desarrollada con foco en
                      diseño, diferenciación comercial y experiencia de compra.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">
                        Proflimsa
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                        Trayectoria Industrial
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      Referente empresarial en servicios industriales y gestión
                      operativa orientada a procesos certificados y rigor
                      técnico.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm">
                <span className="eyebrow">Canal Directo</span>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                  Contacto directo para consultas sobre impresión 3D y
                  correcciones editoriales
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Si detectas algún dato técnico que deba actualizarse en una
                  ficha de impresora, quieres sugerir una guía de laminador o
                  deseas tratar asuntos legales y propuestas comerciales
                  vinculadas a Imprime3D.org, escribe directamente a nuestro
                  correo oficial:
                </p>

                <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50/80 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-800">
                    Correo electrónico oficial del titular
                  </p>
                  <a
                    href="mailto:info@charlielingan.com"
                    className="mt-1.5 inline-block text-lg font-extrabold text-sky-700 underline underline-offset-4 hover:text-sky-900 break-all"
                  >
                    info@charlielingan.com
                  </a>
                  <p className="mt-2 text-xs text-slate-600">
                    Atención directa para lectores, correcciones técnicas,
                    derechos de privacidad y consultas comerciales.
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
                  <Link
                    href="/aviso-legal/"
                    className="hover:text-sky-700 underline underline-offset-2"
                  >
                    Aviso Legal
                  </Link>
                  <Link
                    href="/politica-privacidad/"
                    className="hover:text-sky-700 underline underline-offset-2"
                  >
                    Política de Privacidad
                  </Link>
                  <Link
                    href="/politica-de-cookies/"
                    className="hover:text-sky-700 underline underline-offset-2"
                  >
                    Política de Cookies
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
