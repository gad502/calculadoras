# Tarea diaria: agregar calculadoras nuevas

Sitio: https://gad502.github.io/calculadoras/ (GitHub Pages, rama main, raíz). Idioma: español.
Generador: `build.js` (en la raíz del repo) (Node). Se ejecuta con `OUT_DIR=. SITE_URL=https://gad502.github.io/calculadoras node build.js` y escribe las páginas directamente en la raíz del repo (OUT_DIR=.), junto a index.html, sitemap.xml y robots.txt.

## Reglas
1. Agrega entre 3 y 5 calculadoras por día, no más (Google castiga páginas masivas casi iguales). Cada una con texto explicativo PROPIO y distinto, mínimo 120 palabras, y con "fuente".
2. Solo fórmulas confirmadas en una fuente oficial o muy conocida (ley, SAT, SUNAT, DIAN, AFIP, Agencia Tributaria, IGSS). Verifica con búsqueda web. Si hay duda, NO la publiques y anótala en la sección "Descartadas".
3. Antes de publicar, agrega una prueba en build.js con un ejemplo conocido; el build debe imprimir OK en todas. Si alguna dice FALLA, no publiques.
4. No inventes tasas ni cifras. Mantén los años de UMA, SMMLV, etc. al día solo con fuente.
5. Mantén sitemap.xml y la portada (index.html) actualizados (lo hace build.js).
6. Haz commit directo a main con el mensaje "Agrega calculadoras: <nombres>". Si no puedes escribir en main, abre un pull request.
7. Al final, anota en la sección "Hecho" qué publicaste.

## Cola (en este orden)
- finiquito-liquidacion-mexico (verificar LFT)
- vacaciones-mexico (LFT reforma 2023: 12 días el año 1, +2 por año hasta 20)
- prima-vacacional-mexico (25 %)
- ptu-mexico (reparto de utilidades, 10 %)
- vacaciones-guatemala (15 días hábiles)
- indemnizacion-guatemala (verificar Código de Trabajo art. 82)
- cesantias-colombia, prima-servicios-colombia, vacaciones-colombia
- iva-mexico (16 %), iva-espana (21 %), iva-colombia (19 %), iva-argentina (21 %)
- calculadora-de-edad, calculadora-de-dias-entre-fechas, calculadora-de-propina
- conversor de porcentaje a fracción, calculadora-de-promedio, calculadora-de-ahorro-meta

## Descartadas (sin fórmula confirmada)
indemnización Guatemala (art. 82, sin texto oficial confirmado), ISR Guatemala, ISR México, IRPF España, jubilaciones, paro España, recargo nocturno Colombia, retención de IVA.

## Hecho
(la tarea anota aquí cada día)
- 2026-12-14: vacaciones-mexico (LFT art. 76), prima-vacacional-mexico (LFT art. 80, 25 %), ptu-mexico (10 %, mitad días/mitad salarios, tope art. 127 VIII), vacaciones-guatemala (Código de Trabajo art. 130, 15 días hábiles). Pendiente en cola: finiquito-liquidacion-mexico (no se pudo confirmar el texto oficial completo; se intenta otro día).
- 2026-12-15: iva-mexico (LIVA art. 1, 16 %), iva-espana (AEAT, Ley 37/1992 arts. 90-91: 21/10/4 %), calculadora-de-propina, calculadora-de-ahorro-meta, calculadora-de-promedio (las tres últimas, matemática pura). Descartada hoy: indemnizacion-guatemala (no se pudo confirmar el texto oficial del art. 82 ni la base salarial; solo fuentes comerciales). Pendiente: finiquito-liquidacion-mexico, iva-colombia, iva-argentina, edad/días entre fechas (requieren campos de fecha, que build.js aún no soporta).
- 2026-12-16: iva-colombia (ET art. 468, 19 %), iva-argentina (Ley 23.349 art. 28: 21/10,5/27 %), cesantias-colombia (CST art. 249, intereses 12 % Ley 52/1975), prima-servicios-colombia (CST art. 306), vacaciones-colombia (CST art. 186). Pendiente: finiquito-liquidacion-mexico (sin texto oficial confirmado), edad/días entre fechas (requieren campos de fecha), conversor porcentaje a fracción.
- 2026-12-18: calculadora-de-edad, calculadora-de-dias-entre-fechas (ambas con campos de fecha: build.js ahora soporta campos tipo 'fecha' y resultados de texto 't' / enteros 'e'), porcentaje-a-fraccion (matemática pura). Pendiente en cola: finiquito-liquidacion-mexico (solo se confirmó vía fuentes secundarias la prima de antigüedad, art. 162: 12 días por año; sin texto oficial completo ni topes; sigue sin publicar). La cola original queda agotada salvo ese punto.
- 2026-12-19: la cola original estaba agotada; se amplió con IVA de otros países. Publicadas: iva-chile (DL 825 art. 14, 19 %, SII), itbms-panama (Código Fiscal art. 1057-V, 7 %, DGI), iva-uruguay (DGI: 22 % básica / 10 % mínima). Descartada: iva-costa-rica (13 % según Ley 9635 art. 10, pero un texto de la ley muestra un calendario con 14 % desde julio 2026 que no se pudo aclarar con fuente oficial). Ideas para la cola: iva-ecuador, iva-paraguay, iva-bolivia, iva-republica-dominicana (ITBIS), iva-honduras (ISV), iva-el-salvador, iva-nicaragua (verificar cada tasa en fuente oficial); finiquito-liquidacion-mexico sigue pendiente.
- 2026-12-19 (monetización): se agregaron acerca-de, privacidad y contacto (enlazadas en el pie de todas las páginas). Para activar AdSense: ejecutar el build con ADSENSE_ID=ca-pub-XXXX (inserta el script y genera ads.txt). Sin ese ID no se muestran anuncios. Pendiente del dueño: crear cuenta AdSense, y preferible dominio propio.
- 2026-12-20: iva-el-salvador (Ley de IVA art. 54, 13 %, Ministerio de Hacienda), itbis-republica-dominicana (DGII, Ley 253-12 art. 23, 18 %), iva-bolivia (Ley 843 art. 15, texto ordenado SIN, 13 %), iva-ecuador (SRI, circular NAC-DGECCGC25-00000006, 15 % vigente mientras no haya nuevo decreto). Descartadas hoy: iva-honduras (ISV 15 % general confirmado, pero hay conflicto sobre qué productos van al 18 % —cerveza vs. solo cigarrillos— sin texto oficial SAR), iva-paraguay (10 %/5 %, pero las listas de bienes al 5 % difieren entre fuentes y no se confirmó el texto oficial). Pendiente: finiquito-liquidacion-mexico; ideas: iva-nicaragua, iva-costa-rica (aclarar 13 % vs. calendario).
- 2026-12-21: variacion-porcentual, conversor-de-temperatura (BIPM: 0 °C = 273,15 K), area-y-perimetro-figuras (matemática pura, 3 publicadas). Descartadas hoy: iva-nicaragua (15 % según fuentes secundarias, pero no se pudo abrir texto oficial; además hay duda si rige Ley 453 o Ley 822), iva-venezuela (16 % pero sin decreto vigente confirmado y fuentes con discrepancias), iva-portugal (23 % continente, art. 18 CIVA; el Portal das Finanças no es accesible desde el entorno, no se pudo verificar). Pendiente: finiquito-liquidacion-mexico; ideas: iva-portugal/otros UE con la tabla oficial de la Comisión Europea, asignación familiar Perú, prima de antigüedad México (art. 162 LFT) si se confirma texto oficial.
- 2026-12-22: conversor-de-longitud (BIPM/acuerdo de 1959: 1 in = 25,4 mm, 1 mi = 1609,344 m), conversor-de-masa-peso (1 lb = 0,45359237 kg), mcd-y-mcm (Euclides), velocidad-distancia-tiempo (cinemática). Descartadas hoy: iva-portugal/otros UE (taxation-customs.ec.europa.eu no resuelve desde el entorno; solo fuentes comerciales), asignacion-familiar-peru (10 % de la RMV por Ley 25129, pero la RMV vigente S/ 1,130 vs. S/ 1,230 desde oct-2026 solo aparece en sitios de terceros; gob.pe no accesible). Pendiente: finiquito-liquidacion-mexico. Nota: los dominios ec.europa.eu y gob.pe deben permitirse en la red del entorno para verificar fuentes oficiales.
- 2026-12-23: conversor-de-volumen (galón US = 231 in³ = 3,785411784 L exactos, derivado de la pulgada de 1959; NIST HB 44 App. C), conversor-de-area (acre = 4840 yd² = 4046,8564224 m²; ha = 10 000 m²), calculadora-de-imc (OMS: <18,5 / 18,5–24,9 / ≥25 / ≥30). Nota: nist.gov no resuelve desde el entorno; los factores se verificaron por búsqueda y derivación de las definiciones exactas. Pendiente: finiquito-liquidacion-mexico. No se descartó ninguna calculadora hoy.
- 2026-12-24: conversor-de-velocidad (nudo = 1852/3600 m/s, milla = 1609,344 m → 1 mph = 0,44704 m/s), conversor-de-presion (atm = 101 325 Pa, bar = 10⁵ Pa, psi = 6894,757 Pa derivado de la libra y g estándar), consumo-de-combustible-l100km-mpg (235,215 = 100/1,609344 × 3,785411784), ecuacion-de-segundo-grado (fórmula general y discriminante). Ninguna descartada hoy. Pendiente: finiquito-liquidacion-mexico. Ideas: conversor de energía/potencia, conversor de tiempo, regla de interés, propiedades de triángulos.
- 2026-12-25: conversor-de-energia (cal termoquímica = 4,184 J exactos, NIST; 1 kWh = 3,6 MJ; BTU IT = 1055,05585262 J), conversor-de-potencia (hp = 745,699872 W; CV = 735,49875 W), conversor-de-tiempo (BIPM: min/h/día), teorema-de-pitagoras (Euclides I.47). Ninguna descartada hoy. Cola original agotada; pendiente: finiquito-liquidacion-mexico. Ideas: propiedades de triángulos (Herón), regla de interés, conversor de datos digitales.
