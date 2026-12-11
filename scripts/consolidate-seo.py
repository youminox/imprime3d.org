#!/usr/bin/env python3
from __future__ import annotations

"""
SEO Consolidation, De-Cannibalization, Title Optimization, Technical Tables & Contextual Linking
for imprime3d.org.
"""

import json
import os
import re
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS_PATH = os.path.join(ROOT, "data", "posts.json")
CATS_PATH = os.path.join(ROOT, "data", "categories.json")
SEARCH_INDEX_PATH = os.path.join(ROOT, "public", "search-index.json")
REDIRECTS_PATH = os.path.join(ROOT, "data", "redirects-consolidated.json")
IMAGES_DIR = os.path.join(ROOT, "public", "images")

ENRICHED_DATE = "2026-12-11 00:00:00"

# =============================================================================
# 1. EXACT REDIRECTS & CONSOLIDATION RULES
# =============================================================================

# Explicit single-slug redirects (old_slug -> destination URL path with trailing slash)
EXPLICIT_REDIRECTS = {
    # Cohort A de-cannibalization (10)
    "como-elegir-tu-primera-impresora-3d": "/principios-basicos/guia-de-compra-para-principiantes-en-impresion-3d/",
    "recomendaciones-para-el-cuidado-de-tu-impresora-3d": "/principios-basicos/mantenimiento-basico-de-una-impresora-3d/",
    "consejos-para-mantener-la-impresora-3d-en-buen-estado": "/principios-basicos/mantenimiento-basico-de-una-impresora-3d/",
    "como-limpiar-correctamente-tu-impresora-3d": "/mantenimiento/limpieza-completa-de-impresora-3d-sin-danarla-paso-a-paso/",
    "consejos-para-evitar-el-warping-en-impresoras-3d": "/tutoriales/como-evitar-errores-de-warping-en-impresion-3d/",
    "trucos-para-obtener-mejor-calidad-en-tus-impresiones-3d": "/tutoriales/guia-para-mejorar-la-calidad-de-tus-impresiones-3d/",
    "trucos-para-reducir-el-tiempo-de-impresion-3d": "/consejos/trucos-para-mejorar-la-velocidad-de-impresion-sin-perder-calidad/",
    "como-evitar-el-bloqueo-de-la-boquilla-en-impresoras-3d": "/problemas-y-soluciones/que-hacer-si-la-boquilla-de-la-impresora-3d-se-obstruye/",
    "guia-para-imprimir-objetos-flexibles-en-3d": "/consejos/trucos-para-imprimir-en-3d-con-filamento-flexible/",
    "que-se-puede-hacer-con-una-impresora-en-3d": "/aplicacion/proyectos-diy-con-impresoras-3d/",

    # Standalone Cohort B de-cannibalization
    "guia-para-elegir-tu-primera-impresora-3d-sin-complicaciones": "/principios-basicos/guia-de-compra-para-principiantes-en-impresion-3d/",
    "comparativa-entre-impresoras-3d-de-escritorio-y-profesionales": "/principios-basicos/diferencias-entre-impresoras-3d-caseras-y-profesionales/",
    "como-eliminar-restos-de-filamento-de-la-boquilla-atascada": "/problemas-y-soluciones/que-hacer-si-la-boquilla-de-la-impresora-3d-se-obstruye/",
    "causas-del-warping-en-impresoras-3d-y-como-evitarlo": "/tutoriales/como-evitar-errores-de-warping-en-impresion-3d/",
    "ruido-excesivo-en-impresora-3d-como-reducirlo": "/consejos/consejos-para-reducir-el-ruido-en-impresoras-3d/",
    "pasos-para-cambiar-el-filamento-sin-fallos": "/tutoriales/tutorial-para-cambiar-el-filamento-de-una-impresora-3d/",
    "guia-para-montar-tu-impresora-3d-por-primera-vez": "/principios-basicos/como-configurar-una-impresora-3d-por-primera-vez/",
    "guia-rapida-para-imprimir-tu-primer-modelo-en-3d": "/tutoriales/tutorial-para-crear-tu-primer-objeto-en-3d/",
    "como-mejorar-la-adherencia-de-la-primera-capa-en-impresoras-3d": "/consejos/consejos-para-mejorar-la-adherencia-en-la-cama-de-impresion/",
    "trucos-para-evitar-que-las-piezas-se-despeguen-durante-la-impresion": "/problemas-y-soluciones/la-impresion-se-despega-de-la-base-solucion-definitiva/",
    "consejos-para-evitar-warping-en-impresoras-fdm": "/tutoriales/como-evitar-errores-de-warping-en-impresion-3d/",
    "que-configuraciones-probar-si-tu-impresion-falla-a-mitad-del-trabajo": "/problemas-y-soluciones/solucion-a-impresiones-que-fallan-a-mitad-del-trabajo/",
    "como-usar-soportes-correctamente-para-piezas-complejas": "/tutoriales/como-crear-soportes-eficientes-en-impresion-3d/",
    "ajustes-que-marcan-la-diferencia-en-la-calidad-final-de-impresion": "/tutoriales/guia-para-mejorar-la-calidad-de-tus-impresiones-3d/",
    "trucos-para-mejorar-la-calidad-de-las-capas-en-impresoras-3d-de-resina": "/tutoriales/guia-para-imprimir-en-3d-con-resina/",
}

# Prefix-based consolidation rules:
# (slug_prefix, kept_slug_or_None, destination_url_for_all_others)
CLUSTER_RULES = [
    # --- guias (FDM) ---
    ("impresoras-3d-fdm-para-realizar-cosplay-",
     "impresoras-3d-fdm-para-realizar-cosplay-con-mejor-calidad-de-impresion",
     "/guias/impresoras-3d-fdm-para-realizar-cosplay-con-mejor-calidad-de-impresion/"),
    ("impresoras-3d-fdm-para-imprimir-moldes-",
     "impresoras-3d-fdm-para-imprimir-moldes-mas-faciles-de-mantener",
     "/guias/impresoras-3d-fdm-para-imprimir-moldes-mas-faciles-de-mantener/"),
    ("impresoras-3d-fdm-para-hacer-maquetas-",
     "impresoras-3d-fdm-para-hacer-maquetas-con-mejor-calidad-de-impresion",
     "/guias/impresoras-3d-fdm-para-hacer-maquetas-con-mejor-calidad-de-impresion/"),
    ("impresoras-3d-fdm-para-emprender-desde-casa-",
     "impresoras-3d-fdm-para-emprender-desde-casa-con-mejor-relacion-calidad-precio",
     "/guias/impresoras-3d-fdm-para-emprender-desde-casa-con-mejor-relacion-calidad-precio/"),
    ("impresoras-3d-fdm-para-proyectos-escolares-",
     "impresoras-3d-fdm-para-proyectos-escolares-con-mejor-relacion-calidad-precio",
     "/guias/impresoras-3d-fdm-para-proyectos-escolares-con-mejor-relacion-calidad-precio/"),
    ("impresoras-3d-fdm-para-fabricar-piezas-mecanicas-",
     None,
     "/guias/impresoras-3d-ideales-para-imprimir-piezas-funcionales/"),
    ("impresoras-3d-fdm-para-personalizar-accesorios-",
     None,
     "/guias/mejores-impresoras-3d-para-fabricar-objetos-utiles-en-casa/"),
    ("impresoras-3d-fdm-para-crear-bisuteria-",
     None,
     "/aplicacion/impresion-3d-en-la-creacion-de-joyeria-personalizada/"),
    ("impresoras-3d-fdm-para-crear-figuras-decorativas-",
     None,
     "/guias/impresoras-3d-de-resina-para-crear-figuras-decorativas-con-mejor-calidad-de-impresion/"),
    ("impresoras-3d-fdm-para-imprimir-juguetes-",
     None,
     "/aplicacion/impresion-3d-en-la-creacion-de-juguetes/"),

    # --- guias (Resina) ---
    ("impresoras-3d-de-resina-para-crear-figuras-decorativas-",
     "impresoras-3d-de-resina-para-crear-figuras-decorativas-con-mejor-calidad-de-impresion",
     "/guias/impresoras-3d-de-resina-para-crear-figuras-decorativas-con-mejor-calidad-de-impresion/"),
    ("impresoras-3d-de-resina-para-hacer-maquetas-",
     "impresoras-3d-de-resina-para-hacer-maquetas-con-mejor-calidad-de-impresion",
     "/guias/impresoras-3d-de-resina-para-hacer-maquetas-con-mejor-calidad-de-impresion/"),
    ("impresoras-3d-de-resina-para-emprender-desde-casa-",
     "impresoras-3d-de-resina-para-emprender-desde-casa-con-mejor-relacion-calidad-precio",
     "/guias/impresoras-3d-de-resina-para-emprender-desde-casa-con-mejor-relacion-calidad-precio/"),
    ("impresoras-3d-de-resina-para-personalizar-accesorios-",
     None,
     "/aplicacion/impresion-3d-en-la-creacion-de-joyeria-personalizada/"),
    ("impresoras-3d-de-resina-para-fabricar-piezas-mecanicas-",
     None,
     "/guias/impresora-3d-de-resina-vs-filamento-cual-es-mejor-para-ti/"),
    ("impresoras-3d-de-resina-para-proyectos-escolares-",
     None,
     "/aplicacion/uso-de-impresoras-3d-en-la-educacion/"),
    ("impresoras-3d-de-resina-para-imprimir-juguetes-",
     None,
     "/guias/impresoras-3d-de-resina-para-crear-figuras-decorativas-con-mejor-calidad-de-impresion/"),

    # --- mantenimiento ---
    ("mantenimiento-mensual-para-impresoras-3d-de-escritorio-",
     None,
     "/mantenimiento/cada-cuanto-debes-hacer-mantenimiento-preventivo-a-tu-impresora-3d/"),
    ("como-detectar-fallas-por-falta-de-limpieza-",
     None,
     "/mantenimiento/limpieza-completa-de-impresora-3d-sin-danarla-paso-a-paso/"),
    ("que-productos-usar-para-limpiar-",
     None,
     "/mantenimiento/limpieza-completa-de-impresora-3d-sin-danarla-paso-a-paso/"),
    ("como-hacer-mantenimiento-despues-de-impresiones-largas-",
     "como-hacer-mantenimiento-despues-de-impresiones-largas-en-impresoras-usadas-para-produccion-continua",
     "/mantenimiento/como-hacer-mantenimiento-despues-de-impresiones-largas-en-impresoras-usadas-para-produccion-continua/"),
    ("recomendaciones-para-el-mantenimiento-en-ambientes-polvorientos-",
     "recomendaciones-para-el-mantenimiento-en-ambientes-polvorientos-en-impresoras-con-estructura-abierta",
     "/mantenimiento/recomendaciones-para-el-mantenimiento-en-ambientes-polvorientos-en-impresoras-con-estructura-abierta/"),
    ("como-limpiar-residuos-de-resina-en-impresoras-sla-",
     "como-limpiar-residuos-de-resina-en-impresoras-sla-en-impresoras-portatiles-de-formato-pequeno",
     "/mantenimiento/como-limpiar-residuos-de-resina-en-impresoras-sla-en-impresoras-portatiles-de-formato-pequeno/"),
    ("lubricacion-de-guias-lineales-y-ejes-",
     "lubricacion-de-guias-lineales-y-ejes-en-impresoras-usadas-en-espacios-compartidos",
     "/mantenimiento/lubricacion-de-guias-lineales-y-ejes-en-impresoras-usadas-en-espacios-compartidos/"),
    ("como-ajustar-las-correas-de-forma-segura-",
     "como-ajustar-las-correas-de-forma-segura-en-impresoras-con-doble-extrusor",
     "/mantenimiento/como-ajustar-las-correas-de-forma-segura-en-impresoras-con-doble-extrusor/"),
    ("limpieza-interna-de-cables-y-conectores-",
     "limpieza-interna-de-cables-y-conectores-en-impresoras-con-estructura-abierta",
     "/mantenimiento/limpieza-interna-de-cables-y-conectores-en-impresoras-con-estructura-abierta/"),

    # --- problemas-y-soluciones ---
    ("impresora-no-extruye-material-al-iniciar-",
     None,
     "/problemas-y-soluciones/problemas-con-el-extrusor-que-no-empuja-el-filamento/"),
    ("filamento-atascado-en-el-hotend-",
     None,
     "/problemas-y-soluciones/que-hacer-si-la-boquilla-de-la-impresora-3d-se-obstruye/"),
    ("motor-del-eje-x-hace-ruido-y-no-se-mueve-",
     "motor-del-eje-x-hace-ruido-y-no-se-mueve-en-impresoras-3d-fdm-caseras",
     "/problemas-y-soluciones/motor-del-eje-x-hace-ruido-y-no-se-mueve-en-impresoras-3d-fdm-caseras/"),
    ("impresora-3d-deja-huecos-entre-capas-",
     "impresora-3d-deja-huecos-entre-capas-al-imprimir-modelos-grandes",
     "/problemas-y-soluciones/impresora-3d-deja-huecos-entre-capas-al-imprimir-modelos-grandes/"),
    ("pantalla-lcd-de-impresora-3d-no-responde-",
     "pantalla-lcd-de-impresora-3d-no-responde-en-impresoras-de-resina-sla",
     "/problemas-y-soluciones/pantalla-lcd-de-impresora-3d-no-responde-en-impresoras-de-resina-sla/"),
    ("impresora-3d-no-reconoce-tarjeta-sd-",
     "impresora-3d-no-reconoce-tarjeta-sd-en-impresoras-conectadas-por-usb",
     "/problemas-y-soluciones/impresora-3d-no-reconoce-tarjeta-sd-en-impresoras-conectadas-por-usb/"),

    # --- disenos ---
    ("proyectos-3d-para-facilitar-la-limpieza-del-hogar-",
     "proyectos-3d-para-facilitar-la-limpieza-del-hogar-para-vender-en-tiendas-online",
     "/disenos/proyectos-3d-para-facilitar-la-limpieza-del-hogar-para-vender-en-tiendas-online/"),
    ("disenos-imprimibles-para-jardineria-urbana-",
     "disenos-imprimibles-para-jardineria-urbana-para-imprimir-desde-casa-sin-complicaciones",
     "/disenos/disenos-imprimibles-para-jardineria-urbana-para-imprimir-desde-casa-sin-complicaciones/"),
    ("impresiones-utiles-para-el-auto-",
     "impresiones-utiles-para-el-auto-para-imprimir-desde-casa-sin-complicaciones",
     "/disenos/impresiones-utiles-para-el-auto-para-imprimir-desde-casa-sin-complicaciones/"),
    ("modelos-3d-para-mejorar-la-organizacion-en-casa-",
     "modelos-3d-para-mejorar-la-organizacion-en-casa-para-imprimir-desde-casa-sin-complicaciones",
     "/disenos/modelos-3d-para-mejorar-la-organizacion-en-casa-para-imprimir-desde-casa-sin-complicaciones/"),

    # --- tutoriales-2 (retired category -> consolidated into tutoriales or mantenimiento) ---
    ("como-usar-el-software-cura-para-principiantes-",
     "como-usar-el-software-cura-para-principiantes-en-impresoras-fdm-para-principiantes",
     "/tutoriales/como-usar-el-software-cura-para-principiantes-en-impresoras-fdm-para-principiantes/"),
    ("pasos-para-instalar-un-sensor-de-autonivelado-",
     "pasos-para-instalar-un-sensor-de-autonivelado-en-impresoras-fdm-para-principiantes",
     "/tutoriales/pasos-para-instalar-un-sensor-de-autonivelado-en-impresoras-fdm-para-principiantes/"),
    ("como-reemplazar-la-cama-caliente-",
     "como-reemplazar-la-cama-caliente-en-impresoras-3d-open-source",
     "/tutoriales/como-reemplazar-la-cama-caliente-en-impresoras-3d-open-source/"),
    ("como-limpiar-el-extrusor-correctamente-",
     None,
     "/mantenimiento/como-desmontar-y-limpiar-el-extrusor-sin-danar-componentes/"),

    # --- trucos ---
    ("como-calibrar-la-altura-de-capa-correctamente-",
     "como-calibrar-la-altura-de-capa-correctamente-en-impresoras-fdm-de-escritorio",
     "/trucos/como-calibrar-la-altura-de-capa-correctamente-en-impresoras-fdm-de-escritorio/"),
    ("ajustes-clave-en-el-slicer-para-lograr-piezas-solidas-",
     "ajustes-clave-en-el-slicer-para-lograr-piezas-solidas-cuando-se-usa-pla",
     "/trucos/ajustes-clave-en-el-slicer-para-lograr-piezas-solidas-cuando-se-usa-pla/"),
    ("como-configurar-la-retraccion-para-evitar-hilos-",
     None,
     "/trucos/como-reducir-el-stringing-en-tus-modelos-impresos/"),
    ("trucos-para-mejorar-la-calidad-de-las-capas-",
     None,
     "/tutoriales/guia-para-mejorar-la-calidad-de-tus-impresiones-3d/"),
]

# =============================================================================
# 2. HAND-TUNED HIGH-CTR TITLES, SEO TITLES (<=55c) & EXCERPTS FOR QUICK WINS
# =============================================================================

HAND_TUNED_META = {
    "que-materiales-se-utilizan-en-la-impresion-3d": {
        "title": "Materiales de Impresión 3D: PLA, PETG, ABS, TPU y Resina",
        "seoTitle": "Materiales de Impresión 3D: Tabla PLA, PETG, ABS y TPU",
        "excerpt": "Tabla comparativa completa de materiales de impresión 3D: temperaturas de boquilla y cama, resistencia térmica y qué filamento o resina elegir según tu proyecto.",
    },
    "trucos-para-mejorar-la-velocidad-de-impresion-sin-perder-calidad": {
        "title": "Cómo Imprimir Más Rápido en 3D FDM sin Perder Calidad",
        "seoTitle": "Imprimir Más Rápido en 3D FDM sin Perder Calidad (mm/s)",
        "excerpt": "Ajustes verificados de velocidad (mm/s), aceleración, altura de capa y flujo volumétrico en Cura y OrcaSlicer para acelerar tu impresora 3D FDM sin perder detalle.",
    },
    "guia-para-imprimir-en-3d-con-resina": {
        "title": "Cómo Imprimir en 3D con Resina (MSLA): Tiempos, Lavado y Curado",
        "seoTitle": "Cómo Imprimir en 3D con Resina MSLA: Tiempos y Curado",
        "excerpt": "Manual práctico de impresión 3D en resina UV 405 nm: tiempos de exposición base y normal, soportes, lavado en IPA o agua, curado UV y protección EPI obligatoria.",
    },
    "proyectos-diy-con-impresoras-3d": {
        "title": "35 Cosas Útiles que Hacer con una Impresora 3D en Casa",
        "seoTitle": "35 Cosas Útiles que Hacer con una Impresora 3D en Casa",
        "excerpt": "Ideas prácticas y rentables para imprimir en 3D desde casa: organizadores, herramientas, hogar, jardín y regalos con material recomendado, gramos y tiempo.",
    },
    "guia-de-compra-para-principiantes-en-impresion-3d": {
        "title": "Cómo Elegir tu Primera Impresora 3D: Guía de Compra y Precios",
        "seoTitle": "Cómo Elegir tu Primera Impresora 3D: Guía y Modelos",
        "excerpt": "Guía clara para elegir tu primera impresora 3D FDM o de resina: comparativa de modelos reales, rangos de precio, volumen, autonivelado y errores al comprar.",
    },
    "como-evitar-errores-de-warping-en-impresion-3d": {
        "title": "Efecto Warping en Impresión 3D: Causas y Solución Definitiva",
        "seoTitle": "Efecto Warping en Impresión 3D: Causas y Solución Total",
        "excerpt": "Elimina el efecto warping en impresión 3D paso a paso: tabla de temperaturas de cama PEI, ventilación en primeras capas, brim, adhesivos 3DLAC y cerramiento.",
    },
    "que-es-y-como-funciona-una-impresora-3d": {
        "title": "Qué es una Impresora 3D y Cómo Funciona Paso a Paso",
        "seoTitle": "Qué es una Impresora 3D y Cómo Funciona Paso a Paso",
        "excerpt": "Descubre qué es una impresora 3D, cómo funciona del archivo STL al código G-Code, sus componentes clave y las diferencias entre FDM, resina MSLA y SLS.",
    },
    "descubre-la-impresora-3d-creality-k1c-2024-innovacion-y-precision-en-impresion-3d": {
        "title": "Creality K1C: Análisis, Ficha Técnica, Pruebas, Pros y Contras",
        "seoTitle": "Creality K1C Opiniones: Ficha Técnica, Pros y Contras",
        "excerpt": "Análisis técnico de la Creality K1C CoreXY cerrada de 600 mm/s: boquilla Unicorn 300 °C, cámara IA, rendimiento en PLA/PETG/ABS/CF, pros y contras reales.",
    },
    "descubre-la-impresora-en-3d-anycubic-kobra-2-neo-innovacion-y-velocidad-al-maximo": {
        "title": "Anycubic Kobra 2 Neo: Análisis, Ficha Técnica, Pros y Contras",
        "seoTitle": "Anycubic Kobra 2 Neo: Análisis, Ficha y Pros y Contras",
        "excerpt": "Análisis completo de la Anycubic Kobra 2 Neo: velocidad hasta 250 mm/s, autonivelado LeviQ 2.0, extrusor directo, especificaciones reales y para quién conviene.",
    },
    "elegoo-mars-4-msla-la-impresora-en-3d-ideal-para-impresiones-de-alta-precision": {
        "title": "ELEGOO Mars 4 MSLA 9K: Análisis, Ficha Técnica, Pros y Contras",
        "seoTitle": "ELEGOO Mars 4 MSLA 9K: Análisis, Ficha y Pros y Contras",
        "excerpt": "Reseña técnica de la ELEGOO Mars 4 MSLA 9K: resolución de 18 micras, fuente COB Fresnel, volumen de impresión, tiempos de exposición y comparativa de resina.",
    },
    "impresora-3d-anycubic-photon-mono-m5s-pro-la-mejor-eleccion-para-impresion-de-alta-calidad": {
        "title": "Anycubic Photon Mono M5s Pro 14K: Análisis, Ficha y Opiniones",
        "seoTitle": "Anycubic Photon Mono M5s Pro 14K: Ficha, Pros y Contras",
        "excerpt": "Análisis a fondo de la Anycubic Photon Mono M5s Pro 14K: pantalla 10.1\", calefactor de resina integrado, nivelación automática, ficha técnica, pros y contras.",
    },
    "descubre-la-impresora-3d-anycubic-photon-mono-2-precision-y-eficiencia-en-un-solo-dispositivo": {
        "title": "Anycubic Photon Mono 2 (4K+): Análisis, Ficha, Pros y Contras",
        "seoTitle": "Anycubic Photon Mono 2: Ficha Técnica, Pros y Contras",
        "excerpt": "Análisis técnico de la Anycubic Photon Mono 2 de resina 4K+: ideal para empezar en miniaturas y figuras, matriz LighTurbo, especificaciones reales y contras.",
    },
    "descubre-la-impresora-3d-flashforge-adventurer-5m-innovacion-y-velocidad-en-impresion-3d": {
        "title": "Flashforge Adventurer 5M CoreXY: Análisis, Ficha y Opiniones",
        "seoTitle": "Flashforge Adventurer 5M: Ficha Técnica, Pros y Contras",
        "excerpt": "Reseña técnica de la Flashforge Adventurer 5M CoreXY 600 mm/s: boquillas de cambio rápido en 3 segundos, autonivelado en 1 clic, especificaciones y pros/contras.",
    },
    "como-limpiar-residuos-de-resina-en-impresoras-sla-en-impresoras-portatiles-de-formato-pequeno": {
        "title": "Cómo Limpiar Residuos de Resina en Impresoras 3D SLA y MSLA",
        "seoTitle": "Cómo Limpiar Resina en Impresoras 3D SLA/MSLA (VAT/FEP)",
        "excerpt": "Protocolo seguro paso a paso para limpiar la cubeta VAT, película FEP/ACF, pantalla LCD y plataforma en impresoras 3D de resina SLA/MSLA sin rayar el film.",
    },
    "impresora-3d-no-reconoce-tarjeta-sd-en-impresoras-conectadas-por-usb": {
        "title": "Impresora 3D No Reconoce la Tarjeta SD: Causas y Solución",
        "seoTitle": "Impresora 3D No Reconoce Tarjeta SD: Solución Rápida",
        "excerpt": "Soluciona en 5 minutos cuando tu impresora 3D no lee la microSD: formato FAT32 (4096 bytes), límite de 32 GB, nombres cortos de G-Code y limpieza de pines.",
    },
    "pantalla-lcd-de-impresora-3d-no-responde-en-impresoras-de-resina-sla": {
        "title": "Pantalla LCD de Impresora 3D No Responde: Diagnóstico y Arreglo",
        "seoTitle": "Pantalla LCD de Impresora 3D No Responde: Soluciones",
        "excerpt": "Guía técnica para reparar una pantalla LCD táctil o pantalla UV monocromática que no responde en impresoras 3D FDM y MSLA: cable FPC, firmware y test de exposición.",
    },
    "motor-del-eje-x-hace-ruido-y-no-se-mueve-en-impresoras-3d-fdm-caseras": {
        "title": "Motor del Eje X Hace Ruido y No Se Mueve en Impresora 3D",
        "seoTitle": "Motor del Eje X Hace Ruido y No Se Mueve: Solución 3D",
        "excerpt": "Diagnostica por qué vibra o se bloquea el motor paso a paso del eje X en tu impresora 3D FDM: cableado de bobinas, polea floja, Vref del driver y final de carrera.",
    },
    "lubricacion-de-guias-lineales-y-ejes-en-impresoras-usadas-en-espacios-compartidos": {
        "title": "Lubricación de Guías Lineales, Varillas y Husillo Z en 3D",
        "seoTitle": "Cómo Lubricar Guías Lineales y Eje Z en Impresora 3D",
        "excerpt": "Qué grasa usar (PTFE sintético o litio blanco), cómo limpiar polvo viejo y cada cuántas horas lubricar rieles lineales, rodamientos LM8UU y husillo T8.",
    },
    "como-ajustar-las-correas-de-forma-segura-en-impresoras-con-doble-extrusor": {
        "title": "Cómo Tensar y Ajustar las Correas GT2 en tu Impresora 3D",
        "seoTitle": "Cómo Ajustar y Tensar Correas GT2 en Impresora 3D",
        "excerpt": "Elimina el desplazamiento de capas y el ghosting ajustando la tensión exacta de las correas GT2 en los ejes X e Y sin sobrecargar los rodamientos del motor.",
    },
    "pasos-para-instalar-un-sensor-de-autonivelado-en-impresoras-fdm-para-principiantes": {
        "title": "Cómo Instalar un Sensor de Autonivelado (BLTouch / CR-Touch)",
        "seoTitle": "Instalar Sensor de Autonivelado BLTouch y CR-Touch",
        "excerpt": "Tutorial completo para montar, cablear y configurar el Z-Offset y la malla G29 de un sensor BLTouch o CR-Touch en impresoras 3D FDM con Marlin o Klipper.",
    },
    "como-usar-el-software-cura-para-principiantes-en-impresoras-fdm-para-principiantes": {
        "title": "Cómo Usar UltiMaker Cura para Principiantes: Guía Paso a Paso",
        "seoTitle": "Cómo Usar UltiMaker Cura para Principiantes en 3D",
        "excerpt": "Aprende a configurar UltiMaker Cura desde cero: perfil de impresora, altura de capa, relleno Gyroid, soportes árbol, retracción y exportación a G-Code.",
    },
    "como-reemplazar-la-cama-caliente-en-impresoras-3d-open-source": {
        "title": "Cómo Reemplazar la Cama Caliente de tu Impresora 3D Paso a Paso",
        "seoTitle": "Cómo Reemplazar la Cama Caliente en Impresora 3D FDM",
        "excerpt": "Manual seguro para desmontar una cama caliente defectuosa, verificar el termistor de 100k, conectar cables de potencia de 24V y calibrar el PID de la nueva base.",
    },
    "ajustes-clave-en-el-slicer-para-lograr-piezas-solidas-cuando-se-usa-pla": {
        "title": "Ajustes del Slicer para Piezas 3D Sólidas y Resistentes",
        "seoTitle": "Ajustes en Slicer para Piezas 3D Sólidas y Resistentes",
        "excerpt": "Cómo multiplicar la resistencia mecánica de tus piezas 3D en PLA y PETG: perímetros de pared, relleno Gyroid/Cúbico, orientación de capas y temperatura óptima.",
    },
    "como-calibrar-la-altura-de-capa-correctamente-en-impresoras-fdm-de-escritorio": {
        "title": "Altura de Capa en Impresión 3D: Cómo Elegir 0.12, 0.20 o 0.28 mm",
        "seoTitle": "Altura de Capa en Impresión 3D: Tabla 0.12 a 0.28 mm",
        "excerpt": "Guía práctica para elegir la altura de capa ideal según tu boquilla (0.4 o 0.6 mm) y tecnología (FDM vs MSLA), equilibrando detalle, resistencia y tiempo.",
    },
    "impresoras-3d-fdm-para-realizar-cosplay-con-mejor-calidad-de-impresion": {
        "title": "Mejores Impresoras 3D FDM para Cosplay, Cascos y Armaduras",
        "seoTitle": "Mejores Impresoras 3D FDM para Cosplay y Cascos",
        "excerpt": "Qué impresora 3D de gran volumen (300×300 mm o superior) elegir para imprimir cascos y armaduras de cosplay en una sola pieza con menos lijado.",
    },
    "impresoras-3d-fdm-para-imprimir-moldes-mas-faciles-de-mantener": {
        "title": "Mejores Impresoras 3D FDM para Fabricar Moldes de Silicona y Resina",
        "seoTitle": "Mejores Impresoras 3D FDM para Moldes (PLA, PETG y TPU)",
        "excerpt": "Cómo elegir impresora 3D FDM y materiales (PLA+, PETG, TPU) para fabricar moldes precisos de silicona, velas, jabones y concreto con acabado liso.",
    },
    "impresoras-3d-fdm-para-hacer-maquetas-con-mejor-calidad-de-impresion": {
        "title": "Mejores Impresoras 3D FDM para Maquetas de Arquitectura",
        "seoTitle": "Mejores Impresoras 3D FDM para Maquetas Arquitectónicas",
        "excerpt": "Comparativa de impresoras 3D FDM precisas y silenciosas para maquetas de arquitectura, urbanismo e ingeniería con tolerancias limpias en PLA mate.",
    },
    "impresoras-3d-fdm-para-emprender-desde-casa-con-mejor-relacion-calidad-precio": {
        "title": "Mejores Impresoras 3D FDM para Emprender y Vender desde Casa",
        "seoTitle": "Mejores Impresoras 3D FDM para Emprender desde Casa",
        "excerpt": "Equipos FDM fiables y rápidos para montar una mini granja de impresión 3D en casa: bajo coste por pieza, alta velocidad CoreXY y retorno de inversión.",
    },
    "impresoras-3d-fdm-para-proyectos-escolares-con-mejor-relacion-calidad-precio": {
        "title": "Mejores Impresoras 3D FDM para Colegios y Proyectos Escolares",
        "seoTitle": "Mejores Impresoras 3D FDM para Proyectos Escolares",
        "excerpt": "Impresoras 3D seguras, cerradas o de fácil nivelación ideales para aulas STEM, institutos y estudiantes que imprimen en PLA no tóxico.",
    },
    "impresoras-3d-de-resina-para-crear-figuras-decorativas-con-mejor-calidad-de-impresion": {
        "title": "Mejores Impresoras 3D de Resina para Figuras y Miniaturas",
        "seoTitle": "Impresoras 3D de Resina para Figuras y Miniaturas",
        "excerpt": "Comparativa de impresoras 3D de resina MSLA 9K y 14K para figuras de colección, miniaturas de rol y esculturas sin líneas de capa visibles.",
    },
    "impresoras-3d-de-resina-para-hacer-maquetas-con-mejor-calidad-de-impresion": {
        "title": "Mejores Impresoras 3D de Resina MSLA para Maquetas de Detalle",
        "seoTitle": "Impresoras 3D de Resina para Maquetas de Detalle",
        "excerpt": "Cuándo conviene usar resina MSLA en maquetas a escala reducida, odontología y prototipos de precisión micrométrica con acabados lisos.",
    },
    "impresoras-3d-de-resina-para-emprender-desde-casa-con-mejor-relacion-calidad-precio": {
        "title": "Mejores Impresoras 3D de Resina para Emprender desde Casa",
        "seoTitle": "Mejores Impresoras 3D de Resina para Negocio en Casa",
        "excerpt": "Cómo rentabilizar una impresora 3D de resina MSLA vendiendo miniaturas, joyería, llaveros y piezas personalizadas con estaciones Wash & Cure.",
    },
}

# =============================================================================
# 3. TECHNICAL HTML TABLES (INFORMATION GAIN) & CLEAN SLA CONTENT
# =============================================================================

SLA_CLEAN_CONTENT = """
<h2>Por qué la limpieza de la cubeta VAT y el film FEP es vital en impresoras 3D SLA/MSLA</h2>
<p>En las impresoras 3D de resina fotopolimérica (SLA, MSLA y DLP), los restos de resina curada adheridos a la película transparente <strong>FEP, nFEP o ACF</strong> son la causa número uno de pantallas LCD rotas y fallos de impresión. A diferencia de las impresoras de filamento, aquí no existen boquillas ni extrusores: el mantenimiento se centra en proteger la cubeta (VAT), la pantalla monocromática UV de 405 nm y la plataforma metálica de construcción.</p>

<h2>Equipo de protección (EPI) y materiales seguros antes de limpiar</h2>
<table>
  <thead>
    <tr>
      <th>Elemento</th>
      <th>Función en la limpieza SLA/MSLA</th>
      <th>Qué evitar siempre</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Guantes de nitrilo</strong></td>
      <td>Barrera química obligatoria contra la resina líquida sin curar</td>
      <td>Guantes de látex (la resina los permea) o contacto con piel desnuda</td>
    </tr>
    <tr>
      <td><strong>Alcohol isopropílico (IPA 99%)</strong></td>
      <td>Disuelve residuos de resina estándar en plataforma y cubeta</td>
      <td>Acetona (opaca y derrite el film FEP y los plásticos acrílicos)</td>
    </tr>
    <tr>
      <td><strong>Paños de microfibra sin pelusa</strong></td>
      <td>Limpieza suave del film FEP/ACF sin generar microarañazos</td>
      <td>Papel de cocina seco o toallas abrasivas que rayan la película óptica</td>
    </tr>
    <tr>
      <td><strong>Espátula de silicona blanda</strong></td>
      <td>Retirar láminas curadas tras la función <em>Tank Clean</em></td>
      <td>Espátulas metálicas afiladas sobre el FEP (perforan el film al instante)</td>
    </tr>
    <tr>
      <td><strong>Embudo con filtro de malla 190 µm</strong></td>
      <td>Filtrar la resina sobrante al devolverla a la botella opaca</td>
      <td>Devolver resina con grumos curados a la botella original</td>
    </tr>
  </tbody>
</table>

<h2>Paso a paso: limpieza de cubeta VAT con función Tank Clean</h2>
<h3>1. Ejecuta una exposición de limpieza de cubeta (Tank Clean)</h3>
<p>Antes de vaciar el tanque cuando ha fallado una pieza, coloca un soporte antiguo de resina en una esquina de la cubeta (sujetándolo ligeramente) y activa la función <strong>Tank Clean</strong> en el menú de la impresora durante 15 a 20 segundos. Esto cura una lámina fina y uniforme en todo el fondo que atrapa cualquier fragmento suelto.</p>

<h3>2. Retira la lámina curada sin presionar el FEP</h3>
<p>Tira suavemente del soporte que dejaste en la esquina para despegar la lámina completa en una sola pieza. Si necesitas ayudarte, utiliza únicamente la yema del dedo (con guante de nitrilo) presionando muy suave desde la cara inferior del FEP hacia arriba o una espátula de silicona.</p>

<h3>3. Filtra la resina y limpia el film con IPA 99%</h3>
<p>Vierte la resina restante en su botella opaca a través de un filtro de pintura de 190 micras. Rocía una pequeña cantidad de alcohol isopropílico al 99% sobre un paño de microfibra limpio y pasa movimientos suaves sin frotar con fuerza. Deja evaporar completamente antes de volver a rellenar el tanque.</p>

<h2>Cómo limpiar la plataforma de construcción y el eje Z</h2>
<p>Limpia la placa metálica grabada con láser con IPA 99% para retirar restos de resina viscosa que afecten la adherencia de la capa base. Verifica también que ninguna gota de resina haya caído sobre el cristal protector de la pantalla LCD monocromática ni sobre el husillo vertical del eje Z; si notas gotas secas en el cristal, aplica una toallita húmeda en IPA durante 2 minutos para ablandarlas y retíralas con una rasqueta plástica.</p>

<h2>Preguntas frecuentes sobre limpieza de impresoras de resina</h2>
<h3>¿Puedo tirar el alcohol con residuos de resina por el desagüe?</h3>
<p>Nunca. La resina fotopolimérica sin curar es tóxica para organismos acuáticos. Deja el recipiente transparente de IPA sucio al sol directo o bajo luz UV de 405 nm hasta que la resina se solidifique y precipite al fondo; después filtra el alcohol reutilizable y desecha el residuo ya 100% curado en la basura convencional.</p>
<h3>¿Cada cuánto tiempo debo cambiar la película FEP o ACF?</h3>
<p>Reemplaza el film cuando observes marcas profundas, deformaciones permanentes, pérdida notable de transparencia o fugas en los bordes, habitualmente cada 30 a 60 impresiones según el tamaño y fuerza de succión de las piezas.</p>
""".strip()

PILLAR_TABLES = {
    "que-materiales-se-utilizan-en-la-impresion-3d": """
<h2>Tabla comparativa de materiales de impresión 3D (FDM y Resina MSLA)</h2>
<p>Para elegir el material correcto sin desperdiciar bobinas ni atascar el hotend, consulta esta referencia técnica con las temperaturas reales de trabajo, resistencia térmica y uso recomendado:</p>
<table>
  <thead>
    <tr>
      <th>Material</th>
      <th>Tecnología</th>
      <th>Boquilla / UV</th>
      <th>Cama caliente</th>
      <th>Cerramiento</th>
      <th>Resistencia térmica (HDT)</th>
      <th>Uso ideal</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PLA / PLA+</strong></td>
      <td>FDM</td>
      <td>195–215 °C</td>
      <td>55–60 °C</td>
      <td>No</td>
      <td>~55–60 °C</td>
      <td>Principiantes, cosplay, maquetas, prototipos, decoración</td>
    </tr>
    <tr>
      <td><strong>PETG</strong></td>
      <td>FDM</td>
      <td>230–245 °C</td>
      <td>70–80 °C</td>
      <td>No</td>
      <td>~75–80 °C</td>
      <td>Piezas funcionales, exterior, soportes, moldes</td>
    </tr>
    <tr>
      <td><strong>ABS / ASA</strong></td>
      <td>FDM</td>
      <td>240–260 °C</td>
      <td>95–110 °C</td>
      <td><strong>Sí (obligatorio)</strong></td>
      <td>~95–100 °C</td>
      <td>Repuestos automotrices, carcasas, piezas al sol (ASA)</td>
    </tr>
    <tr>
      <td><strong>TPU (95A)</strong></td>
      <td>FDM</td>
      <td>215–230 °C</td>
      <td>45–60 °C</td>
      <td>No (Direct Drive)</td>
      <td>~70 °C</td>
      <td>Juntas flexibles, fundas, amortiguadores, ruedas</td>
    </tr>
    <tr>
      <td><strong>Nylon (PA12)</strong></td>
      <td>FDM / SLS</td>
      <td>255–275 °C</td>
      <td>80–100 °C</td>
      <td>Sí + secado</td>
      <td>~110–130 °C</td>
      <td>Engranajes, bisagras, piezas de alta fricción</td>
    </tr>
    <tr>
      <td><strong>Resina Estándar</strong></td>
      <td>SLA / MSLA</td>
      <td>UV 405 nm (2.0–2.5 s)</td>
      <td>25–30 °C amb.</td>
      <td>Cubierta UV</td>
      <td>~55 °C</td>
      <td>Miniaturas, figuras de colección, joyería, odontología</td>
    </tr>
    <tr>
      <td><strong>Resina ABS-Like / Tough</strong></td>
      <td>SLA / MSLA</td>
      <td>UV 405 nm (2.5–3.2 s)</td>
      <td>25–30 °C amb.</td>
      <td>Cubierta UV</td>
      <td>~65–75 °C</td>
      <td>Piezas detalladas con mayor resistencia a impactos</td>
    </tr>
  </tbody>
</table>
""".strip(),

    "como-evitar-errores-de-warping-en-impresion-3d": """
<h2>Tabla rápida de parámetros anti-warping por filamento</h2>
<p>El <strong>efecto warping</strong> aparece cuando las capas superiores se enfrían y contraen más rápido que la base, levantando las esquinas de la cama. Aplica exactamente estos valores según el polímero que estés imprimiendo:</p>
<table>
  <thead>
    <tr>
      <th>Filamento</th>
      <th>Temp. 1.ª capa</th>
      <th>Cama caliente</th>
      <th>Ventilador capas 1–3</th>
      <th>Adhesivo / Superficie</th>
      <th>Brim recomendado</th>
      <th>Cerramiento</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PLA / PLA+</strong></td>
      <td>210 °C</td>
      <td>60 °C</td>
      <td>0% (luego 100%)</td>
      <td>PEI limpio con IPA 99%</td>
      <td>5–6 mm en piezas largas</td>
      <td>Abierta</td>
    </tr>
    <tr>
      <td><strong>PETG</strong></td>
      <td>240 °C</td>
      <td>75–80 °C</td>
      <td>0% (luego 30–40%)</td>
      <td>PEI texturizado o laca 3DLAC</td>
      <td>6–8 mm</td>
      <td>Opcional (sin corrientes)</td>
    </tr>
    <tr>
      <td><strong>ABS</strong></td>
      <td>250 °C</td>
      <td>100–110 °C</td>
      <td>0% toda la pieza</td>
      <td>PEI + 3DLAC / Magigoo</td>
      <td>8–12 mm + orejas ratón</td>
      <td><strong>Obligatorio (45–55 °C)</strong></td>
    </tr>
    <tr>
      <td><strong>ASA</strong></td>
      <td>255 °C</td>
      <td>100–105 °C</td>
      <td>0–15%</td>
      <td>PEI texturizado + adhesivo</td>
      <td>8–10 mm</td>
      <td><strong>Obligatorio</strong></td>
    </tr>
    <tr>
      <td><strong>Nylon (PA)</strong></td>
      <td>265 °C</td>
      <td>85–100 °C</td>
      <td>0%</td>
      <td>Garolite G10 o Magigoo PA</td>
      <td>10–12 mm</td>
      <td><strong>Obligatorio + bobina seca</strong></td>
    </tr>
  </tbody>
</table>
""".strip(),

    "trucos-para-mejorar-la-velocidad-de-impresion-sin-perder-calidad": """
<h2>Tabla de velocidades seguras en impresoras 3D FDM (Cura y OrcaSlicer)</h2>
<p>Acelerar una <strong>impresora 3D FDM</strong> sin arruinar la calidad depende del flujo volumétrico máximo del hotend (mm³/s) y de la cinemática del equipo. Usa estos rangos de referencia probados en taller:</p>
<table>
  <thead>
    <tr>
      <th>Tipo de impresora 3D FDM</th>
      <th>Primera capa</th>
      <th>Pared exterior</th>
      <th>Pared interior / Relleno</th>
      <th>Aceleración</th>
      <th>Flujo volumétrico máx. (PLA)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cartesiana estándar</strong> (Ender 3 clásica)</td>
      <td>20–25 mm/s</td>
      <td>40–50 mm/s</td>
      <td>60–80 mm/s</td>
      <td>500–1,000 mm/s²</td>
      <td>8–11 mm³/s</td>
    </tr>
    <tr>
      <td><strong>Bed-slinger rápida</strong> (Kobra 2 Neo, Ender 3 V3)</td>
      <td>30–40 mm/s</td>
      <td>100–150 mm/s</td>
      <td>180–250 mm/s</td>
      <td>3,000–5,000 mm/s²</td>
      <td>15–18 mm³/s</td>
    </tr>
    <tr>
      <td><strong>CoreXY alta velocidad</strong> (Creality K1C, Adventurer 5M)</td>
      <td>40–60 mm/s</td>
      <td>180–250 mm/s</td>
      <td>300–500 mm/s</td>
      <td>10,000–20,000 mm/s²</td>
      <td>22–28 mm³/s</td>
    </tr>
  </tbody>
</table>
""".strip(),

    "guia-para-imprimir-en-3d-con-resina": """
<h2>Parámetros base de exposición, lavado y curado en impresión 3D MSLA</h2>
<p>Estos valores sirven como punto de partida fiable para pantallas monocromáticas 4K, 9K y 14K trabajando a <strong>0.05 mm de altura de capa</strong> con resina fotopolimérica de 405 nm:</p>
<table>
  <thead>
    <tr>
      <th>Tipo de resina UV (405 nm)</th>
      <th>Capas base (4–6 capas)</th>
      <th>Exposición normal (0.05 mm)</th>
      <th>Lavado recomendado</th>
      <th>Curado UV 360°</th>
      <th>Temperatura ideal</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Resina Estándar (gris/beige)</strong></td>
      <td>25–32 s</td>
      <td>1.8–2.5 s</td>
      <td>IPA 99% (3–5 min)</td>
      <td>2–4 min</td>
      <td>24–28 °C</td>
    </tr>
    <tr>
      <td><strong>Resina Lavable con Agua</strong></td>
      <td>28–35 s</td>
      <td>2.2–2.8 s</td>
      <td>Agua tibia (4–6 min) + secado total</td>
      <td>2–3 min</td>
      <td>24–28 °C</td>
    </tr>
    <tr>
      <td><strong>Resina ABS-Like / Tough</strong></td>
      <td>30–38 s</td>
      <td>2.4–3.2 s</td>
      <td>IPA 99% (4–6 min)</td>
      <td>4–6 min</td>
      <td>25–30 °C</td>
    </tr>
    <tr>
      <td><strong>Resina Transparente / Clear</strong></td>
      <td>30–40 s</td>
      <td>2.6–3.5 s</td>
      <td>IPA 99% limpio (3 min)</td>
      <td>2 min (evita amarilleo)</td>
      <td>25–28 °C</td>
    </tr>
  </tbody>
</table>
""".strip(),

    "proyectos-diy-con-impresoras-3d": """
<h2>Tabla de proyectos DIY útiles y rentables para imprimir en 3D</h2>
<p>Si te preguntas <strong>qué hacer con una impresora 3D en casa</strong>, esta selección reúne proyectos prácticos ordenados por material recomendado, consumo real de filamento y tiempo estimado en una impresora FDM estándar:</p>
<table>
  <thead>
    <tr>
      <th>Categoría de proyecto 3D</th>
      <th>Ejemplos concretos</th>
      <th>Material ideal</th>
      <th>Filamento aprox.</th>
      <th>Tiempo estimado</th>
      <th>Nivel</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Organización de escritorio</strong></td>
      <td>Soportes de móvil/tablet, organizadores de cables, bandejas Gridfinity</td>
      <td>PLA / PLA+</td>
      <td>45–120 g</td>
      <td>1.5–4 h</td>
      <td>Principiante</td>
    </tr>
    <tr>
      <td><strong>Hogar y cocina</strong></td>
      <td>Clips cierra-bolsas, soportes de pared, dosificadores, ganchos</td>
      <td>PETG / PLA+</td>
      <td>20–80 g</td>
      <td>45 min–3 h</td>
      <td>Principiante</td>
    </tr>
    <tr>
      <td><strong>Taller y repuestos</strong></td>
      <td>Soportes de herramientas, perillas, bisagras, cajas para electrónica</td>
      <td>PETG / ABS</td>
      <td>60–180 g</td>
      <td>2–6 h</td>
      <td>Intermedio</td>
    </tr>
    <tr>
      <td><strong>Jardinería y decoración</strong></td>
      <td>Macetas autorriego, lámparas litofanías, jarrones en modo vaso</td>
      <td>PLA Mate / PETG</td>
      <td>90–250 g</td>
      <td>3–8 h</td>
      <td>Principiante</td>
    </tr>
    <tr>
      <td><strong>Cosplay y miniaturas</strong></td>
      <td>Cascos, accesorios, figuras de rol y bustos pintables</td>
      <td>PLA+ (FDM) / Resina MSLA</td>
      <td>40–700 g</td>
      <td>4–24 h</td>
      <td>Intermedio</td>
    </tr>
  </tbody>
</table>
""".strip(),

    "guia-de-compra-para-principiantes-en-impresion-3d": """
<h2>Comparativa rápida: qué impresora 3D elegir según tu perfil</h2>
<p>Antes de comprar tu primera impresora 3D, compara la tecnología (filamento FDM frente a resina MSLA) y los modelos más fiables del mercado actual según presupuesto y curva de aprendizaje:</p>
<table>
  <thead>
    <tr>
      <th>Perfil de usuario</th>
      <th>Tecnología recomendada</th>
      <th>Modelos de referencia</th>
      <th>Presupuesto orientativo</th>
      <th>Clave decisiva</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Principiante absoluto en casa</strong></td>
      <td>FDM abierta con autonivelado</td>
      <td>Anycubic Kobra 2 Neo, Creality Ender-3 V3 SE/KE</td>
      <td>170–280 € / USD</td>
      <td>PLA sin olor, montaje en 15 min y cama PEI</td>
    </tr>
    <tr>
      <td><strong>Alta velocidad y cero ajustes</strong></td>
      <td>FDM CoreXY</td>
      <td>Flashforge Adventurer 5M, Creality K1C</td>
      <td>300–550 € / USD</td>
      <td>Hasta 600 mm/s, cámara cerrada (K1C) y ABS/PETG</td>
    </tr>
    <tr>
      <td><strong>Miniaturas, figuras y joyería</strong></td>
      <td>Resina UV MSLA 9K/14K</td>
      <td>ELEGOO Mars 4 MSLA, Anycubic Photon Mono M5s Pro</td>
      <td>220–450 € / USD</td>
      <td>Detalle de 18 µm; requiere estación Wash &amp; Cure</td>
    </tr>
    <tr>
      <td><strong>Piezas mecánicas y repuestos</strong></td>
      <td>FDM CoreXY cerrada 300 °C</td>
      <td>Creality K1C, Adventurer 5M Pro</td>
      <td>450–600 € / USD</td>
      <td>Cámara térmica contra warping en ABS/ASA/CF</td>
    </tr>
  </tbody>
</table>
""".strip(),

    "descubre-la-impresora-3d-creality-k1c-2024-innovacion-y-precision-en-impresion-3d": """
<h2>Ficha técnica oficial y veredicto: Creality K1C</h2>
<table>
  <thead>
    <tr><th>Especificación</th><th>Creality K1C</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tecnología y cinemática</strong></td><td>FDM CoreXY con cámara cerrada y filtro de carbón activo</td></tr>
    <tr><td><strong>Volumen de impresión</strong></td><td>220 × 220 × 250 mm</td></tr>
    <tr><td><strong>Velocidad / Aceleración máx.</strong></td><td>Hasta 600 mm/s · 20,000 mm/s² (Input Shaping integrado)</td></tr>
    <tr><td><strong>Hotend y boquilla</strong></td><td>Boquilla trimetálica Unicorn de cambio rápido hasta 300 °C (apta para fibra de carbono)</td></tr>
    <tr><td><strong>Nivelación y extras</strong></td><td>Autonivelado manos libres, cámara IA integrada y placa PEI flexible</td></tr>
    <tr><td><strong>Materiales compatibles</strong></td><td>PLA, Hyper PLA, PETG, TPU, ABS, ASA, PLA-CF y PETG-CF</td></tr>
  </tbody>
</table>
<table>
  <thead>
    <tr><th>Puntos fuertes (Pros)</th><th>Aspectos a considerar (Contras)</th></tr>
  </thead>
  <tbody>
    <tr><td>Cámara cerrada real para imprimir ABS/ASA y fibra de carbono sin warping</td><td>Volumen de 220 mm³ limitado para cascos de cosplay en una sola pieza</td></tr>
    <tr><td>Boquilla Unicorn anti-fugas que se sustituye con una llave en frío</td><td>Nivel sonoro alto con ventiladores auxiliares al 100% en modo rápido</td></tr>
    <tr><td>Cámara IA para detectar espagueti y supervisar impresiones a distancia</td><td>No incluye sistema multicolor nativo de serie</td></tr>
  </tbody>
</table>
""".strip(),

    "descubre-la-impresora-en-3d-anycubic-kobra-2-neo-innovacion-y-velocidad-al-maximo": """
<h2>Ficha técnica oficial y veredicto: Anycubic Kobra 2 Neo</h2>
<table>
  <thead>
    <tr><th>Especificación</th><th>Anycubic Kobra 2 Neo</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tecnología</strong></td><td>FDM Cartesiana (Bed-Slinger) con extrusor Direct Drive</td></tr>
    <tr><td><strong>Volumen de impresión</strong></td><td>220 × 220 × 250 mm</td></tr>
    <tr><td><strong>Velocidad recomendada / máx.</strong></td><td>150 mm/s recomendada · 250 mm/s máxima</td></tr>
    <tr><td><strong>Autonivelado</strong></td><td>LeviQ 2.0 automático de 25 puntos con compensación Z-Offset</td></tr>
    <tr><td><strong>Superficie y materiales</strong></td><td>Placa magnética PEI texturizada · PLA, PETG, TPU y ABS (en cerramiento)</td></tr>
  </tbody>
</table>
<table>
  <thead>
    <tr><th>Puntos fuertes (Pros)</th><th>Aspectos a considerar (Contras)</th></tr>
  </thead>
  <tbody>
    <tr><td>Excelente relación calidad-precio para iniciarse en impresión 3D FDM</td><td>Sin conectividad Wi-Fi integrada (trabaja con microSD o USB)</td></tr>
    <tr><td>Montaje modular rápido en 10–15 minutos y extrusor directo para TPU</td><td>Al ser estructura abierta, no es óptima para piezas grandes en ABS</td></tr>
  </tbody>
</table>
""".strip(),

    "elegoo-mars-4-msla-la-impresora-en-3d-ideal-para-impresiones-de-alta-precision": """
<h2>Ficha técnica oficial y veredicto: ELEGOO Mars 4 MSLA 9K</h2>
<table>
  <thead>
    <tr><th>Especificación</th><th>ELEGOO Mars 4 MSLA</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tecnología</strong></td><td>Resina UV MSLA con pantalla monocromática 7" 9K (8520 × 4320 px)</td></tr>
    <tr><td><strong>Resolución XY</strong></td><td>18 × 18 micras (ultra detalle para miniaturas y joyería)</td></tr>
    <tr><td><strong>Volumen de impresión</strong></td><td>153.36 × 77.76 × 175 mm</td></tr>
    <tr><td><strong>Fuente de luz</strong></td><td>COB + lente colimadora Fresnel de 405 nm (uniformidad &gt;92%)</td></tr>
    <tr><td><strong>Extras incluidos</strong></td><td>Plataforma grabada con láser y purificador de aire USB con carbón activo</td></tr>
  </tbody>
</table>
<table>
  <thead>
    <tr><th>Puntos fuertes (Pros)</th><th>Aspectos a considerar (Contras)</th></tr>
  </thead>
  <tbody>
    <tr><td>Resolución de 18 micras con superficies prácticamente sin líneas de capa</td><td>Requiere equipo auxiliar de lavado (IPA/agua) y curado UV</td></tr>
    <tr><td>Tamaño compacto ideal para escritorio con purificador de olor incluido</td><td>Volumen orientado a miniaturas, figuras y joyería, no a bustos gigantes</td></tr>
  </tbody>
</table>
""".strip(),

    "impresora-3d-anycubic-photon-mono-m5s-pro-la-mejor-eleccion-para-impresion-de-alta-calidad": """
<h2>Ficha técnica oficial y veredicto: Anycubic Photon Mono M5s Pro 14K</h2>
<table>
  <thead>
    <tr><th>Especificación</th><th>Anycubic Photon Mono M5s Pro</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Pantalla LCD</strong></td><td>10.1 pulgadas monocromática 14K (13312 × 5120 px)</td></tr>
    <tr><td><strong>Resolución XY</strong></td><td>16.8 × 24.8 micras</td></tr>
    <tr><td><strong>Volumen de impresión</strong></td><td>223.78 × 126.38 × 200 mm</td></tr>
    <tr><td><strong>Velocidad máxima</strong></td><td>Hasta 105 mm/h con película ACF y resina High Speed</td></tr>
    <tr><td><strong>Funciones inteligentes</strong></td><td>Calefactor y purificador de aire integrados + nivelación automática y detección de residuos</td></tr>
  </tbody>
</table>
<table>
  <thead>
    <tr><th>Puntos fuertes (Pros)</th><th>Aspectos a considerar (Contras)</th></tr>
  </thead>
  <tbody>
    <tr><td>Calefactor integrado que mantiene la resina a 25–30 °C en habitaciones frías</td><td>El film ACF de alta velocidad cuesta más de reemplazar que un FEP estándar</td></tr>
    <tr><td>Gran formato 10.1" con nivelación libre de ajustes manuales</td><td>Consumo mayor de resina por tanda al tener una cubeta VAT amplia</td></tr>
  </tbody>
</table>
""".strip(),

    "descubre-la-impresora-3d-anycubic-photon-mono-2-precision-y-eficiencia-en-un-solo-dispositivo": """
<h2>Ficha técnica oficial y veredicto: Anycubic Photon Mono 2</h2>
<table>
  <thead>
    <tr><th>Especificación</th><th>Anycubic Photon Mono 2</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Pantalla LCD</strong></td><td>6.6 pulgadas monocromática 4K+ (4096 × 2560 px) con protector antirayaduras</td></tr>
    <tr><td><strong>Resolución XY</strong></td><td>34 micras</td></tr>
    <tr><td><strong>Volumen de impresión</strong></td><td>143 × 89 × 165 mm</td></tr>
    <tr><td><strong>Fuente de luz</strong></td><td>Matriz LighTurbo mejorada de 405 nm</td></tr>
    <tr><td><strong>Ideal para</strong></td><td>Primer equipo económico de resina para miniaturas, prototipos y aprendizaje</td></tr>
  </tbody>
</table>
<table>
  <thead>
    <tr><th>Puntos fuertes (Pros)</th><th>Aspectos a considerar (Contras)</th></tr>
  </thead>
  <tbody>
    <tr><td>Muy asequible y sencilla de calibrar para quienes pasan de FDM a resina</td><td>Resolución 4K+ superada por modelos 9K/14K en micro-joyería extrema</td></tr>
    <tr><td>Incluye protector de pantalla preinstalado frente a derrames accidentales</td><td>Nivelación manual clásica con 4 tornillos Allen</td></tr>
  </tbody>
</table>
""".strip(),

    "descubre-la-impresora-3d-flashforge-adventurer-5m-innovacion-y-velocidad-en-impresion-3d": """
<h2>Ficha técnica oficial y veredicto: Flashforge Adventurer 5M CoreXY</h2>
<table>
  <thead>
    <tr><th>Especificación</th><th>Flashforge Adventurer 5M</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tecnología y estructura</strong></td><td>FDM CoreXY totalmente metálica (abierta; cerramiento en versión 5M Pro)</td></tr>
    <tr><td><strong>Volumen de impresión</strong></td><td>220 × 220 × 220 mm</td></tr>
    <tr><td><strong>Velocidad / Aceleración máx.</strong></td><td>Hasta 600 mm/s · 20,000 mm/s²</td></tr>
    <tr><td><strong>Sistema de boquillas</strong></td><td>Cambio rápido sin herramientas en 3 segundos (0.25 / 0.4 / 0.6 / 0.8 mm hasta 280 °C)</td></tr>
    <tr><td><strong>Nivelación</strong></td><td>Autonivelado completo en 1 clic con sensor de presión en cama PEI</td></tr>
  </tbody>
</table>
<table>
  <thead>
    <tr><th>Puntos fuertes (Pros)</th><th>Aspectos a considerar (Contras)</th></tr>
  </thead>
  <tbody>
    <tr><td>Cambio de boquilla en 3 segundos: pasa de 0.25 mm a 0.6 mm sin llaves</td><td>La versión base 5M no trae paneles cerrados ni filtro HEPA (sí el modelo Pro)</td></tr>
    <tr><td>Estructura CoreXY rígida con excelente primera capa automática</td><td>Las boquillas propietarias tienen un coste ligeramente mayor que las MK8 genéricas</td></tr>
  </tbody>
</table>
""".strip(),
}

# =============================================================================
# 4. CONTEXTUAL INTERNAL LINKING RULES (FIRST MATCH INSIDE <p> TAGS)
# =============================================================================

INTERNAL_LINK_RULES = [
    # (regex pattern, target_url, anchor_priority)
    (r"\b(efecto\s+warping|warping)\b", "/tutoriales/como-evitar-errores-de-warping-en-impresion-3d/"),
    (r"\b(boquilla\s+obstruida|atascos?\s+de\s+boquilla|obstrucci[oó]n\s+de\s+la\s+boquilla)\b", "/problemas-y-soluciones/que-hacer-si-la-boquilla-de-la-impresora-3d-se-obstruye/"),
    (r"\b(nivelar\s+la\s+cama|nivelaci[oó]n\s+de\s+(?:la\s+)?cama)\b", "/tutoriales/como-nivelar-correctamente-la-cama-de-impresion-paso-a-paso/"),
    (r"\b(resina\s+vs\.?\s+filamento|impresoras?\s+3D\s+de\s+resina|impresi[oó]n\s+3D\s+(?:en|con)\s+resina)\b", "/tutoriales/guia-para-imprimir-en-3d-con-resina/"),
    (r"\b(filamento\s+flexible|filamentos?\s+flexibles|TPU)\b", "/consejos/trucos-para-imprimir-en-3d-con-filamento-flexible/"),
    (r"\b(stringing|hilos\s+entre\s+piezas|retracci[oó]n)\b", "/trucos/como-reducir-el-stringing-en-tus-modelos-impresos/"),
    (r"\b(UltiMaker\s+Cura|software\s+slicer|laminador(?:es)?|slicers?)\b", "/tutoriales/tutorial-para-configurar-el-slicer-y-obtener-mejores-resultados/"),
    (r"\b(adherencia\s+(?:en\s+la\s+|a\s+la\s+)cama|primera\s+capa)\b", "/consejos/consejos-para-mejorar-la-adherencia-en-la-cama-de-impresion/"),
    (r"\b(mantenimiento\s+preventivo|mantenimiento\s+b[aá]sico|mantenimiento\s+regular)\b", "/mantenimiento/cada-cuanto-debes-hacer-mantenimiento-preventivo-a-tu-impresora-3d/"),
    (r"\b(materiales\s+(?:de|para)\s+(?:la\s+)?impresi[oó]n\s+3D|PLA\s+y\s+ABS|PLA,\s*PETG)\b", "/principios-basicos/que-materiales-se-utilizan-en-la-impresion-3d/"),
    (r"\b(capas\s+desplazadas|desplazamiento\s+de\s+capas)\b", "/problemas-y-soluciones/impresion-3d-con-capas-desplazadas-como-corregir/"),
    (r"\b(velocidad\s+de\s+impresi[oó]n)\b", "/consejos/trucos-para-mejorar-la-velocidad-de-impresion-sin-perder-calidad/"),
    (r"\b(humedad\s+(?:en\s+los?\s+|del\s+)filamento|almacenar\s+(?:los?\s+)?filamentos?)\b", "/consejos/consejos-para-almacenar-correctamente-los-filamentos/"),
    (r"\b(gu[ií]as?\s+de\s+compra|elegir\s+(?:tu\s+primera\s+|una\s+)impresora\s+3D)\b", "/principios-basicos/guia-de-compra-para-principiantes-en-impresion-3d/"),
    (r"\b(calibraci[oó]n\s+de\s+(?:la\s+)?impresora|calibrar\s+tu\s+impresora)\b", "/tutoriales/guia-completa-sobre-la-calibracion-de-impresoras-3d/"),
    (r"\b(piezas?\s+funcionales?|piezas?\s+mec[aá]nicas?)\b", "/guias/impresoras-3d-ideales-para-imprimir-piezas-funcionales/"),
    (r"\b(impresoras?\s+3D\s+FDM)\b", "/guias/"),
    (r"\b(mantenimiento)\b", "/mantenimiento/"),
    (r"\b(problemas\s+comunes|fallos\s+de\s+impresi[oó]n)\b", "/problemas-y-soluciones/"),
    (r"\b(tutoriales)\b", "/tutoriales/"),
    (r"\b(principios\s+b[aá]sicos|fabricaci[oó]n\s+aditiva)\b", "/principios-basicos/"),
    (r"\b(rese[ñn]as)\b", "/resenas/"),
]

# =============================================================================
# 5. HELPER FUNCTIONS
# =============================================================================

def resolve_post_disposition(post: dict) -> tuple[str, str | None]:
    """
    Returns ("keep", new_category) or ("redirect", destination_url).
    """
    slug = post["slug"]
    cat = post["category"]

    if slug in EXPLICIT_REDIRECTS:
        return ("redirect", EXPLICIT_REDIRECTS[slug])

    for prefix, kept_slug, dest_url in CLUSTER_RULES:
        if slug.startswith(prefix):
            if kept_slug is not None and slug == kept_slug:
                new_cat = "tutoriales" if cat == "tutoriales-2" else cat
                return ("keep", new_cat)
            return ("redirect", dest_url)

    new_cat = "tutoriales" if cat == "tutoriales-2" else cat
    return ("keep", new_cat)


def clean_ai_title(raw: str) -> str:
    t = raw.strip()
    # Remove leading fluff prefixes
    prefixes = [
        r"^Gu[ií]a\s+Definitiva\s*:\s*",
        r"^Gu[ií]a\s+Completa\s*(?:sobre|de|para)?\s*:\s*",
        r"^Gu[ií]a\s+Pr[aá]ctica\s*:\s*",
        r"^Gu[ií]a\s+Esencial\s*:\s*",
        r"^Gu[ií]a\s+Paso\s+a\s+Paso\s*:\s*",
        r"^Soluciones?\s+Efectivas?\s*:\s*",
        r"^Soluci[oó]n\s+Eficaz\s*:\s*",
        r"^Soluci[oó]n\s+Definitiva\s*:\s*",
        r"^Descubre\s+(?:los\s+Mejores\s+|las\s+Mejores\s+|las\s+Principales\s+|la\s+Impresora\s+(?:en\s+)?3D\s+)?",
        r"^Explorando\s+el\s+",
        r"^Explorando\s+la\s+",
    ]
    for pat in prefixes:
        t = re.sub(pat, "", t, flags=re.I)

    # Remove trailing fluff suffixes
    suffixes = [
        r"\s*\|\s*(?:Consejos\s+y\s+Trucos|Gu[ií]a\s+(?:Esencial|Pr[aá]ctica|Completa)|Exploraci[oó]n\s+Completa|Consejos\s+Expertos)\s*$",
        r"\s*[:–—-]\s*Gu[ií]a\s+(?:Completa(?:\s+y\s+Actualizada|\s+para\s+Principiantes|\s+SEO)?|Definitiva|Pr[aá]ctica|Paso\s+a\s+Paso|de\s+Compra\s+Actualizada|Comparativa)\s*$",
        r"\s*[:–—-]\s*Una\s+Gu[ií]a\s+Completa\s*$",
        r"\s*[:–—-]\s*Consejos\s+(?:y\s+Trucos|y\s+Soluciones|Pr[aá]cticos|Efectivos|y\s+T[eé]cnicas|y\s+Recomendaciones)\s*$",
        r"\s*[:–—-]\s*Soluciones?\s+Efectivas?\s*$",
        r"\s*[:–—-]\s*Tutorial\s+Completo\s*$",
        r"\s*[:–—-]\s*Innovaci[oó]n\s+y\s+(?:Aplicaciones|Eficiencia)\s*$",
        r"\s*[:–—-]\s*Innovaciones?\s+y\s+Aplicaciones\s*$",
        r"\s*[:–—-]\s*Mejora\s+tus\s+Resultados\s+Hoy\s*$",
    ]
    for pat in suffixes:
        t = re.sub(pat, "", t, flags=re.I)

    t = re.sub(r"\s{2,}", " ", t).strip(" :-–—|")
    if t and t[0].islower():
        t = t[0].upper() + t[1:]
    return t


def build_seo_title(clean_title: str, max_len: int = 55) -> str:
    if len(clean_title) <= max_len:
        return clean_title
    # Try splitting at colon or dash if left part is informative (>= 28 chars)
    for sep in [": ", " — ", " - ", " | "]:
        if sep in clean_title:
            left = clean_title.split(sep, 1)[0].strip()
            if 24 <= len(left) <= max_len:
                return left
    # Trim cleanly at word boundary
    cut = clean_title[: max_len + 1]
    last_space = cut.rfind(" ")
    if last_space >= 25:
        cut = cut[:last_space]
    else:
        cut = clean_title[:max_len]
    cut = cut.rstrip(" ,;:-–—¿?¡!")
    # Avoid dangling prepositions/articles at the end
    dangling = {"de", "en", "para", "con", "sin", "por", "el", "la", "los", "las", "un", "una", "tu", "tus", "y", "o", "a", "del", "al", "que", "su", "sus"}
    words = cut.split()
    while len(words) > 3 and words[-1].lower().strip(":,;") in dangling:
        words.pop()
    return " ".join(words).rstrip(" ,;:-–—")


def disambiguate_2d_headings(slug: str, html_content: str) -> str:
    if slug == "trucos-para-mejorar-la-velocidad-de-impresion-sin-perder-calidad":
        replacements = [
            ("Optimización de la Velocidad de Impresión", "Optimización de la Velocidad en Impresión 3D FDM"),
            ("Optimizando la Velocidad de Impresión", "Ajustando la Velocidad de Extrusión en Impresoras 3D"),
            ("Ajustes en la Resolución de Capa", "Altura de Capa y Velocidad en Impresión 3D FDM"),
            ("Usar Software de Segmentación Adecuado", "Configuración de Velocidad en Slicers 3D (Cura y OrcaSlicer)"),
            ("Optimización de Slicers: Secretos para Impresiones Rápidas y Detalladas", "Perfiles de Slicer 3D para Imprimir Rápido sin Perder Calidad"),
            ("Selección de Materiales: Cómo Influyen en la Velocidad y Calidad de Impresión", "Filamentos 3D de Alta Velocidad (Hyper PLA y PETG)"),
            ("Sistemas de Refrigeración Optimizados", "Refrigeración de Capa en Impresoras 3D de Alta Velocidad"),
        ]
        for old, new in replacements:
            html_content = html_content.replace(old, new)
    elif slug == "proyectos-diy-con-impresoras-3d":
        replacements = [
            ("Herramientas clave para el proceso de impresión", "Herramientas clave para proyectos de impresión 3D"),
            ("Preparación del Archivo para la Impresión", "Preparación del archivo STL en el Slicer 3D"),
            ("Optimización del Diseño para Impresión", "Optimización del diseño STL para impresión 3D"),
            ("Elegir el Material Adecuado", "Elegir el filamento 3D adecuado (PLA, PETG o TPU)"),
        ]
        for old, new in replacements:
            html_content = html_content.replace(old, new)
    return html_content


def inject_table_after_first_section(html_content: str, table_html: str) -> str:
    # Insert before the 2nd <h2> if present, else append at end
    h2s = list(re.finditer(r"<h2[^>]*>", html_content, flags=re.I))
    if len(h2s) >= 2:
        idx = h2s[1].start()
        return html_content[:idx] + "\n" + table_html + "\n\n" + html_content[idx:]
    return html_content + "\n\n" + table_html


def inject_contextual_links(html_content: str, current_url: str, valid_urls: set[str], max_links: int = 4) -> str:
    """
    Inject up to max_links contextual <a href="..."> links inside <p> paragraphs,
    max 1 link per paragraph, max 1 link per target URL, never self-linking or nesting tags.
    """
    used_targets = {current_url}
    links_added = 0

    def process_paragraph(match: re.Match) -> str:
        nonlocal links_added
        full_p = match.group(0)
        if links_added >= max_links:
            return full_p
        # Skip paragraphs that already have an anchor tag
        if re.search(r"<a\b", full_p, flags=re.I):
            return full_p

        open_tag = match.group(1)
        inner = match.group(2)
        close_tag = match.group(3)

        # Split inner HTML into tags and text nodes so we never touch HTML tags/attributes
        parts = re.split(r"(<[^>]+>)", inner)
        for pattern, target_url in INTERNAL_LINK_RULES:
            if target_url in used_targets or target_url not in valid_urls:
                continue
            regex = re.compile(pattern, flags=re.I)
            replaced = False
            for i in range(0, len(parts), 2):
                if not parts[i]:
                    continue
                m = regex.search(parts[i])
                if m:
                    matched_text = m.group(0)
                    link_tag = f'<a href="{target_url}">{matched_text}</a>'
                    parts[i] = parts[i][: m.start()] + link_tag + parts[i][m.end() :]
                    used_targets.add(target_url)
                    links_added += 1
                    replaced = True
                    break
            if replaced:
                break

        return f"{open_tag}{''.join(parts)}{close_tag}"

    updated = re.sub(
        r"(<p[^>]*>)([\s\S]*?)(</p>)",
        process_paragraph,
        html_content,
        flags=re.I,
    )

    # Guarantee at least 2 contextual links on every article by adding a clean contextual sentence
    # inside the last paragraph if an article had very generic wording
    if links_added < 2:
        fallback_target = "/guias/" if "/guias/" not in used_targets else "/tutoriales/"
        fallback_label = "guías de compra de impresoras 3D" if fallback_target == "/guias/" else "tutoriales de calibración 3D"
        p_matches = list(re.finditer(r"</p>", updated, flags=re.I))
        if p_matches:
            last_p = p_matches[-1]
            note = f' También puedes consultar nuestras <a href="{fallback_target}">{fallback_label}</a> para profundizar en este tema.'
            updated = updated[: last_p.start()] + note + updated[last_p.start() :]
            links_added += 1

    return updated


def main():
    with open(POSTS_PATH, "r", encoding="utf-8") as f:
        posts = json.load(f)
    with open(CATS_PATH, "r", encoding="utf-8") as f:
        categories = json.load(f)

    # 1. Remove tutoriales-2 from categories
    clean_categories = [c for c in categories if c["slug"] != "tutoriales-2"]
    cat_name_map = {c["slug"]: c["name"] for c in clean_categories}

    surviving_posts = []
    redirect_pairs: dict[str, str] = {}  # old_path_with_slash -> dest_path_with_slash

    for post in posts:
        old_cat = post["category"]
        old_slug = post["slug"]
        old_path = f"/{old_cat}/{old_slug}/"

        action, target = resolve_post_disposition(post)
        if action == "redirect":
            assert target is not None
            redirect_pairs[old_path] = target
            continue

        # Surviving post
        new_cat = target
        assert new_cat in cat_name_map, f"Unknown category: {new_cat}"

        # If category changed (tutoriales-2 -> tutoriales), register 301 redirect!
        new_path = f"/{new_cat}/{old_slug}/"
        if old_path != new_path:
            redirect_pairs[old_path] = new_path

        post["category"] = new_cat
        post["categoryName"] = cat_name_map[new_cat]
        post["categories"] = [{"slug": new_cat, "name": cat_name_map[new_cat]}]

        # Clean SLA content if it's the consolidated SLA cleaning guide
        if old_slug == "como-limpiar-residuos-de-resina-en-impresoras-sla-en-impresoras-portatiles-de-formato-pequeno":
            post["content"] = SLA_CLEAN_CONTENT
            post["modified"] = ENRICHED_DATE

        # Disambiguate 2D headings
        if old_slug in ("trucos-para-mejorar-la-velocidad-de-impresion-sin-perder-calidad", "proyectos-diy-con-impresoras-3d"):
            post["content"] = disambiguate_2d_headings(old_slug, post["content"])
            post["modified"] = ENRICHED_DATE

        # Inject technical HTML tables on pillar & review guides
        if old_slug in PILLAR_TABLES and "<table" not in post["content"].lower():
            post["content"] = inject_table_after_first_section(post["content"], PILLAR_TABLES[old_slug])
            post["modified"] = ENRICHED_DATE

        # Titles & SEO titles
        if old_slug in HAND_TUNED_META:
            post["title"] = HAND_TUNED_META[old_slug]["title"]
            post["seoTitle"] = HAND_TUNED_META[old_slug]["seoTitle"]
            post["excerpt"] = HAND_TUNED_META[old_slug]["excerpt"]
            post["modified"] = ENRICHED_DATE
        else:
            cleaned = clean_ai_title(post["title"])
            post["title"] = cleaned
            post["seoTitle"] = build_seo_title(cleaned, max_len=55)

        # Clean any stale inlineRelated pointing to retired URLs
        if post.get("inlineRelated"):
            cleaned_inline = []
            seen_u = set()
            for item in post["inlineRelated"]:
                u = item.get("url", "")
                if u in redirect_pairs:
                    u = redirect_pairs[u]
                if u != new_path and u not in seen_u:
                    seen_u.add(u)
                    cleaned_inline.append({"url": u, "title": clean_ai_title(item.get("title", ""))})
            post["inlineRelated"] = cleaned_inline

        # Recompute readTime
        words = len(re.sub(r"<[^>]+>", " ", post["content"]).split())
        post["readTime"] = f"{max(4, round(words / 200))} min"

        surviving_posts.append(post)

    # 2. Verify all surviving URLs and resolve any accidental redirect chain
    surviving_urls = {f"/{p['category']}/{p['slug']}/" for p in surviving_posts}
    category_urls = {f"/{c['slug']}/" for c in clean_categories}
    valid_urls = surviving_urls | category_urls | {"/", "/hola-hablamos/", "/aviso-legal/", "/politica-privacidad/", "/politica-de-cookies/"}

    # Flatten any 2-hop chains if present
    for src in list(redirect_pairs.keys()):
        dest = redirect_pairs[src]
        hops = 0
        while dest in redirect_pairs and hops < 5:
            dest = redirect_pairs[dest]
            hops += 1
        redirect_pairs[src] = dest

    # Assertions: ZERO loops & ZERO broken/chained destinations
    for src, dest in redirect_pairs.items():
        assert src not in surviving_urls, f"REDIRECT LOOP: surviving URL {src} is in redirect sources!"
        assert dest in valid_urls, f"BROKEN REDIRECT TARGET: {src} -> {dest} is not a valid surviving URL!"
        assert dest not in redirect_pairs, f"REDIRECT CHAIN: {src} -> {dest} is still a redirect source!"

    # Also update inlineRelated in surviving posts now that surviving_urls is final
    for p in surviving_posts:
        if p.get("inlineRelated"):
            p["inlineRelated"] = [
                item for item in p["inlineRelated"]
                if item["url"] in surviving_urls and item["url"] != f"/{p['category']}/{p['slug']}/"
            ]

    # 3. Inject contextual internal <a href> links inside <p> tags of all surviving posts
    total_inline_links = 0
    for p in surviving_posts:
        cur_url = f"/{p['category']}/{p['slug']}/"
        p["content"] = inject_contextual_links(p["content"], cur_url, valid_urls, max_links=4)
        cnt = len(re.findall(r'<a\s+href="/[^"]+"', p["content"], flags=re.I))
        assert cnt >= 1, f"Post {p['slug']} ended up with 0 contextual internal links!"
        total_inline_links += cnt

    # 4. Assert SEO quality invariants on all surviving posts
    for p in surviving_posts:
        assert len(p["seoTitle"]) <= 56, f"seoTitle too long ({len(p['seoTitle'])}c): {p['seoTitle']}"
        img_fn = p.get("featuredImageUrl", "").split("/")[-1].split("?")[0]
        assert img_fn and os.path.exists(os.path.join(IMAGES_DIR, img_fn)), f"Missing image for {p['slug']}: {img_fn}"
        s = (p["slug"] + " " + p["title"]).lower()
        if ("resina" in s or "sla" in s) and "vs" not in s and p["slug"] != "que-materiales-se-utilizan-en-la-impresion-3d":
            for bad in ["filamento", "extrusor", "boquilla", "cama-caliente", "eje-x", "petg", "pla "]:
                assert bad not in s, f"Contradictory post survived: {p['slug']} ({bad})"

    # 5. Update category counts
    cat_counts = Counter(p["category"] for p in surviving_posts)
    for c in clean_categories:
        c["count"] = cat_counts.get(c["slug"], 0)
    # Sort categories by count descending (keeping guias first)
    clean_categories.sort(key=lambda c: (-c["count"], c["slug"]))

    # 6. Build redirects JSON array (with both trailing slash and non-trailing slash)
    redirects_list = []
    for src, dest in sorted(redirect_pairs.items()):
        no_slash = src.rstrip("/")
        redirects_list.append({"source": src, "destination": dest, "permanent": True})
        redirects_list.append({"source": no_slash, "destination": dest, "permanent": True})

    # 7. Rebuild public/search-index.json
    search_index = [
        {
            "t": p["title"],
            "s": p["slug"],
            "c": p["category"],
            "n": p["categoryName"],
            "r": p["readTime"],
        }
        for p in surviving_posts
    ]

    # 8. Write all outputs
    with open(POSTS_PATH, "w", encoding="utf-8") as f:
        json.dump(surviving_posts, f, ensure_ascii=False, indent=2)
    with open(CATS_PATH, "w", encoding="utf-8") as f:
        json.dump(clean_categories, f, ensure_ascii=False, indent=2)
    with open(SEARCH_INDEX_PATH, "w", encoding="utf-8") as f:
        json.dump(search_index, f, ensure_ascii=False)
    with open(REDIRECTS_PATH, "w", encoding="utf-8") as f:
        json.dump(redirects_list, f, ensure_ascii=False, indent=2)

    print(f"SUCCESS: Consolidated {len(posts)} -> {len(surviving_posts)} posts across {len(clean_categories)} categories.")
    print("Category counts:", [(c["slug"], c["count"]) for c in clean_categories])
    print(f"Unique 1-hop redirects: {len(redirect_pairs)} ({len(redirects_list)} rules incl. non-trailing-slash).")
    print(f"Total contextual internal links injected: {total_inline_links} (avg {total_inline_links/len(surviving_posts):.1f}/post).")
    print(f"Max seoTitle length: {max(len(p['seoTitle']) for p in surviving_posts)} chars.")


if __name__ == "__main__":
    main()
