# Imprime3D.org — Portal de Impresión 3D y Fabricación Aditiva

Sitio web oficial de **Imprime3D (`https://imprime3d.org`)**, migrado de WordPress a **Next.js 16 (App Router + SSG)** y desplegado en **Vercel**.

## Características Principales
- **150 Guías Técnicas Consolidadas y Verificadas**: Catálogo depurado sin duplicados combinatorios ni canibalización, organizado en 10 categorías técnicas, con tablas comparativas HTML, títulos SEO optimizados (<56 caracteres), enlazado interno contextual en párrafos e imágenes optimizadas mediante `next/image`.
- **Diseño Editorial con E-E-A-T**: Páginas de artículos con layout de 2 columnas, Tabla de Contenidos (TOC) automática, fecha real de actualización visible y en Schema (`BlogPosting` / `TechArticle`), autoría (Charlie Lingán) y experiencia libre de anuncios *above-the-fold*.
- **Home de Alta Retención**:
  - Buscador instantáneo en tiempo real (`HeroSearch.tsx`) sobre todo el catálogo consolidado.
  - Herramienta interactiva de **Diagnóstico de Fallos de Impresión 3D y Selector de Impresora Ideal** (`PrinterAdvisor.tsx`).
  - Calculadora interactiva de costo por pieza y filamento (`FilamentCostBlock.tsx`) y Asesor Técnico IA conectado a Supabase.
- **SEO Técnico & Google AdSense (`ca-pub-1070738569472471`)**:
  - Preservación de la estructura `/{category}/{slug}/` con `trailingSlash: true`.
  - Redirecciones 301 permanentes de 1 salto para 365 URLs consolidadas, categoría retirada `/tutoriales-2/` → `/tutoriales/`, `/wp-sitemap.xml` → `/sitemap.xml` e imágenes heredadas `/wp-content/uploads/...` → `/images/...`.
  - Sitemap XML dinámico (`/sitemap.xml`) con fechas reales por artículo, `robots.txt`, `ads.txt` y datos estructurados JSON-LD (`BlogPosting`, `TechArticle`, `FAQPage`, `BreadcrumbList`, `CollectionPage`, `WebSite`, `Organization`).
