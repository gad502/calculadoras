// Fábrica de calculadoras: genera un sitio estático (HTML puro, sin dependencias).
// Uso: node build.js  -> escribe en ../sitio
const fs = require('fs');
const path = require('path');
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(__dirname, '..', 'sitio');
const ADSENSE = process.env.ADSENSE_ID || ''; // ej. ca-pub-1234567890123456 (vacío = sin anuncios)
const BASE = process.env.SITE_URL || ''; // ej. https://usuario.github.io/calculadoras

const P = {
  GT: { n: 'Guatemala', m: 'Q', loc: 'es-GT' },
  MX: { n: 'México', m: '$', loc: 'es-MX', cod: 'MXN' },
  PE: { n: 'Perú', m: 'S/', loc: 'es-PE' },
  ES: { n: 'España', m: '€', loc: 'es-ES' },
  AR: { n: 'Argentina', m: '$', loc: 'es-AR' },
  CO: { n: 'Colombia', m: '$', loc: 'es-CO' },
  CL: { n: 'Chile', m: '$', loc: 'es-CL' },
  PA: { n: 'Panamá', m: 'B/.', loc: 'es-PA' },
  UY: { n: 'Uruguay', m: '$', loc: 'es-UY' },
  SV: { n: 'El Salvador', m: 'US$', loc: 'es-SV' },
  DO: { n: 'República Dominicana', m: 'RD$', loc: 'es-DO' },
  BO: { n: 'Bolivia', m: 'Bs', loc: 'es-BO' },
  EC: { n: 'Ecuador', m: 'US$', loc: 'es-EC' },
  XX: { n: 'Todos los países', m: '', loc: 'es-ES' },
};

// Cada calculadora: campos + fn(v) -> [[etiqueta, valor, tipo]] ; tipo 'm' dinero, 'n' número, 'p' porcentaje
const C = [
  {
    slug: 'aguinaldo-guatemala', pais: 'GT', titulo: 'Calculadora de aguinaldo Guatemala 2026',
    desc: 'Calcula tu aguinaldo en Guatemala: un mes de salario, proporcional a los días trabajados.',
    campos: [['salario', 'Salario ordinario mensual promedio (últimos 12 meses)', 4002.28], ['dias', 'Días laborados del 1 de diciembre al 30 de noviembre (máx. 365)', 365]],
    fn: v => { const a = v.salario * Math.min(v.dias, 365) / 365; return [['Aguinaldo a recibir', a, 'm'], ['Equivale a meses de salario', Math.min(v.dias, 365) / 365, 'n']]; },
    texto: '<p>El aguinaldo en Guatemala equivale a un mes de salario por un año completo trabajado, calculado sobre el promedio de lo ganado en los últimos 12 meses. Si no completaste el año, se paga en proporción a los días laborados entre el 1 de diciembre del año anterior y el 30 de noviembre.</p><p><b>Fórmula:</b> aguinaldo = salario promedio × días laborados ÷ 365.</p>',
    fuente: 'Decreto 76-78 del Congreso de la República de Guatemala (Ley Reguladora del Aguinaldo).',
  },
  {
    slug: 'bono-14-guatemala', pais: 'GT', titulo: 'Calculadora de Bono 14 Guatemala 2026',
    desc: 'Calcula tu Bono 14 en Guatemala: un salario mensual proporcional al tiempo laborado del 1 de julio al 30 de junio.',
    campos: [['salario', 'Salario ordinario mensual promedio (últimos 12 meses)', 4002.28], ['dias', 'Días laborados del 1 de julio al 30 de junio (máx. 365)', 365]],
    fn: v => [['Bono 14 a recibir', v.salario * Math.min(v.dias, 365) / 365, 'm']],
    texto: '<p>El Bono 14 equivale a un salario mensual por año completo trabajado, contando del 1 de julio al 30 de junio, y se paga en la primera quincena de julio. Si trabajaste menos tiempo, es proporcional.</p><p><b>Fórmula:</b> bono 14 = salario promedio × días laborados ÷ 365.</p>',
    fuente: 'Decreto 42-92 del Congreso de la República de Guatemala (Ley de Bonificación Anual para Trabajadores del Sector Privado y Público).',
  },
  {
    slug: 'cuota-igss-guatemala', pais: 'GT', titulo: 'Calculadora de cuota IGSS Guatemala (laboral y patronal)',
    desc: 'Calcula la cuota del IGSS del trabajador (4.83 %) y del patrono (12.67 %, con IRTRA e INTECAP) sobre un salario.',
    campos: [['salario', 'Salario mensual sujeto a cuota', 4002.28]],
    fn: v => [['Cuota laboral (trabajador) 4.83 %', v.salario * 0.0483, 'm'], ['Salario después de IGSS', v.salario * (1 - 0.0483), 'm'], ['Cuota patronal total 12.67 %', v.salario * 0.1267, 'm'], ['  de ella: IGSS patronal 10.67 %', v.salario * 0.1067, 'm'], ['  de ella: IRTRA 1 % + INTECAP 1 %', v.salario * 0.02, 'm']],
    texto: '<p>El trabajador aporta 4.83 % de su salario al IGSS. El patrono aporta 12.67 %, que se reparte en 10.67 % para el IGSS, 1 % para el IRTRA y 1 % para el INTECAP.</p>',
    fuente: 'Instituto Guatemalteco de Seguridad Social (IGSS) y normativa de cuotas vigente. Verifica las tasas actuales con el IGSS.',
  },
  {
    slug: 'horas-extra-guatemala', pais: 'GT', titulo: 'Calculadora de horas extra Guatemala',
    desc: 'Calcula el valor de la hora ordinaria y el pago de horas extra diurnas en Guatemala (recargo de 50 %).',
    campos: [['salario', 'Salario ordinario mensual', 6000], ['horas', 'Horas extra trabajadas', 10]],
    fn: v => { const h = v.salario / 30 / 8; return [['Valor de la hora ordinaria', h, 'm'], ['Valor de la hora extra (+50 %)', h * 1.5, 'm'], ['Total por horas extra', h * 1.5 * v.horas, 'm']]; },
    texto: '<p>En Guatemala la hora extra se paga con un recargo de 50 % sobre la hora ordinaria. Aquí se calcula la hora ordinaria como salario mensual ÷ 30 ÷ 8, que es la base más usada para jornada diurna.</p>',
    fuente: 'Código de Trabajo de Guatemala. Para jornada nocturna o mixta el cálculo cambia; consulta al Ministerio de Trabajo.',
  },
  {
    slug: 'calcular-iva-guatemala', pais: 'GT', titulo: 'Calculadora de IVA Guatemala 12 %',
    desc: 'Suma o desglosa el IVA de 12 % en Guatemala: de precio sin IVA a precio final y al revés.',
    campos: [['monto', 'Monto', 1000], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IVA', v.monto / 1.12, 'm'], ['IVA (12 %)', v.monto - v.monto / 1.12, 'm'], ['Total con IVA', v.monto, 'm']] : [['Base sin IVA', v.monto, 'm'], ['IVA (12 %)', v.monto * 0.12, 'm'], ['Total con IVA', v.monto * 1.12, 'm']],
    texto: '<p>El IVA en Guatemala es de 12 %. Para sumar IVA se multiplica por 1.12. Para sacar el IVA de un precio que ya lo incluye, se divide entre 1.12.</p>',
    fuente: 'Ley del Impuesto al Valor Agregado, Decreto 27-92 (Guatemala).',
  },
  {
    slug: 'aguinaldo-mexico', pais: 'MX', titulo: 'Calculadora de aguinaldo México 2026',
    desc: 'Calcula tu aguinaldo en México (mínimo 15 días de salario) y la parte exenta de ISR con la UMA 2026.',
    campos: [['diario', 'Salario diario', 400], ['dias', 'Días de aguinaldo que te dan (mínimo 15)', 15], ['trab', 'Días trabajados en el año (máx. 365)', 365]],
    fn: v => { const a = v.diario * v.dias * Math.min(v.trab, 365) / 365; const ex = 30 * 117.31; return [['Aguinaldo bruto', a, 'm'], ['Parte exenta de ISR (30 UMA = ' + ex.toFixed(2) + ')', Math.min(a, ex), 'm'], ['Parte gravada', Math.max(a - ex, 0), 'm']]; },
    texto: '<p>La Ley Federal del Trabajo establece un mínimo de 15 días de salario de aguinaldo por un año completo, y debe pagarse antes del 20 de diciembre. Si trabajaste menos del año, se paga proporcional. Están exentos de ISR hasta 30 veces la UMA diaria (UMA 2026: $117.31).</p><p><b>Fórmula:</b> aguinaldo = salario diario × días de aguinaldo × días trabajados ÷ 365.</p>',
    fuente: 'Ley Federal del Trabajo art. 87; UMA 2026 publicada por el INEGI.',
  },
  {
    slug: 'igv-peru', pais: 'PE', titulo: 'Calculadora de IGV Perú 18 %',
    desc: 'Calcula el IGV de 18 % en Perú: de precio sin IGV a precio final y al revés.',
    campos: [['monto', 'Monto', 1000], ['modo', 'Qué es el monto (1 = precio SIN IGV, 2 = precio CON IGV)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IGV', v.monto / 1.18, 'm'], ['IGV (18 %)', v.monto - v.monto / 1.18, 'm'], ['Total', v.monto, 'm']] : [['Base sin IGV', v.monto, 'm'], ['IGV (18 %)', v.monto * 0.18, 'm'], ['Total con IGV', v.monto * 1.18, 'm']],
    texto: '<p>El IGV en Perú es de 18 % (incluye 2 % de impuesto de promoción municipal). Para sumarlo se multiplica por 1.18; para quitarlo de un precio final, se divide entre 1.18.</p>',
    fuente: 'SUNAT, Texto Único Ordenado de la Ley del IGV.',
  },
  {
    slug: 'gratificacion-peru', pais: 'PE', titulo: 'Calculadora de gratificación Perú (julio y diciembre)',
    desc: 'Calcula tu gratificación de julio o diciembre en Perú, con la bonificación extraordinaria de 9 %.',
    campos: [['rem', 'Remuneración mensual computable', 2500], ['meses', 'Meses completos trabajados en el semestre (máx. 6)', 6]],
    fn: v => { const m = Math.min(v.meses, 6); const g = v.rem / 6 * m; return [['Gratificación', g, 'm'], ['Bonificación extraordinaria 9 %', g * 0.09, 'm'], ['Total a recibir', g * 1.09, 'm']]; },
    texto: '<p>En Perú se paga una gratificación en julio y otra en diciembre, equivalente a una remuneración mensual por semestre completo. Por cada mes completo se paga 1/6. Además se añade 9 % como bonificación extraordinaria (equivale al aporte a EsSalud).</p>',
    fuente: 'Ley 27735 y Ley 30334 (Perú). Resultado referencial.',
  },
  {
    slug: 'cts-peru', pais: 'PE', titulo: 'Calculadora de CTS Perú',
    desc: 'Calcula tu CTS semestral en Perú a partir de tu remuneración y la sexta parte de la gratificación.',
    campos: [['rem', 'Remuneración mensual', 2500], ['meses', 'Meses completos del semestre (máx. 6)', 6]],
    fn: v => { const m = Math.min(v.meses, 6); const comp = v.rem + v.rem / 6; return [['Remuneración computable (rem + 1/6 gratif.)', comp, 'm'], ['CTS del período', comp / 12 * m, 'm']]; },
    texto: '<p>La Compensación por Tiempo de Servicios (CTS) se deposita en mayo y noviembre. Se calcula con la remuneración mensual más un sexto de la gratificación, dividido entre 12 y multiplicado por los meses completos del semestre.</p>',
    fuente: 'Texto Único Ordenado del D. Leg. 650 (Perú). Resultado referencial; los días sueltos se calculan por 1/30 de mes.',
  },
  {
    slug: 'calculadora-hipoteca-espana', pais: 'ES', titulo: 'Calculadora de hipoteca España (cuota mensual)',
    desc: 'Calcula la cuota mensual de una hipoteca en España con el sistema francés, e intereses totales.',
    campos: [['capital', 'Capital a financiar (€)', 200000], ['tae', 'Interés anual nominal (%)', 3], ['anios', 'Plazo (años)', 25]],
    fn: v => { const i = v.tae / 100 / 12, n = v.anios * 12; const c = i === 0 ? v.capital / n : v.capital * i / (1 - Math.pow(1 + i, -n)); return [['Cuota mensual', c, 'm'], ['Total a pagar', c * n, 'm'], ['Intereses totales', c * n - v.capital, 'm']]; },
    texto: '<p>Esta calculadora usa el sistema de amortización francés (cuota constante). No incluye comisiones, seguros ni gastos de notaría. Para una hipoteca variable, la cuota cambiará con el índice.</p><p><b>Fórmula:</b> cuota = C × i ÷ (1 − (1 + i)<sup>−n</sup>), con i el interés mensual y n el número de cuotas.</p>',
    fuente: 'Fórmula estándar de amortización (sistema francés).',
  },
  {
    slug: 'calculadora-prestamo', pais: 'XX', titulo: 'Calculadora de préstamo (cuota mensual e intereses)',
    desc: 'Calcula la cuota mensual, el total y los intereses de cualquier préstamo con cuota fija.',
    campos: [['capital', 'Monto del préstamo', 50000], ['tae', 'Interés anual nominal (%)', 12], ['meses', 'Plazo en meses', 24]],
    fn: v => { const i = v.tae / 100 / 12, n = v.meses; const c = i === 0 ? v.capital / n : v.capital * i / (1 - Math.pow(1 + i, -n)); return [['Cuota mensual', c, 'n2'], ['Total a pagar', c * n, 'n2'], ['Intereses totales', c * n - v.capital, 'n2']]; },
    texto: '<p>Calcula una cuota fija mensual (sistema francés). No incluye comisiones ni seguros. Ejemplo: 50,000 al 12 % anual a 24 meses da una cuota de 2,353.67.</p>',
    fuente: 'Fórmula estándar de amortización (sistema francés).',
  },
  {
    slug: 'calculadora-interes-compuesto', pais: 'XX', titulo: 'Calculadora de interés compuesto',
    desc: 'Calcula cuánto crece tu dinero con interés compuesto, con aportes mensuales opcionales.',
    campos: [['inicial', 'Capital inicial', 1000], ['aporte', 'Aporte mensual', 100], ['tasa', 'Tasa de interés anual (%)', 8], ['anios', 'Años', 10]],
    fn: v => { const i = v.tasa / 100 / 12, n = v.anios * 12; let s = v.inicial; for (let k = 0; k < n; k++) { s = s * (1 + i) + v.aporte; } const dep = v.inicial + v.aporte * n; return [['Saldo final', s, 'n2'], ['Total aportado', dep, 'n2'], ['Intereses ganados', s - dep, 'n2']]; },
    texto: '<p>El interés compuesto hace que los intereses ganados generen a su vez más intereses. Aquí se capitaliza cada mes y se suma el aporte mensual al final de cada mes. Es una simulación: la rentabilidad real puede variar.</p>',
    fuente: 'Fórmula estándar de capitalización mensual.',
  },
  {
    slug: 'liquidacion-colombia', pais: 'CO', titulo: 'Calculadora de prestaciones sociales Colombia (cesantías, intereses, prima, vacaciones)',
    desc: 'Calcula cesantías, intereses sobre cesantías, prima de servicios y vacaciones en Colombia.',
    campos: [['sal', 'Salario mensual', 1750905], ['aux', 'Auxilio de transporte (0 si no aplica; 2026: 249095)', 249095], ['dias', 'Días trabajados en el período', 360]],
    fn: v => { const base = v.sal + v.aux; const ces = base * v.dias / 360; return [['Cesantías', ces, 'm'], ['Intereses sobre cesantías (12 % anual)', ces * v.dias * 0.12 / 360, 'm'], ['Prima de servicios', base * v.dias / 360, 'm'], ['Vacaciones (solo salario)', v.sal * v.dias / 720, 'm']]; },
    texto: '<p>Fórmulas: cesantías = (salario + auxilio de transporte) × días ÷ 360; intereses = cesantías × días × 12 % ÷ 360; prima = (salario + auxilio) × días ÷ 360; vacaciones = salario × días ÷ 720. El salario mínimo 2026 es $1.750.905 y el auxilio de transporte $249.095.</p>',
    fuente: 'Código Sustantivo del Trabajo (Colombia); salario mínimo y auxilio 2026 según decreto del Gobierno.',
  },
  {
    slug: 'sueldo-neto-argentina', pais: 'AR', titulo: 'Calculadora de sueldo neto Argentina (aportes 17 %)',
    desc: 'Calcula tu sueldo neto en Argentina descontando jubilación 11 %, obra social 3 % y PAMI 3 %.',
    campos: [['bruto', 'Sueldo bruto mensual', 1000000]],
    fn: v => [['Jubilación 11 %', v.bruto * 0.11, 'm'], ['Obra social 3 %', v.bruto * 0.03, 'm'], ['PAMI (Ley 19.032) 3 %', v.bruto * 0.03, 'm'], ['Total de aportes 17 %', v.bruto * 0.17, 'm'], ['Sueldo neto', v.bruto * 0.83, 'm']],
    texto: '<p>Los aportes del trabajador en relación de dependencia son del 17 %: 11 % jubilación, 3 % obra social y 3 % PAMI. No incluye cuota sindical ni Impuesto a las Ganancias, que dependen de cada caso.</p>',
    fuente: 'Normativa previsional argentina. Resultado referencial.',
  },
  {
    slug: 'aguinaldo-sac-argentina', pais: 'AR', titulo: 'Calculadora de aguinaldo (SAC) Argentina',
    desc: 'Calcula el Sueldo Anual Complementario (SAC) en Argentina: la mitad de la mejor remuneración del semestre.',
    campos: [['mejor', 'Mejor remuneración mensual del semestre', 1000000], ['meses', 'Meses trabajados en el semestre (máx. 6)', 6]],
    fn: v => [['SAC a cobrar', v.mejor / 2 * Math.min(v.meses, 6) / 6, 'm']],
    texto: '<p>El SAC se paga en dos cuotas, junio y diciembre. Equivale al 50 % de la mejor remuneración mensual devengada en el semestre. Si trabajaste menos de 6 meses, es proporcional.</p>',
    fuente: 'Ley 23.041 (SAC) y Ley de Contrato de Trabajo (Argentina).',
  },
  // ---- Calculadoras universales (matemática pura, sin dudas legales) ----
  {
    slug: 'calculadora-de-porcentajes', pais: 'XX', titulo: 'Calculadora de porcentajes',
    desc: 'Calcula el porcentaje de una cantidad, qué porcentaje es un número de otro y la variación porcentual.',
    campos: [['a', 'Número A', 200], ['b', 'Número B', 50], ['p', 'Porcentaje (%)', 15]],
    fn: v => [['El ' + v.p + ' % de A es', v.a * v.p / 100, 'n2'], ['B es qué % de A', v.a === 0 ? 0 : v.b / v.a * 100, 'n2'], ['Variación de A a B (%)', v.a === 0 ? 0 : (v.b - v.a) / v.a * 100, 'n2'], ['A aumentado en ' + v.p + ' %', v.a * (1 + v.p / 100), 'n2'], ['A disminuido en ' + v.p + ' %', v.a * (1 - v.p / 100), 'n2']],
    texto: '<p>Fórmulas: porcentaje de una cantidad = cantidad × % ÷ 100; qué porcentaje es B de A = B ÷ A × 100; variación porcentual = (B − A) ÷ A × 100.</p>',
    fuente: 'Aritmética básica.',
  },
  {
    slug: 'calculadora-de-descuento', pais: 'XX', titulo: 'Calculadora de descuento (precio final y ahorro)',
    desc: 'Calcula el precio final con descuento y cuánto ahorras, y el descuento aplicado entre dos precios.',
    campos: [['precio', 'Precio original', 500], ['desc', 'Descuento (%)', 20], ['pf', 'Precio con descuento (para calcular el % aplicado)', 400]],
    fn: v => [['Ahorro', v.precio * v.desc / 100, 'n2'], ['Precio final', v.precio * (1 - v.desc / 100), 'n2'], ['Descuento aplicado entre original y precio con descuento (%)', v.precio === 0 ? 0 : (v.precio - v.pf) / v.precio * 100, 'n2']],
    texto: '<p>Precio final = precio original × (1 − descuento ÷ 100). El ahorro es la diferencia entre el precio original y el final.</p>',
    fuente: 'Aritmética básica.',
  },
  {
    slug: 'regla-de-tres', pais: 'XX', titulo: 'Calculadora de regla de tres simple',
    desc: 'Resuelve una regla de tres simple directa o inversa: si A es a B, entonces C es a X.',
    campos: [['a', 'A', 4], ['b', 'B', 20], ['c', 'C', 10], ['tipo', 'Tipo (1 = directa, 2 = inversa)', 1]],
    fn: v => [['Resultado X', v.tipo == 2 ? (v.c === 0 ? 0 : v.a * v.b / v.c) : (v.a === 0 ? 0 : v.b * v.c / v.a), 'n2']],
    texto: '<p>Directa: X = B × C ÷ A. Inversa: X = A × B ÷ C. Ejemplo: si 4 cuadernos cuestan 20, 10 cuadernos cuestan 50 (directa).</p>',
    fuente: 'Aritmética básica.',
  },
  {
    slug: 'margen-de-ganancia-y-markup', pais: 'XX', titulo: 'Calculadora de margen de ganancia y markup',
    desc: 'Calcula margen de ganancia, markup y precio de venta a partir del costo, para tu negocio o tienda en línea.',
    campos: [['costo', 'Costo del producto (con envío)', 100], ['precio', 'Precio de venta', 150], ['mm', 'Margen deseado (%) para calcular el precio', 30]],
    fn: v => [['Ganancia por unidad', v.precio - v.costo, 'n2'], ['Margen sobre el precio (%)', v.precio === 0 ? 0 : (v.precio - v.costo) / v.precio * 100, 'n2'], ['Markup sobre el costo (%)', v.costo === 0 ? 0 : (v.precio - v.costo) / v.costo * 100, 'n2'], ['Precio para lograr el margen deseado', v.mm >= 100 ? 0 : v.costo / (1 - v.mm / 100), 'n2']],
    texto: '<p>Margen = (precio − costo) ÷ precio. Markup = (precio − costo) ÷ costo. Para un margen deseado, precio = costo ÷ (1 − margen). No olvides sumar comisiones, envíos e impuestos al costo.</p>',
    fuente: 'Fórmulas comerciales estándar.',
  },
  {
    slug: 'interes-simple', pais: 'XX', titulo: 'Calculadora de interés simple',
    desc: 'Calcula el interés simple y el monto final de un capital durante un tiempo.',
    campos: [['capital', 'Capital', 10000], ['tasa', 'Tasa anual (%)', 6], ['anios', 'Tiempo (años)', 3]],
    fn: v => { const i = v.capital * v.tasa / 100 * v.anios; return [['Interés ganado', i, 'n2'], ['Monto final', v.capital + i, 'n2']]; },
    texto: '<p>Interés simple = capital × tasa × tiempo. A diferencia del interés compuesto, los intereses no generan más intereses.</p>',
    fuente: 'Matemática financiera básica.',
  },
  {
    slug: 'calculadora-imc', pais: 'XX', titulo: 'Calculadora de IMC (índice de masa corporal)',
    desc: 'Calcula tu índice de masa corporal con peso en kilos y estatura en centímetros.',
    campos: [['kg', 'Peso (kg)', 70], ['cm', 'Estatura (cm)', 170]],
    fn: v => { const m = v.cm / 100; const imc = m === 0 ? 0 : v.kg / (m * m); const cat = imc < 18.5 ? 1 : imc < 25 ? 2 : imc < 30 ? 3 : 4; return [['IMC', imc, 'n2'], ['Categoría OMS (1 bajo peso, 2 normal, 3 sobrepeso, 4 obesidad)', cat, 'n']]; },
    texto: '<p>IMC = peso (kg) ÷ estatura (m)². Rangos de la OMS: menos de 18.5 bajo peso; 18.5 a 24.9 normal; 25 a 29.9 sobrepeso; 30 o más obesidad. El IMC es una referencia, no un diagnóstico; consulta a un profesional de la salud.</p>',
    fuente: 'Organización Mundial de la Salud (clasificación del IMC para adultos).',
  },
  // ---- Agregadas 2026-12-14 ----
  {
    slug: 'vacaciones-mexico', pais: 'MX', titulo: 'Calculadora de vacaciones México 2026 (días por antigüedad)',
    desc: 'Calcula cuántos días de vacaciones te corresponden en México según tu antigüedad, con la reforma de Vacaciones Dignas, y cuánto te deben pagar por ellos.',
    campos: [['anios', 'Años cumplidos de servicio (mínimo 1)', 1], ['diario', 'Salario diario', 400]],
    fn: v => { const a = Math.max(1, Math.floor(v.anios)); const d = a <= 5 ? 10 + 2 * a : 20 + 2 * Math.floor((a - 1) / 5); return [['Días de vacaciones que te corresponden', d, 'n'], ['Pago por esos días de vacaciones', d * v.diario, 'm']]; },
    texto: '<p>Desde el 1 de enero de 2023, la reforma conocida como Vacaciones Dignas cambió el artículo 76 de la Ley Federal del Trabajo. Un trabajador con más de un año de servicios tiene derecho a 12 días laborables de vacaciones pagadas. En los años siguientes el periodo sube dos días por cada año: 14 días con dos años, 16 con tres, 18 con cuatro y 20 con cinco. Después del quinto año el periodo aumenta dos días por cada cinco años de servicio: 22 días entre el sexto y el décimo año, 24 entre el undécimo y el decimoquinto, y así sucesivamente.</p><p>Esta calculadora aplica esa escala a los años cumplidos que captures y multiplica los días por tu salario diario para estimar el pago. Recuerda que, además del pago de las vacaciones, el artículo 80 prevé una prima vacacional adicional, que puedes calcular en la calculadora de prima vacacional de este sitio. El patrón debe entregar cada año una constancia con la antigüedad, los días que te corresponden y la fecha de disfrute.</p><p><b>Fórmula:</b> hasta 5 años, días = 10 + 2 × años; después, días = 20 + 2 × el número entero de ((años − 1) ÷ 5).</p>',
    fuente: 'Ley Federal del Trabajo, artículo 76 (reforma publicada en el DOF el 27 de diciembre de 2022, vigente desde el 1 de enero de 2023). Contratos colectivos pueden mejorar estos mínimos.',
  },
  {
    slug: 'prima-vacacional-mexico', pais: 'MX', titulo: 'Calculadora de prima vacacional México (25 %)',
    desc: 'Calcula la prima vacacional en México: el 25 % mínimo sobre el salario de tus días de vacaciones, y el total que recibirías.',
    campos: [['diario', 'Salario diario', 400], ['dias', 'Días de vacaciones que vas a disfrutar', 12], ['pct', 'Porcentaje de prima (mínimo legal 25)', 25]],
    fn: v => { const sal = v.diario * v.dias; const prima = sal * v.pct / 100; return [['Salario de los días de vacaciones', sal, 'm'], ['Prima vacacional', prima, 'm'], ['Total (vacaciones + prima)', sal + prima, 'm']]; },
    texto: '<p>La prima vacacional es un pago adicional que la empresa debe cubrir a quien disfruta de su periodo de vacaciones. El artículo 80 de la Ley Federal del Trabajo dispone que los trabajadores tendrán derecho a una prima no menor de veinticinco por ciento sobre los salarios que les correspondan durante el periodo de vacaciones. Es decir, primero se determina cuánto ganarías en los días que descansas y a esa cantidad se le suma al menos una cuarta parte más.</p><p>La reforma de 2023 aumentó los días de vacaciones, pero no modificó el porcentaje de la prima: sigue siendo 25 % como mínimo, por lo que al haber más días de descanso también crece el monto en pesos. Algunas empresas pactan un porcentaje mayor en el contrato individual o colectivo, por eso la calculadora te deja cambiar el porcentaje. Esta calculadora no calcula impuestos: el tratamiento fiscal de la prima depende de la ley del ISR y de tu situación particular.</p><p><b>Fórmula:</b> prima = salario diario × días de vacaciones × porcentaje ÷ 100.</p>',
    fuente: 'Ley Federal del Trabajo, artículo 80 (prima no menor de 25 % sobre los salarios del periodo de vacaciones).',
  },
  {
    slug: 'ptu-mexico', pais: 'MX', titulo: 'Calculadora de PTU México (reparto de utilidades)',
    desc: 'Estima tu PTU en México: el 10 % de la renta gravable repartido mitad por días trabajados y mitad por salarios, con el tope de tres meses.',
    campos: [['renta', 'Renta gravable de la empresa (base para el 10 %)', 1000000], ['dias', 'Tus días trabajados en el año', 365], ['dtot', 'Suma de días trabajados de todos los trabajadores', 3650], ['sal', 'Tu salario devengado en el año', 100000], ['stot', 'Suma de salarios devengados de todos los trabajadores', 1000000], ['diario', 'Tu salario diario (para el tope de 3 meses)', 300], ['prom', 'Promedio de tu PTU de los últimos 3 años (0 si no aplica)', 0]],
    fn: v => { const u = v.renta * 0.10; const pd = v.dtot === 0 ? 0 : u / 2 * v.dias / v.dtot; const ps = v.stot === 0 ? 0 : u / 2 * v.sal / v.stot; const bruto = pd + ps; const tope = Math.max(v.diario * 90, v.prom); return [['Utilidad total a repartir (10 %)', u, 'm'], ['Parte por días trabajados', pd, 'm'], ['Parte por salarios', ps, 'm'], ['PTU sin tope', bruto, 'm'], ['Tope aplicable (el mayor entre 90 días de salario y el promedio de 3 años)', tope, 'm'], ['PTU estimada a recibir', Math.min(bruto, tope), 'm']]; },
    texto: '<p>La participación de los trabajadores en las utilidades (PTU) es un derecho previsto en la Constitución y en la Ley Federal del Trabajo. La tasa es de 10 % de la renta gravable de la empresa, determinada conforme a la Ley del ISR. Ese monto se divide en dos mitades iguales: una se reparte según los días trabajados por cada persona durante el año, sin importar cuánto ganó, y la otra en proporción a los salarios devengados.</p><p>Desde la reforma de 2021, el artículo 127 fracción VIII fija un límite: la PTU individual no puede superar tres meses de salario, o bien el promedio de lo recibido por PTU en los últimos tres años, aplicando lo que resulte más favorable. Esta calculadora usa 90 días de salario diario como tres meses. Para obtener los datos de la empresa (sumas de días y de salarios) revisa la relación de reparto que debe entregarte tu patrón. Es una estimación: los trabajadores de confianza, los eventuales y otros casos tienen reglas específicas en los artículos 124 a 127.</p><p><b>Fórmula:</b> PTU = 10 % × renta × [½ × días propios ÷ días totales + ½ × salario propio ÷ salarios totales].</p>',
    fuente: 'Constitución, art. 123 apartado A fracción IX; Ley Federal del Trabajo, arts. 117, 123 y 127 fracción VIII. Resultado referencial.',
  },
  {
    slug: 'vacaciones-guatemala', pais: 'GT', titulo: 'Calculadora de vacaciones Guatemala (15 días hábiles)',
    desc: 'Calcula el pago de tus vacaciones en Guatemala: 15 días hábiles por año de servicio, completos o proporcionales a los meses trabajados.',
    campos: [['salario', 'Salario ordinario mensual', 4002.28], ['meses', 'Meses trabajados desde tu último periodo de vacaciones (12 = año completo)', 12]],
    fn: v => { const m = Math.min(Math.max(v.meses, 0), 12); const dias = 15 * m / 12; const diario = v.salario / 30; return [['Días hábiles de vacaciones', dias, 'n'], ['Salario diario (mensual ÷ 30)', diario, 'm'], ['Pago de vacaciones', diario * dias, 'm']]; },
    texto: '<p>En Guatemala, toda persona trabajadora tiene derecho a un periodo de vacaciones remuneradas después de cada año de servicios continuos. El artículo 130 del Código de Trabajo establece un mínimo de quince días hábiles. Los días hábiles son los de trabajo normal, por lo que los días de descanso semanal y los asuetos oficiales no cuentan como vacaciones.</p><p>Si la relación laboral termina antes de cumplir el año, el trabajador tiene derecho a recibir la parte proporcional al tiempo trabajado; esta calculadora usa la proporción de meses sobre 12 para estimarla. Para convertir el salario mensual en diario se usa la convención de dividir entre 30, que es la práctica más común, aunque en un caso concreto pueden influir el salario ordinario promedio y los pagos por unidad de obra o comisiones. El Código también exige un mínimo de 150 días trabajados en el año para generar el derecho, y que las vacaciones se gocen de forma efectiva, no se pueden compensar en dinero mientras continúa el contrato.</p><p><b>Fórmula:</b> pago = salario mensual ÷ 30 × 15 × meses ÷ 12.</p>',
    fuente: 'Código de Trabajo de Guatemala (Decreto 1441), artículo 130 y siguientes. Resultado referencial; consulta al Ministerio de Trabajo para tu caso.',
  },
  // ---- Agregadas 2026-12-15 ----
  {
    slug: 'iva-mexico', pais: 'MX', titulo: 'Calculadora de IVA México 16 %',
    desc: 'Suma o desglosa el IVA de 16 % en México: de precio sin IVA a precio final, o cuánto IVA trae un precio que ya lo incluye.',
    campos: [['monto', 'Monto', 1000], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IVA', v.monto / 1.16, 'm'], ['IVA (16 %)', v.monto - v.monto / 1.16, 'm'], ['Total con IVA', v.monto, 'm']] : [['Base sin IVA', v.monto, 'm'], ['IVA (16 %)', v.monto * 0.16, 'm'], ['Total con IVA', v.monto * 1.16, 'm']],
    texto: '<p>El Impuesto al Valor Agregado en México se calcula aplicando la tasa general de 16 % a los valores que señala la ley, y el propio artículo 1 de la Ley del IVA aclara que el impuesto nunca forma parte de esa base: se traslada por separado en la factura o comprobante. Por eso, si conoces el precio antes de impuestos, basta multiplicarlo por 0.16 para saber cuánto IVA se agrega y por 1.16 para conocer el total que pagará el cliente.</p><p>Con frecuencia ocurre lo contrario: el precio de etiqueta ya incluye el impuesto y necesitas separarlo, por ejemplo para registrar un gasto o emitir un comprobante. En ese caso no se resta 16 % del total, porque el 16 % se aplica sobre la base y no sobre el precio final; lo correcto es dividir entre 1.16. Así, un precio de $1,160 corresponde a una base de $1,000 y $160 de IVA. Algunos bienes y servicios pagan tasa de 0 % o están exentos, y esta calculadora no los distingue: úsala solo cuando la operación esté gravada a la tasa general.</p><p><b>Fórmulas:</b> total = base × 1.16; base = total ÷ 1.16; IVA = total − base.</p>',
    fuente: 'Ley del Impuesto al Valor Agregado, artículo 1 (tasa general de 16 %), publicada por el SAT y la Cámara de Diputados.',
  },
  {
    slug: 'iva-espana', pais: 'ES', titulo: 'Calculadora de IVA España (21 %, 10 % y 4 %)',
    desc: 'Calcula el IVA en España con el tipo general de 21 %, el reducido de 10 % o el superreducido de 4 %, sumándolo o desglosándolo.',
    campos: [['monto', 'Monto', 1000], ['tipo', 'Tipo de IVA (21, 10 o 4)', 21], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => { const r = v.tipo / 100; const base = v.modo == 2 ? v.monto / (1 + r) : v.monto; return [['Base imponible', base, 'm'], ['IVA (' + v.tipo + ' %)', base * r, 'm'], ['Total con IVA', base * (1 + r), 'm']]; },
    texto: '<p>En España el IVA tiene tres tipos de uso común. El tipo general es de 21 % y se recoge en el artículo 90 de la Ley 37/1992; se aplica a la mayoría de bienes y servicios. El tipo reducido de 10 % (artículo 91) afecta, entre otros, a muchos alimentos no básicos, al agua y a ciertos servicios, y el tipo superreducido de 4 % se reserva a productos de primera necesidad. Antes de calcular, comprueba en la sede de la Agencia Tributaria qué tipo corresponde a tu producto, pues cambia según el artículo y puede modificarse por normas temporales.</p><p>Si tu factura va sin impuestos, el IVA se obtiene multiplicando la base imponible por el tipo; el total, multiplicando por uno más el tipo. Si, en cambio, el precio ya lo incluye, como ocurre en la mayoría de comercios minoristas, hay que dividir entre 1.21 (o 1.10, o 1.04) para recuperar la base. Un error frecuente es restar el porcentaje directamente del precio final, lo que da una cifra incorrecta. Esta herramienta no contempla recargo de equivalencia ni operaciones exentas.</p><p><b>Fórmulas:</b> IVA = base × tipo ÷ 100; base = total ÷ (1 + tipo ÷ 100).</p>',
    fuente: 'Agencia Tributaria de España, tipos de IVA 2026: general 21 % (art. 90.Uno) y reducido (art. 91.Uno) de la Ley 37/1992; consulta el tipo aplicable a tu producto.',
  },
  {
    slug: 'calculadora-de-propina', pais: 'XX', titulo: 'Calculadora de propina y cuenta dividida',
    desc: 'Calcula la propina de una cuenta de restaurante según el porcentaje que elijas y cuánto toca pagar a cada persona.',
    campos: [['cuenta', 'Total de la cuenta', 800], ['pct', 'Porcentaje de propina (%)', 10], ['personas', 'Número de personas que dividen la cuenta', 4]],
    fn: v => { const p = v.cuenta * v.pct / 100; const tot = v.cuenta + p; return [['Propina', p, 'n2'], ['Total con propina', tot, 'n2'], ['Pago por persona', v.personas > 0 ? tot / v.personas : 0, 'n2'], ['Propina por persona', v.personas > 0 ? p / v.personas : 0, 'n2']]; },
    texto: '<p>La propina es una gratificación voluntaria que se deja al personal de servicio, y en la mayoría de países no hay un porcentaje fijado por ley: se rige por la costumbre del lugar. En muchos restaurantes de Latinoamérica es habitual dejar entre 10 % y 15 % de la cuenta, mientras que en otras regiones se acostumbra redondear o dejar menos. Antes de pagar revisa también si el establecimiento ya incluyó un cargo por servicio en la cuenta, para no pagarlo dos veces.</p><p>Para calcularla, primero decide el porcentaje que consideras justo según la atención recibida. La propina es simplemente la cuenta multiplicada por ese porcentaje dividido entre cien, y el total a pagar es la suma de ambos. Si van varias personas y reparten todo en partes iguales, divide el total entre el número de comensales. Esta herramienta es útil sobre todo cuando se reparte la cuenta en grupo, porque evita errores al sumar la propina antes de dividir. Si cada quien consumió importes distintos, conviene calcular por separado.</p><p><b>Fórmulas:</b> propina = cuenta × % ÷ 100; total = cuenta + propina; por persona = total ÷ personas.</p>',
    fuente: 'Aritmética básica; el porcentaje de propina es una costumbre y no un valor legal.',
  },
  {
    slug: 'calculadora-de-ahorro-meta', pais: 'XX', titulo: 'Calculadora de ahorro mensual para una meta',
    desc: 'Calcula cuánto debes ahorrar cada mes para alcanzar una meta de dinero en cierto plazo, con o sin intereses.',
    campos: [['meta', 'Meta que quieres juntar', 12000], ['inicial', 'Ahorro que ya tienes', 0], ['tasa', 'Tasa de interés anual (%) (0 si no ganas intereses)', 0], ['meses', 'Plazo en meses', 12]],
    fn: v => { const i = v.tasa / 100 / 12, n = v.meses; if (n <= 0) return [['Plazo no válido', 0, 'n2']]; const falta = v.meta - v.inicial * Math.pow(1 + i, n); const c = i === 0 ? (v.meta - v.inicial) / n : falta * i / (Math.pow(1 + i, n) - 1); return [['Ahorro mensual necesario', Math.max(c, 0), 'n2'], ['Total que aportarás', Math.max(c, 0) * n, 'n2'], ['Intereses estimados', v.meta - v.inicial - Math.max(c, 0) * n, 'n2']]; },
    texto: '<p>Fijar una meta de ahorro con fecha ayuda a convertir un deseo en un plan concreto: un viaje, un fondo de emergencia, el enganche de una vivienda. Esta calculadora responde a una pregunta sencilla: si necesito reunir cierta cantidad dentro de un número de meses, ¿cuánto debo apartar cada mes? Si tu dinero no gana intereses, la respuesta es la meta menos lo que ya tienes, dividido entre los meses del plazo.</p><p>Si lo depositas en una cuenta o instrumento que paga intereses, parte de la meta la aporta el rendimiento y tu cuota mensual baja. El cálculo capitaliza cada mes a la tasa anual dividida entre doce y supone que el depósito se hace al final de cada mes. También hace crecer lo que ya tienes ahorrado. La tasa que escribas es una suposición: las rentabilidades reales varían, los instrumentos pueden cobrar comisiones y los intereses pueden causar impuestos, así que usa el resultado como referencia. Si la cuota resulta demasiado alta, alarga el plazo o reduce la meta.</p><p><b>Fórmula:</b> cuota = (meta − inicial × (1 + i)<sup>n</sup>) × i ÷ ((1 + i)<sup>n</sup> − 1), con i la tasa mensual y n los meses.</p>',
    fuente: 'Fórmula estándar de anualidad vencida (valor futuro) de matemática financiera.',
  },
  {
    slug: 'calculadora-de-promedio', pais: 'XX', titulo: 'Calculadora de promedio y promedio ponderado',
    desc: 'Calcula el promedio simple y el promedio ponderado de cuatro notas o valores, según el peso de cada uno.',
    campos: [['n1', 'Nota o valor 1', 80], ['p1', 'Peso 1 (%)', 25], ['n2', 'Nota o valor 2', 90], ['p2', 'Peso 2 (%)', 25], ['n3', 'Nota o valor 3', 70], ['p3', 'Peso 3 (%)', 25], ['n4', 'Nota o valor 4', 100], ['p4', 'Peso 4 (%)', 25]],
    fn: v => { const sp = v.p1 + v.p2 + v.p3 + v.p4; const pond = sp === 0 ? 0 : (v.n1 * v.p1 + v.n2 * v.p2 + v.n3 * v.p3 + v.n4 * v.p4) / sp; return [['Promedio simple', (v.n1 + v.n2 + v.n3 + v.n4) / 4, 'n2'], ['Promedio ponderado', pond, 'n2'], ['Suma de los pesos (%)', sp, 'n2']]; },
    texto: '<p>El promedio, o media aritmética, resume varios valores en uno solo. El promedio simple suma todos los valores y divide entre la cantidad de ellos; sirve cuando todos importan lo mismo. En cambio, en la escuela y en muchos cursos las evaluaciones no valen igual: un examen final puede pesar 40 % y una tarea solo 10 %. Para esos casos se usa el promedio ponderado, donde cada nota se multiplica por su peso antes de sumar.</p><p>Aquí puedes escribir cuatro notas y el peso de cada una. Si los pesos suman 100, el resultado es directamente tu nota final; si suman otra cantidad, la calculadora divide entre la suma de pesos, de modo que el resultado siga siendo un promedio. Con pesos iguales, el ponderado coincide con el simple. Es útil también para calcular el costo promedio de compras con distinto número de unidades o el rendimiento de varios periodos. Revisa siempre cómo tu institución redondea la nota final, porque cada reglamento puede aplicar un criterio distinto.</p><p><b>Fórmulas:</b> simple = (n1 + n2 + n3 + n4) ÷ 4; ponderado = Σ(nota × peso) ÷ Σ(pesos).</p>',
    fuente: 'Estadística básica: media aritmética y media ponderada.',
  },
  // ---- Agregadas 2026-12-16 ----
  {
    slug: 'iva-colombia', pais: 'CO', titulo: 'Calculadora de IVA Colombia 19 %',
    desc: 'Calcula el IVA de 19 % en Colombia: suma el impuesto a un precio sin IVA o separa el IVA de un precio que ya lo incluye.',
    campos: [['monto', 'Monto', 100000], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IVA', v.monto / 1.19, 'm'], ['IVA (19 %)', v.monto - v.monto / 1.19, 'm'], ['Total con IVA', v.monto, 'm']] : [['Base sin IVA', v.monto, 'm'], ['IVA (19 %)', v.monto * 0.19, 'm'], ['Total con IVA', v.monto * 1.19, 'm']],
    texto: '<p>En Colombia el impuesto sobre las ventas (IVA) tiene una tarifa general de 19 %, fijada en el artículo 468 del Estatuto Tributario según la modificación de la Ley 1819 de 2016, y aplicable desde el 1 de enero de 2017. Esa tarifa se aplica a la mayoría de bienes y servicios gravados, salvo las excepciones que contempla el propio título del IVA: algunos productos pagan tarifa diferencial de 5 % y otros están exentos o excluidos, por lo que conviene confirmar el caso de tu producto antes de facturar.</p><p>Para un precio sin impuesto, el IVA se obtiene multiplicando la base por 0.19 y el total por 1.19. Si el precio de venta ya trae el impuesto incluido, no basta restar 19 % del total, porque el porcentaje se calcula sobre la base y no sobre el precio final: hay que dividir entre 1.19. Por ejemplo, un total de $119.000 corresponde a una base de $100.000 más $19.000 de IVA. Esta calculadora aplica solo la tarifa general y no considera retenciones, impuesto al consumo ni la base especial de algunos servicios.</p><p><b>Fórmulas:</b> total = base × 1.19; base = total ÷ 1.19; IVA = total − base.</p>',
    fuente: 'Estatuto Tributario de Colombia, artículo 468 (tarifa general 19 %, Ley 1819 de 2016); DIAN. Verifica si tu bien tiene tarifa diferencial o exclusión.',
  },
  {
    slug: 'iva-argentina', pais: 'AR', titulo: 'Calculadora de IVA Argentina (21 %, 10,5 % y 27 %)',
    desc: 'Calcula el IVA en Argentina con la alícuota general de 21 %, la reducida de 10,5 % o la incrementada de 27 %, sumándolo o desglosándolo.',
    campos: [['monto', 'Monto', 100000], ['alic', 'Alícuota de IVA (21, 10.5 o 27)', 21], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => { const r = v.alic / 100; const base = v.modo == 2 ? v.monto / (1 + r) : v.monto; return [['Importe neto gravado', base, 'm'], ['IVA (' + v.alic + ' %)', base * r, 'm'], ['Total con IVA', base * (1 + r), 'm']]; },
    texto: '<p>El Impuesto al Valor Agregado argentino está regulado por la Ley 23.349. Su artículo 28 establece la alícuota general en 21 %, que se aplica por defecto a las ventas de bienes, las obras y las prestaciones de servicios gravadas. La misma norma prevé una alícuota reducida de 10,5 % para ciertas operaciones, como determinados bienes de capital, y una alícuota incrementada de 27 % para servicios como gas, energía eléctrica, agua y telecomunicaciones cuando se prestan a responsables inscriptos. Por eso la calculadora te deja elegir entre las tres.</p><p>En las facturas argentinas el importe neto gravado y el IVA se muestran por separado. Si conoces el neto, el IVA es el neto multiplicado por la alícuota. Si solo conoces el precio final, como en un ticket de consumidor final, el neto se obtiene dividiendo entre uno más la alícuota (1,21 en el caso general). Restar el 21 % del total directamente produce un error. Esta herramienta no considera percepciones, retenciones ni regímenes especiales, y las tasas pueden cambiar por decreto o ley, así que confirma la vigente en ARCA.</p><p><b>Fórmulas:</b> IVA = neto × alícuota ÷ 100; neto = total ÷ (1 + alícuota ÷ 100).</p>',
    fuente: 'Ley 23.349 de IVA (Argentina), artículo 28; ARCA (ex AFIP). Confirma la alícuota aplicable a tu operación.',
  },
  {
    slug: 'cesantias-colombia', pais: 'CO', titulo: 'Calculadora de cesantías e intereses Colombia',
    desc: 'Calcula tus cesantías en Colombia con la base salarial y los días trabajados, y los intereses de 12 % anual que debe pagarte el empleador.',
    campos: [['sal', 'Salario mensual', 1750905], ['aux', 'Auxilio de transporte (0 si no aplica)', 249095], ['dias', 'Días trabajados en el año (máx. 360)', 360]],
    fn: v => { const base = v.sal + v.aux; const d = Math.min(Math.max(v.dias, 0), 360); const ces = base * d / 360; return [['Base de liquidación (salario + auxilio)', base, 'm'], ['Cesantías', ces, 'm'], ['Intereses sobre cesantías (12 % anual)', ces * d * 0.12 / 360, 'm']]; },
    texto: '<p>Las cesantías son una prestación social que el empleador debe reconocer al trabajador del sector privado: equivalen a un mes de salario por cada año de servicio, o a la parte proporcional si el tiempo fue menor. Se consignan cada año, a más tardar el 14 de febrero, en el fondo de cesantías elegido por el trabajador. Para quienes ganan hasta dos salarios mínimos, la base incluye el auxilio de transporte; si el salario es mayor, ese auxilio no existe y la base es solo el salario.</p><p>Aparte, el empleador debe pagar directamente al trabajador intereses sobre las cesantías, equivalentes a 12 % anual sobre el saldo, o proporcionales al tiempo trabajado, a más tardar el 31 de enero. El cálculo usa el año comercial de 360 días. Si tu salario cambió durante el año, la base se promedia, y esta calculadora no hace ese promedio: úsala con el salario vigente o con tu promedio. Los valores por defecto de salario y auxilio corresponden al mínimo de 2026 indicado en el decreto del Gobierno.</p><p><b>Fórmulas:</b> cesantías = (salario + auxilio) × días ÷ 360; intereses = cesantías × días × 12 % ÷ 360.</p>',
    fuente: 'Código Sustantivo del Trabajo de Colombia, artículo 249 y siguientes; Ley 52 de 1975 (intereses de 12 % anual). Resultado referencial.',
  },
  {
    slug: 'prima-servicios-colombia', pais: 'CO', titulo: 'Calculadora de prima de servicios Colombia',
    desc: 'Calcula la prima de servicios en Colombia: 30 días de salario por año, pagada en dos cuotas semestrales, con el auxilio de transporte si aplica.',
    campos: [['sal', 'Salario mensual', 1750905], ['aux', 'Auxilio de transporte (0 si no aplica)', 249095], ['dias', 'Días trabajados en el semestre (máx. 180)', 180]],
    fn: v => { const base = v.sal + v.aux; const d = Math.min(Math.max(v.dias, 0), 180); return [['Base de liquidación (salario + auxilio)', base, 'm'], ['Prima del semestre', base * d / 360, 'm'], ['Equivalente anual (dos semestres completos)', base, 'm']]; },
    texto: '<p>La prima de servicios es un pago que la empresa debe a sus trabajadores equivalente a 30 días de salario por cada año de servicio. No se paga de una sola vez: se divide en dos cuotas, una por cada semestre del año, que corresponden a la primera quincena de julio y a los primeros veinte días de diciembre. Para tener derecho se debe haber trabajado por lo menos la mitad del semestre respectivo y estar vinculado a la empresa en la fecha de pago, y si trabajas menos tiempo se paga en proporción a los días laborados.</p><p>Como cada semestre cuenta como 180 días del año comercial, una persona que trabajó todo el semestre recibe medio mes de salario. La base de cálculo es el salario más el auxilio de transporte cuando corresponde, y se promedia si el salario varió. Esta calculadora usa el salario actual como estimación; si recibes comisiones o pagos variables, tu base puede ser distinta. Los valores iniciales son el salario mínimo y el auxilio de transporte de 2026.</p><p><b>Fórmula:</b> prima del semestre = (salario + auxilio) × días trabajados ÷ 360.</p>',
    fuente: 'Código Sustantivo del Trabajo de Colombia, artículo 306 (prima de servicios). Resultado referencial.',
  },
  {
    slug: 'vacaciones-colombia', pais: 'CO', titulo: 'Calculadora de vacaciones Colombia (15 días hábiles)',
    desc: 'Calcula el pago de tus vacaciones en Colombia: 15 días hábiles por año de servicio, sobre el salario ordinario sin auxilio de transporte.',
    campos: [['sal', 'Salario mensual ordinario (sin auxilio de transporte)', 1750905], ['dias', 'Días trabajados (360 = año completo)', 360]],
    fn: v => { const d = Math.max(v.dias, 0); return [['Días hábiles de vacaciones causados', 15 * d / 360, 'n'], ['Pago de las vacaciones', v.sal * d / 720, 'm']]; },
    texto: '<p>Todo trabajador con contrato de trabajo en Colombia tiene derecho a quince días hábiles consecutivos de descanso remunerado por cada año de servicios, según el artículo 186 del Código Sustantivo del Trabajo. Los días hábiles son los de la semana laboral de la empresa, de modo que los domingos y festivos no se cuentan como días de vacaciones. Si el contrato termina antes de cumplir el año, el trabajador recibe en dinero la parte proporcional al tiempo trabajado.</p><p>El valor se calcula con el salario ordinario que el trabajador devenga en el momento de salir a descansar; no se incluye el auxilio de transporte ni las horas extras. Como quince días hábiles equivalen a medio mes de salario por año, la fórmula divide entre 720, el doble del año comercial de 360 días. Por ejemplo, con un salario de $1.000.000 y un año completo, las vacaciones valen $500.000. Compensar las vacaciones en dinero solo se permite en casos limitados, como la mitad del periodo o la terminación del contrato.</p><p><b>Fórmula:</b> pago = salario mensual × días trabajados ÷ 720.</p>',
    fuente: 'Código Sustantivo del Trabajo de Colombia, artículos 186 a 192. Resultado referencial.',
  },
  // ---- Agregadas 2026-12-18 ----
  {
    slug: 'calculadora-de-edad', pais: 'XX', titulo: 'Calculadora de edad exacta (años, meses y días)',
    desc: 'Calcula tu edad exacta en años, meses y días a partir de tu fecha de nacimiento y una fecha de referencia, y cuántos días has vivido.',
    campos: [['nac', 'Fecha de nacimiento', '1990-05-15', 'fecha'], ['ref', 'Calcular la edad a la fecha de', '2026-12-18', 'fecha']],
    fn: v => { const p = s => s.split('-').map(Number); const [y1, m1, d1] = p(v.nac), [y2, m2, d2] = p(v.ref); const tot = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000); if (!(tot >= 0)) return [['La fecha de referencia debe ser posterior al nacimiento', 0, 'e']]; let a = y2 - y1, m = m2 - m1, d = d2 - d1; if (d < 0) { m--; d += new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate(); } if (m < 0) { a--; m += 12; } return [['Años cumplidos', a, 'e'], ['Meses adicionales', m, 'e'], ['Días adicionales', d, 'e'], ['Total de días vividos', tot, 'e'], ['Total de semanas completas', Math.floor(tot / 7), 'e']]; },
    texto: '<p>La edad exacta de una persona se mide con el calendario: se cuentan los años completos transcurridos desde la fecha de nacimiento, luego los meses completos que sobran y, por último, los días restantes. Esta calculadora hace esa resta con el calendario gregoriano, el que se usa de manera oficial en todos los países de habla hispana, y por eso respeta los meses de distinta duración y los años bisiestos. Si el día del mes de la fecha de referencia es menor que el del nacimiento, se toma prestado un mes y se suman los días del mes anterior, que es el método habitual en trámites y formularios.</p><p>Además de los años, meses y días, la herramienta muestra el total de días que han pasado entre ambas fechas y las semanas completas. Puedes cambiar la fecha de referencia para averiguar cuántos años tendrás en una fecha futura, qué edad tenía alguien en un evento pasado o si cumples el requisito de edad de un trámite, una jubilación o una inscripción escolar. Recuerda que cada institución puede tener su propia regla para contar la edad en casos especiales, por ejemplo el 29 de febrero; verifica el criterio con quien pide el dato.</p><p><b>Método:</b> años = diferencia de años; si el mes o el día todavía no llegan, se resta uno y se completa con meses y días.</p>',
    fuente: 'Aritmética del calendario gregoriano (norma ISO 8601 para fechas). Para trámites oficiales confirma el criterio de la institución.',
  },
  {
    slug: 'calculadora-de-dias-entre-fechas', pais: 'XX', titulo: 'Calculadora de días entre dos fechas',
    desc: 'Calcula cuántos días, semanas y meses hay entre dos fechas, con la opción de contar o no el día inicial.',
    campos: [['ini', 'Fecha inicial', '2026-01-01', 'fecha'], ['fin', 'Fecha final', '2026-12-31', 'fecha'], ['inc', 'Contar también el día inicial (1 = sí, 0 = no)', 0]],
    fn: v => { const p = s => s.split('-').map(Number); const [y1, m1, d1] = p(v.ini), [y2, m2, d2] = p(v.fin); const dif = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000); const t = Math.abs(dif) + (v.inc == 1 ? 1 : 0); return [['Días entre las dos fechas' + (v.inc == 1 ? ' (contando el día inicial)' : ''), t, 'e'], ['Semanas completas', Math.floor(t / 7), 'e'], ['Días sobrantes de esas semanas', t % 7, 'e'], ['Aproximado en meses (días ÷ 30,44)', t / 30.44, 'n2'], ['Orden de las fechas (1 = normal, -1 = la final es anterior)', dif < 0 ? -1 : 1, 'e']]; },
    texto: '<p>Saber cuántos días hay entre dos fechas sirve para muchas situaciones cotidianas: contar los días que faltan para un viaje, medir el plazo de un contrato, calcular los días de mora de un pago o el tiempo transcurrido en un proyecto. La herramienta resta las dos fechas completas del calendario, así que incluye automáticamente los años bisiestos y los meses de 28, 29, 30 o 31 días, algo que es fácil de equivocar al contar a mano.</p><p>Por defecto cuenta los días transcurridos, es decir, la diferencia simple: del 1 al 2 de enero hay un día. Si tu trámite o contrato establece que se cuentan ambos extremos, activa la opción de contar el día inicial y el resultado aumentará en uno. Si colocas la fecha final antes de la inicial, el resultado se muestra igualmente como cantidad positiva y se indica el orden invertido. El resultado en meses es solo aproximado, pues se calcula con el mes promedio de 30,44 días. Esta calculadora cuenta días naturales; no descuenta sábados, domingos ni feriados, que cambian según el país y la empresa.</p><p><b>Fórmula:</b> días = fecha final − fecha inicial (en días naturales), más 1 si se cuenta el día inicial.</p>',
    fuente: 'Aritmética del calendario gregoriano (norma ISO 8601). Para plazos legales revisa cómo la ley aplicable cuenta los días.',
  },
  {
    slug: 'porcentaje-a-fraccion', pais: 'XX', titulo: 'Conversor de porcentaje a fracción y decimal',
    desc: 'Convierte un porcentaje en fracción simplificada y en número decimal, por ejemplo 12,5 % = 1/8 = 0,125.',
    campos: [['pct', 'Porcentaje (%), hasta 4 decimales', 12.5]],
    fn: v => { const g = (a, b) => b ? g(b, a % b) : a; const num = Math.round(Math.abs(v.pct) * 10000), den = 1000000; const d = g(num, den) || 1; const n = num / d, dd = den / d; return [['Fracción simplificada', (v.pct < 0 ? '-' : '') + (num === 0 ? '0' : n + '/' + dd), 't'], ['Numerador', n, 'e'], ['Denominador', dd, 'e'], ['Número decimal', String(v.pct / 100), 't']]; },
    texto: '<p>Un porcentaje es una fracción cuyo denominador es 100: decir 25 % significa 25 de cada 100, es decir, 25/100. Para convertirlo en una fracción útil hay que simplificarla dividiendo numerador y denominador entre su máximo común divisor, lo que da 1/4. Esta calculadora hace ese procedimiento automáticamente, incluso cuando el porcentaje trae decimales: 12,5 % se escribe primero como 125/1000 y luego se reduce a 1/8.</p><p>Además de la fracción, muestra el número decimal equivalente, que se obtiene dividiendo el porcentaje entre 100. Así, 12,5 % es 0,125, y 75 % es 0,75. Esta conversión es útil en matemáticas escolares, en recetas, en descuentos o al interpretar encuestas, donde a veces resulta más claro decir tres cuartas partes que 75 %. Algunos porcentajes, como 33,33 %, dan fracciones grandes porque en realidad son aproximaciones de 1/3; en ese caso la fracción mostrada es exacta para el valor escrito, no para el tercio exacto. Los porcentajes negativos se convierten con signo negativo.</p><p><b>Pasos:</b> porcentaje ÷ 100 = fracción; dividir numerador y denominador entre su máximo común divisor.</p>',
    fuente: 'Aritmética básica: definición de porcentaje y simplificación de fracciones con el máximo común divisor.',
  },
  // ---- Agregadas 2026-12-19 ----
  {
    slug: 'iva-chile', pais: 'CL', titulo: 'Calculadora de IVA Chile 19 %',
    desc: 'Calcula el IVA de 19 % en Chile: agrega el impuesto a un precio neto o separa el IVA de un precio final que ya lo incluye.',
    campos: [['monto', 'Monto', 100000], ['modo', 'Qué es el monto (1 = precio NETO sin IVA, 2 = precio FINAL con IVA)', 1]],
    fn: v => v.modo == 2 ? [['Neto sin IVA', v.monto / 1.19, 'm'], ['IVA (19 %)', v.monto - v.monto / 1.19, 'm'], ['Total con IVA', v.monto, 'm']] : [['Neto sin IVA', v.monto, 'm'], ['IVA (19 %)', v.monto * 0.19, 'm'], ['Total con IVA', v.monto * 1.19, 'm']],
    texto: '<p>En Chile el Impuesto al Valor Agregado se regula en el Decreto Ley 825 de 1974, la Ley sobre Impuesto a las Ventas y Servicios. Su artículo 14 establece que los contribuyentes pagan el impuesto con una tasa de 19 % sobre la base imponible. Esa tasa rige desde octubre de 2003 y se aplica a la venta de bienes y a la prestación de servicios gravados, salvo las operaciones exentas o no afectas que la propia ley enumera.</p><p>Cuando conoces el precio neto, el IVA es el neto multiplicado por 0,19 y el total es el neto por 1,19. En el comercio chileno es habitual ver precios finales con IVA incluido; para recuperar el neto no sirve restar 19 % del total, porque el porcentaje se calcula sobre el neto y no sobre el precio final: hay que dividir entre 1,19. Un precio final de $119.000 equivale a $100.000 netos más $19.000 de IVA. La calculadora aplica solo la tasa general y no considera impuestos adicionales a ciertos productos, como alcoholes o bebidas azucaradas, ni exenciones.</p><p><b>Fórmulas:</b> total = neto × 1,19; neto = total ÷ 1,19; IVA = total − neto.</p>',
    fuente: 'Decreto Ley 825 de 1974 (Chile), artículo 14, tasa de 19 %; Servicio de Impuestos Internos (SII).',
  },
  {
    slug: 'itbms-panama', pais: 'PA', titulo: 'Calculadora de ITBMS Panamá 7 %',
    desc: 'Calcula el ITBMS de 7 % en Panamá: suma el impuesto a un precio sin ITBMS o sepáralo de un precio que ya lo incluye.',
    campos: [['monto', 'Monto', 100], ['modo', 'Qué es el monto (1 = precio SIN ITBMS, 2 = precio CON ITBMS)', 1]],
    fn: v => v.modo == 2 ? [['Base sin ITBMS', v.monto / 1.07, 'm'], ['ITBMS (7 %)', v.monto - v.monto / 1.07, 'm'], ['Total con ITBMS', v.monto, 'm']] : [['Base sin ITBMS', v.monto, 'm'], ['ITBMS (7 %)', v.monto * 0.07, 'm'], ['Total con ITBMS', v.monto * 1.07, 'm']],
    texto: '<p>En Panamá el equivalente del IVA es el Impuesto de Transferencia de Bienes Corporales Muebles y la Prestación de Servicios, conocido como ITBMS, regulado en el artículo 1057-V del Código Fiscal. La Dirección General de Ingresos (DGI) indica que la tarifa general es de 7 % desde el 1 de julio de 2010, según la Ley 8 de 2010. Existen tarifas distintas para algunos rubros, como bebidas alcohólicas, hospedaje o tabaco, y operaciones exentas, por lo que esta calculadora cubre únicamente la tarifa general.</p><p>Si el precio no incluye el impuesto, el ITBMS se obtiene multiplicando la base por 0,07 y el total por 1,07. Si ya lo incluye, para encontrar la base no basta restar el 7 % del total: se divide entre 1,07. Así, un total de B/. 107,00 corresponde a B/. 100,00 de base y B/. 7,00 de impuesto. Recuerda que los prestadores de servicios con ingresos brutos anuales por debajo del umbral legal no son contribuyentes, y que el cálculo para importaciones parte del valor CIF más los gravámenes aduaneros.</p><p><b>Fórmulas:</b> total = base × 1,07; base = total ÷ 1,07; ITBMS = total − base.</p>',
    fuente: 'Código Fiscal de Panamá, artículo 1057-V (tarifa de 7 % desde el 1 de julio de 2010, Ley 8 de 2010); Dirección General de Ingresos (DGI), MEF.',
  },
  {
    slug: 'iva-uruguay', pais: 'UY', titulo: 'Calculadora de IVA Uruguay (22 % y 10 %)',
    desc: 'Calcula el IVA en Uruguay con la tasa básica de 22 % o la tasa mínima de 10 %, sumándolo a un precio o desglosándolo de uno que ya lo incluye.',
    campos: [['monto', 'Monto', 1000], ['tasa', 'Tasa de IVA (22 = básica, 10 = mínima)', 22], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => { const r = v.tasa / 100; const base = v.modo == 2 ? v.monto / (1 + r) : v.monto; return [['Base sin IVA', base, 'm'], ['IVA (' + v.tasa + ' %)', base * r, 'm'], ['Total con IVA', base * (1 + r), 'm']]; },
    texto: '<p>En Uruguay el Impuesto al Valor Agregado es administrado por la Dirección General Impositiva (DGI). Según la DGI, la tasa básica es de 22 % y se aplica a la mayoría de los bienes y servicios gravados; una tasa mínima de 10 % rige para un grupo definido de operaciones, por ejemplo los servicios de salud prestados por profesionales habilitados y los medicamentos de uso humano. Las exportaciones y otras operaciones están exoneradas o no gravadas. Si un bien o servicio no figura en el listado de tasa mínima, corresponde la tasa básica.</p><p>La calculadora te deja escoger entre 22 y 10. Con un precio sin impuesto, el IVA es la base multiplicada por la tasa; con un precio final, la base se obtiene dividiendo entre uno más la tasa (1,22 o 1,10), no restando el porcentaje al total. Por ejemplo, $1.220 con IVA básico equivale a $1.000 de base y $220 de impuesto. No considera beneficios por pago con medios electrónicos ni el régimen de pequeñas empresas: confirma la normativa vigente en la DGI antes de facturar.</p><p><b>Fórmulas:</b> IVA = base × tasa ÷ 100; base = total ÷ (1 + tasa ÷ 100).</p>',
    fuente: 'Dirección General Impositiva (DGI) de Uruguay: tasa básica 22 % y tasa mínima 10 % del IVA. Verifica en la DGI la tasa aplicable a tu operación.',
  },
  {
    slug: 'iva-el-salvador', pais: 'SV', titulo: 'Calculadora de IVA El Salvador 13 %',
    desc: 'Calcula el IVA de 13 % en El Salvador: suma el impuesto a un precio sin IVA o sepáralo de un precio final que ya lo incluye.',
    campos: [['monto', 'Monto', 100], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IVA', v.monto / 1.13, 'm'], ['IVA (13 %)', v.monto - v.monto / 1.13, 'm'], ['Total con IVA', v.monto, 'm']] : [['Base sin IVA', v.monto, 'm'], ['IVA (13 %)', v.monto * 0.13, 'm'], ['Total con IVA', v.monto * 1.13, 'm']],
    texto: '<p>En El Salvador el Impuesto a la Transferencia de Bienes Muebles y a la Prestación de Servicios, conocido simplemente como IVA, se rige por la ley del mismo nombre, administrada por el Ministerio de Hacienda. El artículo 54 de esa ley establece que la tasa del impuesto es de trece por ciento (13 %) y que se aplica sobre la base imponible de cada operación gravada. Hay operaciones exentas, como ciertas exportaciones o servicios específicos, que esta calculadora no distingue: solo aplica la tasa general.</p><p>Si tienes un precio sin impuesto, el IVA es ese monto por 0,13 y el total es el monto por 1,13. Si el precio ya incluye el impuesto, no basta restar el 13 % del total; la base se obtiene dividiendo entre 1,13, porque el porcentaje se calculó sobre la base y no sobre el total. Por ejemplo, un total de US$ 113,00 corresponde a US$ 100,00 de base y US$ 13,00 de IVA. Recuerda que las reglas de facturación, crédito fiscal y retenciones se confirman siempre con el Ministerio de Hacienda.</p><p><b>Fórmulas:</b> total = base × 1,13; base = total ÷ 1,13; IVA = total − base.</p>',
    fuente: 'Ley del Impuesto a la Transferencia de Bienes Muebles y a la Prestación de Servicios (El Salvador), artículo 54, tasa de 13 %; Ministerio de Hacienda.',
  },
  {
    slug: 'itbis-republica-dominicana', pais: 'DO', titulo: 'Calculadora de ITBIS República Dominicana 18 %',
    desc: 'Calcula el ITBIS de 18 % en República Dominicana: agrégalo a un precio sin impuesto o sepáralo de un precio que ya lo incluye.',
    campos: [['monto', 'Monto', 100], ['modo', 'Qué es el monto (1 = precio SIN ITBIS, 2 = precio CON ITBIS)', 1]],
    fn: v => v.modo == 2 ? [['Base sin ITBIS', v.monto / 1.18, 'm'], ['ITBIS (18 %)', v.monto - v.monto / 1.18, 'm'], ['Total con ITBIS', v.monto, 'm']] : [['Base sin ITBIS', v.monto, 'm'], ['ITBIS (18 %)', v.monto * 0.18, 'm'], ['Total con ITBIS', v.monto * 1.18, 'm']],
    texto: '<p>En República Dominicana el impuesto al consumo equivalente al IVA es el ITBIS, Impuesto sobre Transferencia de Bienes Industrializados y Servicios, administrado por la Dirección General de Impuestos Internos (DGII). Según la DGII, a partir de 2016 la tasa general aplicable a las transferencias de bienes gravados y a la prestación de servicios gravados es de 18 %, conforme a los párrafos I y II del artículo 23 de la Ley 253-12. Esa misma ley creó una tasa reducida de 16 % para un grupo limitado de productos, y existen bienes y servicios exentos, que esta calculadora no considera: aplica solo la tasa general de 18 %.</p><p>Con un precio sin impuesto, el ITBIS es el monto por 0,18 y el total es el monto por 1,18. Si el precio ya lo incluye, la base se calcula dividiendo entre 1,18 y no restando 18 % del total. Así, RD$ 1.180,00 con ITBIS equivalen a RD$ 1.000,00 de base más RD$ 180,00 de impuesto. Para facturar con comprobantes fiscales y declarar el impuesto, confirma las normas vigentes directamente en la DGII.</p><p><b>Fórmulas:</b> total = base × 1,18; base = total ÷ 1,18; ITBIS = total − base.</p>',
    fuente: 'Dirección General de Impuestos Internos (DGII), página del ITBIS: tasa de 18 % desde 2016, Ley 253-12, artículo 23.',
  },
  {
    slug: 'iva-bolivia', pais: 'BO', titulo: 'Calculadora de IVA Bolivia 13 %',
    desc: 'Calcula el IVA de 13 % en Bolivia: suma el impuesto a un precio sin IVA o separa el IVA de un precio final que ya lo incluye.',
    campos: [['monto', 'Monto', 100], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IVA', v.monto / 1.13, 'm'], ['IVA (13 %)', v.monto - v.monto / 1.13, 'm'], ['Total con IVA', v.monto, 'm']] : [['Base sin IVA', v.monto, 'm'], ['IVA (13 %)', v.monto * 0.13, 'm'], ['Total con IVA', v.monto * 1.13, 'm']],
    texto: '<p>En Bolivia el Impuesto al Valor Agregado está regulado por la Ley 843 de Reforma Tributaria, en su texto ordenado que publica el Servicio de Impuestos Nacionales (SIN). El artículo 15 de esa ley fija una alícuota general única de trece por ciento (13 %) sobre el precio neto de venta de los bienes, de los servicios prestados o de los contratos de obras. La ley también define hechos generadores, exenciones y reglas de crédito fiscal que esta calculadora no abarca: se limita a aplicar la alícuota general.</p><p>Con un precio neto, el IVA se calcula como el monto por 0,13 y el total como el monto por 1,13. Si el precio ya incluye el impuesto, para hallar el neto debes dividir entre 1,13; restar 13 % al total daría un resultado incorrecto. Por ejemplo, Bs 113,00 con IVA son Bs 100,00 netos y Bs 13,00 de impuesto. Antes de emitir facturas o declarar, consulta con el SIN y con tu contador las normas vigentes, porque pueden existir disposiciones reglamentarias adicionales.</p><p><b>Fórmulas:</b> total = neto × 1,13; neto = total ÷ 1,13; IVA = total − neto.</p>',
    fuente: 'Ley 843 de Reforma Tributaria (Bolivia), texto ordenado publicado por el Servicio de Impuestos Nacionales, artículo 15, alícuota de 13 %.',
  },
  {
    slug: 'iva-ecuador', pais: 'EC', titulo: 'Calculadora de IVA Ecuador 15 %',
    desc: 'Calcula el IVA de 15 % en Ecuador: suma el impuesto a un precio sin IVA o sepáralo de un precio final que ya lo incluye.',
    campos: [['monto', 'Monto', 100], ['modo', 'Qué es el monto (1 = precio SIN IVA, 2 = precio CON IVA)', 1]],
    fn: v => v.modo == 2 ? [['Base sin IVA', v.monto / 1.15, 'm'], ['IVA (15 %)', v.monto - v.monto / 1.15, 'm'], ['Total con IVA', v.monto, 'm']] : [['Base sin IVA', v.monto, 'm'], ['IVA (15 %)', v.monto * 0.15, 'm'], ['Total con IVA', v.monto * 1.15, 'm']],
    texto: '<p>En Ecuador el Impuesto al Valor Agregado lo administra el Servicio de Rentas Internas (SRI). La tarifa general se fijó en 15 % por decreto ejecutivo desde abril de 2024, y el SRI ha indicado en sus circulares, entre ellas la NAC-DGECCGC25-00000006, que mientras no exista un nuevo decreto que la modifique se mantiene vigente la última tarifa establecida, es decir 15 %. Algunos bienes y servicios tienen tarifa 0 % o están exentos, por ejemplo ciertos alimentos básicos, medicinas y servicios de salud, y esta calculadora no los trata: aplica solo la tarifa general.</p><p>Si el precio no incluye impuesto, el IVA es el monto por 0,15 y el total es el monto por 1,15. Si ya está incluido, la base se obtiene dividiendo entre 1,15, no restando el 15 % del total. Con US$ 115,00 finales, la base es US$ 100,00 y el IVA US$ 15,00. Como la tarifa depende de decretos del Ejecutivo, conviene confirmar la vigente en el sitio del SRI antes de facturar o declarar.</p><p><b>Fórmulas:</b> total = base × 1,15; base = total ÷ 1,15; IVA = total − base.</p>',
    fuente: 'Servicio de Rentas Internas (SRI) de Ecuador: tarifa general de IVA de 15 % vigente según circular NAC-DGECCGC25-00000006 (diciembre de 2025). Confirma la tarifa vigente en sri.gob.ec.',
  },
  // ---- Agregadas 2026-12-21 ----
  {
    slug: 'variacion-porcentual', pais: 'XX', titulo: 'Calculadora de variación porcentual (aumento o disminución)',
    desc: 'Calcula en cuánto por ciento subió o bajó un valor entre dos momentos: precios, sueldos, ventas o cualquier cifra.',
    campos: [['ini', 'Valor inicial', 80], ['fin', 'Valor final', 100]],
    fn: v => [['Variación porcentual', v.ini === 0 ? 0 : (v.fin - v.ini) / Math.abs(v.ini) * 100, 'p'], ['Diferencia absoluta', v.fin - v.ini, 'n'], ['Factor multiplicador (final ÷ inicial)', v.ini === 0 ? 0 : v.fin / v.ini, 'n']],
    texto: '<p>La variación porcentual indica cuánto cambió una cantidad con respecto a su valor de partida, expresado en porcentaje. Si un artículo costaba 80 y ahora cuesta 100, la diferencia es de 20 unidades, y esas 20 unidades representan la cuarta parte de 80; por eso el aumento es de 25 %. Si el valor final es menor que el inicial el resultado es negativo y se interpreta como una disminución. Es la medida que se usa para comparar precios entre meses, el crecimiento de ventas, el ajuste de un sueldo o la inflación acumulada entre dos fechas.</p><p>Un detalle importante es que la base siempre es el valor inicial. Por eso un aumento de 25 % seguido de una baja de 25 % no regresa al punto de partida: 100 sube a 125 y luego baja a 93,75. El factor multiplicador resume el cambio en un solo número: 1,25 significa subir 25 %, y 0,8 significa bajar 20 %. Si el valor inicial es cero la variación porcentual no está definida, y la calculadora muestra cero.</p><p><b>Fórmula:</b> variación % = (valor final − valor inicial) ÷ |valor inicial| × 100.</p>',
    fuente: 'Aritmética básica: definición de variación relativa (cambio dividido entre el valor inicial), como se enseña en textos de matemática y estadística.',
  },
  {
    slug: 'conversor-de-temperatura', pais: 'XX', titulo: 'Conversor de temperatura: Celsius, Fahrenheit y Kelvin',
    desc: 'Convierte una temperatura entre grados Celsius, Fahrenheit y Kelvin con las fórmulas estándar.',
    campos: [['t', 'Temperatura', 25], ['modo', 'Unidad de origen (1 = Celsius, 2 = Fahrenheit, 3 = Kelvin)', 1]],
    fn: v => { const c = v.modo == 2 ? (v.t - 32) * 5 / 9 : v.modo == 3 ? v.t - 273.15 : v.t; return [['Grados Celsius (°C)', c, 'n'], ['Grados Fahrenheit (°F)', c * 9 / 5 + 32, 'n'], ['Kelvin (K)', c + 273.15, 'n']]; },
    texto: '<p>Las tres escalas de temperatura más usadas son Celsius, Fahrenheit y Kelvin. El Kelvin es la unidad de temperatura termodinámica del Sistema Internacional de Unidades y su cero corresponde al cero absoluto; el grado Celsius tiene el mismo tamaño que el kelvin, pero su cero se sitúa en 273,15 K, cerca del punto de congelación del agua. La escala Fahrenheit, común en Estados Unidos, usa grados más pequeños: entre la congelación y la ebullición del agua hay 100 grados Celsius pero 180 grados Fahrenheit.</p><p>Para convertir se pasa primero a Celsius y de ahí a la escala deseada. De Fahrenheit a Celsius se resta 32 y se multiplica por 5/9; de Celsius a Fahrenheit se multiplica por 9/5 y se suma 32; de Celsius a Kelvin se suma 273,15. Por ejemplo, 25 °C equivalen a 77 °F y a 298,15 K, y 98,6 °F son 37 °C. Esta herramienta no valida que la temperatura esté por encima del cero absoluto, así que revisa que el dato tenga sentido físico.</p><p><b>Fórmulas:</b> °F = °C × 9/5 + 32; K = °C + 273,15.</p>',
    fuente: 'Sistema Internacional de Unidades (Oficina Internacional de Pesas y Medidas, BIPM): kelvin como unidad de temperatura; relación 0 °C = 273,15 K.',
  },
  {
    slug: 'area-y-perimetro-figuras', pais: 'XX', titulo: 'Calculadora de área y perímetro: círculo, rectángulo y triángulo rectángulo',
    desc: 'Calcula área y perímetro de un círculo, un rectángulo o un triángulo rectángulo con las fórmulas de geometría plana.',
    campos: [['modo', 'Figura (1 = círculo, 2 = rectángulo, 3 = triángulo rectángulo)', 2], ['a', 'Medida a (radio, largo o primer cateto)', 5], ['b', 'Medida b (ancho o segundo cateto; no se usa en el círculo)', 3]],
    fn: v => v.modo == 1 ? [['Área', Math.PI * v.a * v.a, 'n'], ['Perímetro (circunferencia)', 2 * Math.PI * v.a, 'n']] : v.modo == 3 ? [['Área', v.a * v.b / 2, 'n'], ['Perímetro', v.a + v.b + Math.hypot(v.a, v.b), 'n'], ['Hipotenusa', Math.hypot(v.a, v.b), 'n']] : [['Área', v.a * v.b, 'n'], ['Perímetro', 2 * (v.a + v.b), 'n']],
    texto: '<p>El área mide la superficie que encierra una figura plana y se expresa en unidades cuadradas, como metros cuadrados; el perímetro mide la longitud de su contorno y se expresa en unidades lineales. Las medidas deben estar en la misma unidad. Esta calculadora cubre tres casos frecuentes en tareas escolares, remodelaciones y compras de materiales: el círculo, el rectángulo y el triángulo rectángulo.</p><p>En el círculo, con radio r, el área es π por r al cuadrado y la circunferencia es 2 por π por r. En el rectángulo, con largo a y ancho b, el área es a por b y el perímetro es 2 por (a + b). En el triángulo rectángulo, con catetos a y b, el área es a por b entre 2, la hipotenusa sale del teorema de Pitágoras como la raíz de a al cuadrado más b al cuadrado, y el perímetro es la suma de los tres lados. Un rectángulo de 5 por 3 tiene 15 de área y 16 de perímetro; un triángulo con catetos 3 y 4 tiene hipotenusa 5, área 6 y perímetro 12.</p><p><b>Fórmulas:</b> círculo A = πr², P = 2πr; rectángulo A = a·b, P = 2(a+b); triángulo rectángulo A = a·b/2, c = √(a²+b²).</p>',
    fuente: 'Geometría euclidiana elemental: fórmulas de área y perímetro y teorema de Pitágoras.',
  },
  // ---- Agregadas 2026-12-22 ----
  {
    slug: 'conversor-de-longitud', pais: 'XX', titulo: 'Conversor de longitud: metros, kilómetros, pulgadas, pies, yardas y millas',
    desc: 'Convierte una longitud entre metros, kilómetros, centímetros, pulgadas, pies, yardas y millas con factores exactos.',
    campos: [['x', 'Longitud', 1], ['modo', 'Unidad de origen (1 = metros, 2 = kilómetros, 3 = centímetros, 4 = pulgadas, 5 = pies, 6 = yardas, 7 = millas)', 1]],
    fn: v => { const f = [1, 1, 1000, 0.01, 0.0254, 0.3048, 0.9144, 1609.344]; const m = v.x * (f[v.modo] || 1); return [['Metros (m)', m, 'n'], ['Kilómetros (km)', m / 1000, 'n'], ['Centímetros (cm)', m * 100, 'n'], ['Pulgadas (in)', m / 0.0254, 'n'], ['Pies (ft)', m / 0.3048, 'n'], ['Yardas (yd)', m / 0.9144, 'n'], ['Millas (mi)', m / 1609.344, 'n']]; },
    texto: '<p>El metro es la unidad de longitud del Sistema Internacional de Unidades y la que se usa en casi todos los países de habla hispana. En Estados Unidos y en algunos contextos, como la aviación, la construcción o el deporte, siguen usándose la pulgada, el pie, la yarda y la milla. Desde el acuerdo internacional de 1959 entre los países de habla inglesa, estas unidades se definen a partir del metro con valores exactos: una yarda mide 0,9144 metros, un pie mide 0,3048 metros, una pulgada mide 0,0254 metros (25,4 milímetros) y una milla terrestre mide 1609,344 metros.</p><p>La conversión consiste en pasar el valor a metros multiplicando por el factor de la unidad de origen y luego dividir entre el factor de la unidad deseada. Por ejemplo, una milla equivale a 1,609344 kilómetros, 5280 pies o 1760 yardas; un pie son 12 pulgadas, y una pulgada son 2,54 centímetros. Con 100 pulgadas se obtienen 2,54 metros. La calculadora muestra el resultado en las siete unidades a la vez, redondeado a dos decimales, de modo que para medidas muy pequeñas conviene cambiar a una unidad menor antes de convertir.</p><p><b>Fórmula:</b> metros = valor × factor de la unidad de origen; resultado = metros ÷ factor de la unidad destino.</p>',
    fuente: 'Oficina Internacional de Pesas y Medidas (BIPM) y acuerdo internacional de la yarda y la libra de 1959: 1 yd = 0,9144 m, 1 ft = 0,3048 m, 1 in = 25,4 mm, 1 mi = 1609,344 m.',
  },
  {
    slug: 'conversor-de-masa-peso', pais: 'XX', titulo: 'Conversor de masa: kilogramos, gramos, libras y onzas',
    desc: 'Convierte un peso entre kilogramos, gramos, libras, onzas y toneladas métricas con el factor exacto de la libra.',
    campos: [['x', 'Cantidad', 1], ['modo', 'Unidad de origen (1 = kilogramos, 2 = gramos, 3 = libras, 4 = onzas, 5 = toneladas métricas)', 1]],
    fn: v => { const f = [1, 1, 0.001, 0.45359237, 0.45359237 / 16, 1000]; const k = v.x * (f[v.modo] || 1); return [['Kilogramos (kg)', k, 'n'], ['Gramos (g)', k * 1000, 'n'], ['Libras (lb)', k / 0.45359237, 'n'], ['Onzas (oz)', k / 0.45359237 * 16, 'n'], ['Toneladas métricas (t)', k / 1000, 'n']]; },
    texto: '<p>El kilogramo es la unidad de masa del Sistema Internacional de Unidades y el gramo es su milésima parte. La libra avoirdupois, usada en Estados Unidos y en muchos comercios de Latinoamérica, se define de forma exacta desde 1959 como 0,45359237 kilogramos, y la onza es una dieciseisava parte de la libra, es decir 28,349523125 gramos. La tonelada métrica equivale a 1000 kilogramos. Conviene no confundirla con la tonelada corta estadounidense, que son 2000 libras, ni con la libra de algunos mercados locales, que puede tener otro valor tradicional.</p><p>Para convertir se lleva la cantidad a kilogramos y luego se divide entre el factor de la unidad que se busca. Un kilogramo equivale a 2,2046 libras o a 35,274 onzas; una libra equivale a 453,59 gramos; 10 libras son 4,54 kilogramos. Es útil para recetas, equipaje de avión, envíos, productos importados y control de peso corporal. En sentido estricto, kilogramo mide masa y no peso, pero en el uso cotidiano ambos términos se emplean como equivalentes en la superficie terrestre.</p><p><b>Fórmula:</b> kilogramos = cantidad × factor de origen; resultado = kilogramos ÷ factor de destino (1 lb = 0,45359237 kg).</p>',
    fuente: 'Oficina Internacional de Pesas y Medidas (BIPM), Sistema Internacional de Unidades, y acuerdo internacional de 1959: 1 lb = 0,45359237 kg exactos.',
  },
  {
    slug: 'mcd-y-mcm', pais: 'XX', titulo: 'Calculadora de MCD y MCM (máximo común divisor y mínimo común múltiplo)',
    desc: 'Calcula el máximo común divisor y el mínimo común múltiplo de dos números enteros positivos con el algoritmo de Euclides.',
    campos: [['a', 'Primer número entero', 12], ['b', 'Segundo número entero', 18]],
    fn: v => { const a = Math.abs(Math.round(v.a)), b = Math.abs(Math.round(v.b)); let x = a, y = b; while (y) { [x, y] = [y, x % y]; } return [['Máximo común divisor (MCD)', x, 'e'], ['Mínimo común múltiplo (MCM)', x === 0 ? 0 : a / x * b, 'e']]; },
    texto: '<p>El máximo común divisor (MCD) de dos números enteros es el mayor entero que divide a ambos sin dejar residuo. El mínimo común múltiplo (MCM) es el menor entero positivo que es múltiplo de los dos. Se usan sobre todo en fracciones: el MCD sirve para simplificar una fracción dividiendo numerador y denominador entre él, y el MCM sirve para encontrar un denominador común al sumar o restar fracciones. También aparecen en problemas de ciclos, como saber cada cuántos días coinciden dos eventos que se repiten cada 12 y cada 18 días.</p><p>La calculadora aplica el algoritmo de Euclides, descrito en los Elementos de Euclides: se divide el mayor entre el menor, se reemplaza el mayor por el menor y el menor por el residuo, y se repite hasta que el residuo sea cero; el último divisor es el MCD. Luego se usa la relación MCD × MCM = a × b. Con 12 y 18 el MCD es 6 y el MCM es 36. Con 21 y 6 el MCD es 3 y el MCM es 42. Dos números cuyo MCD es 1 se llaman primos entre sí. Los valores decimales se redondean al entero más cercano y los negativos se toman en valor absoluto.</p><p><b>Fórmulas:</b> MCD(a, b) = MCD(b, a mod b); MCM(a, b) = a × b ÷ MCD(a, b).</p>',
    fuente: 'Euclides, Elementos, libro VII (algoritmo de Euclides); relación MCD × MCM = a × b de la aritmética elemental.',
  },
  {
    slug: 'velocidad-distancia-tiempo', pais: 'XX', titulo: 'Calculadora de velocidad, distancia y tiempo',
    desc: 'Calcula la velocidad, la distancia o el tiempo de un recorrido a velocidad constante a partir de los otros dos datos.',
    campos: [['modo', 'Qué calcular (1 = velocidad, 2 = distancia, 3 = tiempo)', 2], ['vel', 'Velocidad (km/h)', 80], ['dist', 'Distancia (km)', 200], ['tiempo', 'Tiempo (horas)', 2.5]],
    fn: v => v.modo == 1 ? [['Velocidad (km/h)', v.tiempo === 0 ? 0 : v.dist / v.tiempo, 'n']] : v.modo == 3 ? [['Tiempo (horas)', v.vel === 0 ? 0 : v.dist / v.vel, 'n'], ['Tiempo (minutos)', v.vel === 0 ? 0 : v.dist / v.vel * 60, 'n']] : [['Distancia (km)', v.vel * v.tiempo, 'n']],
    texto: '<p>Cuando un objeto se mueve a velocidad constante, la distancia recorrida es igual a la velocidad multiplicada por el tiempo. Esta relación básica de la cinemática permite despejar cualquiera de las tres magnitudes si se conocen las otras dos: la velocidad es la distancia entre el tiempo, y el tiempo es la distancia entre la velocidad. Sirve para estimar la duración de un viaje por carretera, el ritmo de una carrera o cuánto se avanza en un trayecto a pie o en bicicleta.</p><p>Debes usar unidades coherentes: si la velocidad está en kilómetros por hora, la distancia va en kilómetros y el tiempo en horas. Un tiempo de 2,5 horas son 2 horas y 30 minutos, no 2 horas y 50 minutos. Por ejemplo, a 80 km/h durante 2,5 horas se recorren 200 km; para recorrer 200 km a 80 km/h hacen falta 2,5 horas, es decir 150 minutos; y recorrer 200 km en 2,5 horas implica una velocidad media de 80 km/h. El resultado es una velocidad media: en la práctica el tráfico, las paradas y los cambios de ritmo alargan el tiempo real del viaje. Solo se usa el campo que corresponde al modo elegido.</p><p><b>Fórmulas:</b> d = v × t; v = d ÷ t; t = d ÷ v.</p>',
    fuente: 'Cinemática elemental: movimiento rectilíneo uniforme, como se enseña en los textos de física de educación secundaria.',
  },
  // ---- Agregadas 2026-12-23 ----
  {
    slug: 'conversor-de-volumen', pais: 'XX', titulo: 'Conversor de volumen: litros, mililitros, metros cúbicos y galones',
    desc: 'Convierte un volumen entre litros, mililitros, metros cúbicos, galones, cuartos y onzas líquidas estadounidenses con factores exactos.',
    campos: [['x', 'Cantidad', 1], ['modo', 'Unidad de origen (1 = litros, 2 = mililitros, 3 = metros cúbicos, 4 = galones US, 5 = cuartos US, 6 = onzas líquidas US)', 4]],
    fn: v => { const f = [1, 1, 0.001, 1000, 3.785411784, 3.785411784 / 4, 3.785411784 / 128]; const l = v.x * (f[v.modo] || 1); return [['Litros (L)', l, 'n'], ['Mililitros (mL)', l * 1000, 'n'], ['Metros cúbicos (m³)', l / 1000, 'n'], ['Galones US (gal)', l / 3.785411784, 'n'], ['Cuartos US (qt)', l / 3.785411784 * 4, 'n'], ['Onzas líquidas US (fl oz)', l / 3.785411784 * 128, 'n']]; },
    texto: '<p>El litro es una unidad de volumen aceptada para uso con el Sistema Internacional y equivale exactamente a un decímetro cúbico, es decir, a la milésima parte de un metro cúbico. Un mililitro es la milésima parte de un litro y equivale a un centímetro cúbico. En Estados Unidos, y en productos importados como combustibles, aceites o bebidas, se usan además el galón líquido, el cuarto y la onza líquida. El galón líquido estadounidense se define como 231 pulgadas cúbicas; como la pulgada mide exactamente 0,0254 metros, el galón equivale exactamente a 3,785411784 litros.</p><p>Un galón se divide en 4 cuartos y en 128 onzas líquidas, por lo que un cuarto son 0,946352946 litros y una onza líquida son 29,5735 mililitros. La calculadora lleva la cantidad a litros multiplicando por el factor de la unidad de origen y luego divide entre el factor de cada unidad destino. Ejemplos: 1 galón son 3,79 litros; 1 metro cúbico son 1000 litros y unos 264,17 galones; 128 onzas líquidas son exactamente 1 galón. Atención: el galón imperial del Reino Unido (4,54609 litros) es distinto y no se incluye aquí; tampoco se usa el galón seco estadounidense.</p><p><b>Fórmula:</b> litros = cantidad × factor de origen; resultado = litros ÷ factor de destino (1 gal US = 3,785411784 L).</p>',
    fuente: 'Definición del galón estadounidense (231 in³) con la pulgada exacta de 25,4 mm, acuerdo internacional de 1959 y NIST Handbook 44, Apéndice C; litro = 1 dm³ (BIPM, SI).',
  },
  {
    slug: 'conversor-de-area', pais: 'XX', titulo: 'Conversor de área: metros cuadrados, hectáreas, acres y pies cuadrados',
    desc: 'Convierte una superficie entre metros cuadrados, hectáreas, kilómetros cuadrados, pies cuadrados, yardas cuadradas y acres.',
    campos: [['x', 'Superficie', 1], ['modo', 'Unidad de origen (1 = m², 2 = hectáreas, 3 = km², 4 = pies cuadrados, 5 = yardas cuadradas, 6 = acres)', 2]],
    fn: v => { const f = [1, 1, 10000, 1000000, 0.09290304, 0.83612736, 4046.8564224]; const m = v.x * (f[v.modo] || 1); return [['Metros cuadrados (m²)', m, 'n'], ['Hectáreas (ha)', m / 10000, 'n'], ['Kilómetros cuadrados (km²)', m / 1000000, 'n'], ['Pies cuadrados (ft²)', m / 0.09290304, 'n'], ['Yardas cuadradas (yd²)', m / 0.83612736, 'n'], ['Acres', m / 4046.8564224, 'n']]; },
    texto: '<p>El área de un terreno o de una vivienda se mide en metros cuadrados en casi todos los países de habla hispana. Para fincas y predios rurales se usa la hectárea, que equivale a un cuadrado de 100 metros por lado, es decir 10 000 metros cuadrados; un kilómetro cuadrado son 100 hectáreas. En Estados Unidos y en muchos anuncios inmobiliarios internacionales aparecen el pie cuadrado, la yarda cuadrada y el acre. Como el pie mide exactamente 0,3048 metros y la yarda 0,9144 metros, un pie cuadrado son 0,09290304 metros cuadrados y una yarda cuadrada son 0,83612736 metros cuadrados.</p><p>El acre internacional se define como 4840 yardas cuadradas, lo que da exactamente 4046,8564224 metros cuadrados, o 43 560 pies cuadrados. Una hectárea equivale entonces a unos 2,4711 acres, y un acre a unas 0,4047 hectáreas. La calculadora pasa la superficie a metros cuadrados y luego divide entre el factor de cada unidad. No confundas el acre internacional con el acre de agrimensura de Estados Unidos, que difiere en unas dos partes por millón, ni con unidades locales como la manzana o la caballería, que varían por país y no se incluyen.</p><p><b>Fórmula:</b> m² = superficie × factor de origen; resultado = m² ÷ factor de destino (1 ha = 10 000 m²; 1 acre = 4840 yd² = 4046,8564224 m²).</p>',
    fuente: 'BIPM, Sistema Internacional (hectárea = 10 000 m²); acuerdo internacional de 1959 (yarda = 0,9144 m, pie = 0,3048 m); acre = 4840 yd², NIST Handbook 44, Apéndice C.',
  },
  {
    slug: 'calculadora-de-imc', pais: 'XX', titulo: 'Calculadora de IMC (índice de masa corporal) según la OMS',
    desc: 'Calcula el índice de masa corporal con peso y estatura y muestra la categoría según los puntos de corte de la OMS para adultos.',
    campos: [['kg', 'Peso (kg)', 70], ['cm', 'Estatura (cm)', 175]],
    fn: v => { const m = v.cm / 100; const i = m > 0 ? v.kg / (m * m) : 0; const c = i === 0 ? 'Datos no válidos' : i < 18.5 ? 'Bajo peso (menos de 18,5)' : i < 25 ? 'Peso normal (18,5 a 24,9)' : i < 30 ? 'Sobrepeso (25,0 a 29,9)' : 'Obesidad (30,0 o más)'; return [['Índice de masa corporal (kg/m²)', i, 'n'], ['Categoría OMS para adultos', c, 't']]; },
    texto: '<p>El índice de masa corporal (IMC) relaciona el peso con la estatura y se usa como indicador general para detectar bajo peso, sobrepeso y obesidad en adultos. Se calcula dividiendo el peso en kilogramos entre la estatura en metros elevada al cuadrado. Una persona de 70 kg que mide 1,75 m tiene un IMC de 70 ÷ 3,0625 = 22,86, que cae en el rango de peso normal. La Organización Mundial de la Salud clasifica a los adultos así: menos de 18,5 es bajo peso; de 18,5 a 24,9 es peso normal; de 25,0 a 29,9 es sobrepeso; y 30,0 o más es obesidad.</p><p>Es importante entender sus límites. El IMC no distingue entre masa muscular y grasa, por lo que un deportista musculoso puede salir con sobrepeso sin tener exceso de grasa. Tampoco aplica igual a niños y adolescentes, que se evalúan con tablas de crecimiento por edad y sexo, ni a embarazadas; además, la OMS señala que el mismo valor puede reflejar distinto nivel de grasa corporal en distintas poblaciones. Úsalo solo como orientación y consulta a un profesional de la salud antes de tomar decisiones sobre tu peso. Ingresa la estatura en centímetros, por ejemplo 175 para 1,75 metros.</p><p><b>Fórmula:</b> IMC = peso (kg) ÷ estatura (m)².</p>',
    fuente: 'Organización Mundial de la Salud (OMS): clasificación del estado nutricional de adultos por IMC (bajo peso < 18,5; normal 18,5–24,9; sobrepeso ≥ 25; obesidad ≥ 30).',
  },
  // ---- Agregadas 2026-12-24 ----
  {
    slug: 'conversor-de-velocidad', pais: 'XX', titulo: 'Conversor de velocidad: km/h, m/s, millas por hora y nudos',
    desc: 'Convierte una velocidad entre kilómetros por hora, metros por segundo, millas por hora y nudos con factores exactos.',
    campos: [['x', 'Velocidad', 100], ['modo', 'Unidad de origen (1 = km/h, 2 = m/s, 3 = mph, 4 = nudos)', 1]],
    fn: v => { const f = [1, 1 / 3.6, 1, 0.44704, 1852 / 3600]; const ms = v.x * (f[v.modo] || f[1]); return [['Kilómetros por hora (km/h)', ms * 3.6, 'n'], ['Metros por segundo (m/s)', ms, 'n'], ['Millas por hora (mph)', ms / 0.44704, 'n'], ['Nudos (kt)', ms / (1852 / 3600), 'n']]; },
    texto: '<p>La velocidad se expresa en distintas unidades según el contexto. En las carreteras de los países de habla hispana se usan los kilómetros por hora; en física y en el Sistema Internacional, los metros por segundo; en Estados Unidos y el Reino Unido, las millas por hora; y en la navegación marítima y aérea, los nudos. Un nudo es una milla náutica por hora, y la milla náutica internacional mide exactamente 1852 metros, por lo que un nudo equivale a 1852 ÷ 3600 = 0,514444 metros por segundo, o 1,852 km/h.</p><p>La milla terrestre internacional mide exactamente 1609,344 metros, de modo que una milla por hora son exactamente 0,44704 metros por segundo, es decir 1,609344 km/h. Para pasar de km/h a m/s se divide entre 3,6, porque una hora tiene 3600 segundos y un kilómetro 1000 metros. Ejemplos: 100 km/h son 27,78 m/s y 62,14 mph; 60 mph son 96,56 km/h; 10 nudos son 18,52 km/h. La calculadora lleva la velocidad a metros por segundo y luego divide entre el factor de cada unidad destino, mostrando el resultado en las cuatro unidades a la vez.</p><p><b>Fórmula:</b> m/s = valor × factor de origen; resultado = m/s ÷ factor de destino (1 kt = 1852/3600 m/s; 1 mph = 0,44704 m/s; 1 km/h = 1/3,6 m/s).</p>',
    fuente: 'BIPM (SI) y acuerdos internacionales: milla náutica = 1852 m (Conferencia Hidrográfica Internacional, 1929), milla internacional = 1609,344 m (acuerdo de 1959).',
  },
  {
    slug: 'conversor-de-presion', pais: 'XX', titulo: 'Conversor de presión: pascal, bar, atmósfera y psi',
    desc: 'Convierte una presión entre pascales, kilopascales, bar, atmósferas estándar y libras por pulgada cuadrada (psi).',
    campos: [['x', 'Presión', 1], ['modo', 'Unidad de origen (1 = pascal, 2 = kilopascal, 3 = bar, 4 = atmósfera, 5 = psi)', 4]],
    fn: v => { const psi = 0.45359237 * 9.80665 / (0.0254 * 0.0254); const f = [1, 1, 1000, 100000, 101325, psi]; const p = v.x * (f[v.modo] || 1); return [['Pascales (Pa)', p, 'n'], ['Kilopascales (kPa)', p / 1000, 'n'], ['Bar', p / 100000, 'n'], ['Atmósferas estándar (atm)', p / 101325, 'n'], ['Libras por pulgada cuadrada (psi)', p / psi, 'n']]; },
    texto: '<p>La presión es la fuerza ejercida por unidad de superficie. Su unidad en el Sistema Internacional es el pascal, que equivale a un newton por metro cuadrado; como es muy pequeño, suele usarse el kilopascal (1000 Pa). El bar se define exactamente como 100 000 pascales y se usa en meteorología, buceo e industria. La atmósfera estándar, fijada por la Conferencia General de Pesas y Medidas, equivale exactamente a 101 325 pascales, o sea 1,01325 bar, y representa la presión media del aire a nivel del mar.</p><p>El psi (libra-fuerza por pulgada cuadrada) es la unidad habitual para la presión de neumáticos en América. Se deriva de la libra exacta de 0,45359237 kg, la gravedad estándar de 9,80665 m/s² y la pulgada de 0,0254 m, lo que da 6894,757293 pascales por psi. Así, 1 atmósfera son 101 325 Pa, 101,325 kPa, 1,01325 bar y unos 14,696 psi; y un neumático a 32 psi tiene unos 220,6 kPa o 2,21 bar. La calculadora lleva el valor a pascales y lo divide entre el factor de cada unidad. No se incluyen unidades basadas en columnas de mercurio, cuyo valor depende de condiciones de temperatura.</p><p><b>Fórmula:</b> Pa = valor × factor de origen; resultado = Pa ÷ factor de destino (1 bar = 100 000 Pa; 1 atm = 101 325 Pa; 1 psi = 6894,757 Pa).</p>',
    fuente: 'BIPM, Sistema Internacional (pascal); atmósfera estándar = 101 325 Pa (10.ª CGPM, 1954); bar = 10⁵ Pa; psi derivado de la libra de 1959 y la gravedad estándar de 9,80665 m/s² (NIST).',
  },
  {
    slug: 'consumo-de-combustible-l100km-mpg', pais: 'XX', titulo: 'Conversor de consumo de combustible: L/100 km, km/L y millas por galón',
    desc: 'Convierte el consumo de combustible entre litros por 100 km, kilómetros por litro y millas por galón estadounidense.',
    campos: [['x', 'Valor de consumo', 8], ['modo', 'Unidad de origen (1 = L/100 km, 2 = km/L, 3 = millas por galón US)', 1]],
    fn: v => { const k = 100 / 1.609344 * 3.785411784; const l = v.x <= 0 ? 0 : v.modo == 2 ? 100 / v.x : v.modo == 3 ? k / v.x : v.x; return [['Litros por 100 km (L/100 km)', l, 'n'], ['Kilómetros por litro (km/L)', l === 0 ? 0 : 100 / l, 'n'], ['Millas por galón US (mpg)', l === 0 ? 0 : k / l, 'n']]; },
    texto: '<p>El consumo de combustible se expresa de dos maneras opuestas. En Europa y en muchos países hispanos se indica cuántos litros gasta el vehículo cada 100 kilómetros (L/100 km): a menor valor, mayor eficiencia. En Estados Unidos se indica cuántas millas recorre con un galón (mpg): a mayor valor, mayor eficiencia. En varios países de Latinoamérica también se usan los kilómetros por litro. Por eso la conversión no es una simple multiplicación, sino una relación inversa.</p><p>Se obtiene a partir de dos definiciones exactas: una milla internacional mide 1,609344 kilómetros y un galón líquido estadounidense equivale a 3,785411784 litros. Recorrer 100 km son 62,137 millas, y con ellas se consumen 62,137 × 3,785411784 = 235,2146 litros si el rendimiento fuera de 1 mpg. De ahí: L/100 km = 235,2146 ÷ mpg, y mpg = 235,2146 ÷ (L/100 km). Ejemplos: 30 mpg equivalen a 7,84 L/100 km; 8 L/100 km equivalen a 12,5 km/L y a 29,4 mpg. El galón imperial británico (4,54609 L) da cifras distintas y no se usa aquí. Un consumo de cero o negativo no es válido.</p><p><b>Fórmulas:</b> km/L = 100 ÷ (L/100 km); mpg = 235,2146 ÷ (L/100 km), con 235,2146 = 100 ÷ 1,609344 × 3,785411784.</p>',
    fuente: 'Definiciones exactas: milla internacional = 1609,344 m y galón estadounidense = 3,785411784 L (acuerdo de 1959; NIST Handbook 44, Apéndice C); factor 235,215 verificado en tablas de eficiencia de combustible.',
  },
  {
    slug: 'ecuacion-de-segundo-grado', pais: 'XX', titulo: 'Calculadora de ecuación de segundo grado (fórmula general)',
    desc: 'Resuelve ax² + bx + c = 0 con la fórmula general: muestra el discriminante y las dos soluciones, reales o complejas.',
    campos: [['a', 'Coeficiente a (de x²)', 1], ['b', 'Coeficiente b (de x)', -3], ['c', 'Coeficiente c (término independiente)', 2]],
    fn: v => { const { a, b, c } = v; if (a === 0) return [['Aviso', 'Si a = 0 no es una ecuación de segundo grado', 't']]; const d = b * b - 4 * a * c; const r = x => String(Math.round(x * 1e6) / 1e6).replace('.', ','); if (d >= 0) { const s = Math.sqrt(d); return [['Discriminante (b² − 4ac)', d, 'n'], ['Solución x₁', (-b + s) / (2 * a), 'n'], ['Solución x₂', (-b - s) / (2 * a), 'n']]; } const re = -b / (2 * a), im = Math.sqrt(-d) / (2 * Math.abs(a)); return [['Discriminante (b² − 4ac)', d, 'n'], ['Solución x₁ (compleja)', r(re) + ' + ' + r(im) + 'i', 't'], ['Solución x₂ (compleja)', r(re) + ' − ' + r(im) + 'i', 't']]; },
    texto: '<p>Una ecuación de segundo grado o cuadrática tiene la forma ax² + bx + c = 0, con a distinto de cero. Sus soluciones se obtienen con la fórmula general: x = (−b ± √(b² − 4ac)) ÷ 2a. La expresión b² − 4ac se llama discriminante y determina la naturaleza de las raíces: si es positivo hay dos soluciones reales distintas; si es cero hay una solución real doble; y si es negativo no hay soluciones reales, sino dos soluciones complejas conjugadas.</p><p>Por ejemplo, para x² − 3x + 2 = 0 se tiene a = 1, b = −3 y c = 2. El discriminante es 9 − 8 = 1, la raíz cuadrada es 1 y las soluciones son (3 + 1) ÷ 2 = 2 y (3 − 1) ÷ 2 = 1. Para x² + 2x + 5 = 0 el discriminante es 4 − 20 = −16 y las soluciones son −1 + 2i y −1 − 2i. Para escribir una ecuación con términos faltantes, usa cero: x² − 9 = 0 tiene b = 0. La suma de las raíces es −b ÷ a y su producto es c ÷ a, lo que sirve para comprobar el resultado. Los valores se muestran redondeados a dos decimales; las raíces complejas, a seis.</p><p><b>Fórmula:</b> x = (−b ± √(b² − 4ac)) ÷ (2a).</p>',
    fuente: 'Álgebra elemental: fórmula general de la ecuación cuadrática y discriminante, como se presenta en los textos universitarios de álgebra (p. ej., University of Utah, Newcastle University, OpenText BC).',
  },
  {
    slug: 'conversor-de-energia', pais: 'XX', titulo: 'Conversor de energía: julios, calorías, kilovatios hora y BTU',
    desc: 'Convierte energía entre julios, kilojulios, calorías, kilocalorías, kilovatios hora y BTU.',
    campos: [['x', 'Cantidad de energía', 1], ['modo', 'Unidad de origen (1 = julio, 2 = kilojulio, 3 = caloría, 4 = kilocaloría, 5 = kWh, 6 = BTU)', 5]],
    fn: v => { const f = [0, 1, 1000, 4.184, 4184, 3600000, 1055.05585262]; const j = v.x * (f[v.modo] || 1); return [['Julios (J)', j / f[1], 'n'], ['Kilojulios (kJ)', j / f[2], 'n'], ['Calorías (cal)', j / f[3], 'n'], ['Kilocalorías (kcal)', j / f[4], 'n'], ['Kilovatios hora (kWh)', j / f[5], 'n'], ['BTU', j / f[6], 'n']]; },
    texto: '<p>La energía se mide en distintas unidades según el campo. El julio (J) es la unidad del Sistema Internacional. La caloría se usa en alimentos y química, el kilovatio hora aparece en el recibo de electricidad y el BTU se emplea en aires acondicionados y calefacción. Este conversor lleva la cantidad que escribes a julios y de ahí a las demás unidades, de modo que puedes comparar, por ejemplo, el contenido energético de un alimento con lo que consume un aparato eléctrico.</p><p>Los factores usados son: 1 kJ = 1000 J; 1 caloría termoquímica = 4,184 J (valor exacto); 1 kcal = 4184 J, que es la «caloría» de las etiquetas nutricionales; 1 kWh = 3 600 000 J (exacto, porque es un kilovatio durante 3600 segundos); y 1 BTU internacional = 1055,05585262 J. Ejemplos: 1 kWh equivale a 3600 kJ y a unas 860,4 kcal; 1 kcal equivale a 4,184 kJ. Existen otras definiciones de caloría (la de las tablas internacionales vale 4,1868 J), pero aquí se usa la termoquímica, la más habitual en nutrición. Un valor negativo se convierte con el mismo factor y representa energía cedida.</p><p><b>Fórmula:</b> energía en J = cantidad × factor de la unidad de origen; resultado = J ÷ factor de la unidad de destino.</p>',
    fuente: 'NIST Guide to the SI (caloría termoquímica = 4,184 J exactos) y APS, Energy Units (1 kWh = 3,6 × 10⁶ J); BTU internacional = 1055,05585262 J (tablas de conversión de unidades).',
  },
  {
    slug: 'conversor-de-potencia', pais: 'XX', titulo: 'Conversor de potencia: vatios, kilovatios y caballos de fuerza',
    desc: 'Convierte potencia entre vatios, kilovatios, caballos de fuerza (hp) y caballos de vapor métricos (CV).',
    campos: [['x', 'Cantidad de potencia', 100], ['modo', 'Unidad de origen (1 = vatio, 2 = kilovatio, 3 = hp mecánico, 4 = CV métrico)', 2]],
    fn: v => { const f = [0, 1, 1000, 745.699872, 735.49875]; const w = v.x * (f[v.modo] || 1); return [['Vatios (W)', w, 'n'], ['Kilovatios (kW)', w / 1000, 'n'], ['Caballos de fuerza mecánicos (hp)', w / f[3], 'n'], ['Caballos de vapor métricos (CV)', w / f[4], 'n']]; },
    texto: '<p>La potencia indica cuánta energía se usa o se entrega por unidad de tiempo. En el Sistema Internacional se mide en vatios (W) y kilovatios (kW), pero en motores y vehículos todavía se usan los caballos. Hay dos distintos: el caballo de fuerza mecánico (hp), común en Estados Unidos, y el caballo de vapor métrico (CV, también llamado PS o cv), usado en Europa y en muchas fichas técnicas en español. Confundirlos produce una diferencia de cerca del 1,4 %.</p><p>Las definiciones son exactas: 1 hp mecánico = 550 pies-libra fuerza por segundo = 745,699872 W; 1 CV métrico = 75 kilogramos fuerza metro por segundo = 735,49875 W (con la gravedad estándar de 9,80665 m/s²). Por eso 100 kW equivalen a unos 134,10 hp y a unos 135,96 CV, y 1 hp equivale a 1,01387 CV. El conversor pasa todo a vatios y luego divide entre el factor de cada unidad. Es útil para comparar motores, bombas o generadores publicados en unidades diferentes. Los caballos de potencia eléctrica (746 W) o de caldera no se incluyen.</p><p><b>Fórmula:</b> W = cantidad × factor de origen; resultado = W ÷ factor de destino.</p>',
    fuente: 'Definiciones: hp mecánico = 550 ft·lbf/s = 745,699872 W y CV métrico = 75 kgf·m/s = 735,49875 W (Wikipedia, Horsepower; Sengpielaudio, tabla de unidades de potencia).',
  },
  {
    slug: 'conversor-de-tiempo', pais: 'XX', titulo: 'Conversor de tiempo: segundos, minutos, horas, días y semanas',
    desc: 'Convierte una duración entre segundos, minutos, horas, días y semanas.',
    campos: [['x', 'Duración', 1], ['modo', 'Unidad de origen (1 = segundos, 2 = minutos, 3 = horas, 4 = días, 5 = semanas)', 3]],
    fn: v => { const f = [0, 1, 60, 3600, 86400, 604800]; const s = v.x * (f[v.modo] || 1); return [['Segundos', s / f[1], 'n'], ['Minutos', s / f[2], 'n'], ['Horas', s / f[3], 'n'], ['Días', s / f[4], 'n'], ['Semanas', s / f[5], 'n']]; },
    texto: '<p>Convertir entre unidades de tiempo es una tarea cotidiana: pasar horas de trabajo a minutos, calcular cuántos segundos tiene un día o expresar un plazo en semanas. A diferencia de las unidades del sistema métrico, el tiempo no es decimal: un minuto tiene 60 segundos, una hora tiene 60 minutos y un día tiene 24 horas, por lo que conviene un conversor que no obligue a hacer las multiplicaciones a mano.</p><p>La unidad base es el segundo, definido en el Sistema Internacional por la frecuencia de la transición hiperfina del cesio 133. Las demás se derivan de él por convención: 1 minuto = 60 s, 1 hora = 3600 s, 1 día = 86 400 s y 1 semana = 604 800 s. Ejemplos: 2,5 horas son 150 minutos y 9000 segundos; 1 semana son 168 horas; 1 día son 1440 minutos. Se excluyen meses y años a propósito, porque su duración varía (28 a 31 días; 365 o 366 días) y no existe un factor único; para fechas concretas usa la calculadora de días entre fechas. El día aquí es el día civil de 24 horas, sin segundos intercalares.</p><p><b>Fórmula:</b> segundos = cantidad × segundos de la unidad de origen; resultado = segundos ÷ segundos de la unidad de destino.</p>',
    fuente: 'BIPM, Folleto del SI (definición del segundo; minuto, hora y día como unidades aceptadas para uso con el SI: 1 min = 60 s, 1 h = 3600 s, 1 d = 86 400 s).',
  },
  {
    slug: 'teorema-de-pitagoras', pais: 'XX', titulo: 'Calculadora del teorema de Pitágoras (hipotenusa y catetos)',
    desc: 'Calcula la hipotenusa o un cateto de un triángulo rectángulo con el teorema de Pitágoras, y también su área y perímetro.',
    campos: [['modo', 'Qué calcular (1 = hipotenusa, 2 = un cateto)', 1], ['a', 'Cateto a (o cateto conocido)', 3], ['b', 'Cateto b (solo modo 1)', 4], ['c', 'Hipotenusa c (solo modo 2)', 5]],
    fn: v => { if (v.modo == 2) { if (v.c <= v.a || v.a <= 0) return [['Aviso', 'La hipotenusa debe ser mayor que el cateto y ambos positivos', 't']]; const b = Math.sqrt(v.c * v.c - v.a * v.a); return [['Cateto desconocido', b, 'n'], ['Área', v.a * b / 2, 'n'], ['Perímetro', v.a + b + v.c, 'n']]; } if (v.a <= 0 || v.b <= 0) return [['Aviso', 'Los catetos deben ser positivos', 't']]; const c = Math.hypot(v.a, v.b); return [['Hipotenusa', c, 'n'], ['Área', v.a * v.b / 2, 'n'], ['Perímetro', v.a + v.b + c, 'n']]; },
    texto: '<p>El teorema de Pitágoras establece que en un triángulo rectángulo el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos: a² + b² = c². La hipotenusa es el lado opuesto al ángulo recto y siempre es el más largo. Es una de las relaciones más usadas de la geometría: sirve para calcular la diagonal de una pantalla o de una habitación, la longitud de una escalera apoyada en una pared o la distancia en línea recta entre dos puntos de un plano.</p><p>Con el modo 1 se conocen los dos catetos y se obtiene c = √(a² + b²); con el modo 2 se conoce un cateto y la hipotenusa y se obtiene el otro cateto como b = √(c² − a²). Además se muestran el área, igual a cateto por cateto dividido entre dos, y el perímetro. Ejemplo clásico: catetos de 3 y 4 dan una hipotenusa de 5, área 6 y perímetro 12; con hipotenusa 13 y un cateto de 5, el otro cateto es 12. Las ternas como 3-4-5 o 5-12-13 se llaman ternas pitagóricas. Mide todos los lados en la misma unidad; el área saldrá en esa unidad al cuadrado.</p><p><b>Fórmulas:</b> c = √(a² + b²); b = √(c² − a²); área = a × b ÷ 2.</p>',
    fuente: 'Euclides, Elementos, libro I, proposición 47 (teorema de Pitágoras); texto estándar de geometría elemental.',
  },
  {
    slug: 'area-triangulo-heron', pais: 'XX', titulo: 'Calculadora del área de un triángulo con la fórmula de Herón',
    desc: 'Calcula el área, el perímetro y el semiperímetro de un triángulo a partir de sus tres lados con la fórmula de Herón.',
    campos: [['a', 'Lado a', 3], ['b', 'Lado b', 4], ['c', 'Lado c', 5]],
    fn: v => { const { a, b, c } = v; if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return [['Aviso', 'Los lados deben ser positivos y cumplir la desigualdad triangular (cada lado menor que la suma de los otros dos)', 't']]; const s = (a + b + c) / 2; return [['Área', Math.sqrt(s * (s - a) * (s - b) * (s - c)), 'n'], ['Perímetro', a + b + c, 'n'], ['Semiperímetro', s, 'n']]; },
    texto: '<p>La fórmula de Herón permite hallar el área de cualquier triángulo conociendo únicamente la longitud de sus tres lados, sin necesidad de medir la altura ni ningún ángulo. Se atribuye a Herón de Alejandría, quien la expuso en su obra Métrica, aunque es probable que se conociera siglos antes. Es muy útil en topografía, carpintería o jardinería, cuando solo se pueden medir los bordes de un terreno o de una pieza triangular.</p><p>El procedimiento tiene dos pasos. Primero se calcula el semiperímetro s, que es la mitad de la suma de los lados: s = (a + b + c) ÷ 2. Después se aplica el área = √(s × (s − a) × (s − b) × (s − c)). Ejemplo: con lados 3, 4 y 5, el semiperímetro es 6 y el área es √(6 × 3 × 2 × 1) = √36 = 6, igual que el resultado de base por altura entre dos. Con lados 13, 14 y 15, el semiperímetro es 21 y el área es 84. Para que exista el triángulo, cada lado debe ser menor que la suma de los otros dos; si no se cumple, la calculadora muestra un aviso en lugar de un resultado. Usa la misma unidad en los tres lados: el área saldrá en esa unidad al cuadrado.</p><p><b>Fórmula:</b> s = (a + b + c) ÷ 2; área = √(s(s − a)(s − b)(s − c)).</p>',
    fuente: 'Fórmula de Herón, Métrica (Herón de Alejandría); presentada en textos de geometría elemental y en MathWorld/Wikipedia (Heron\'s formula).',
  },
  {
    slug: 'conversor-de-angulos', pais: 'XX', titulo: 'Conversor de ángulos: grados, radianes y gradianes',
    desc: 'Convierte ángulos entre grados, radianes, gradianes (gon) y vueltas completas.',
    campos: [['x', 'Valor del ángulo', 180], ['modo', 'Unidad de origen (1 = grados, 2 = radianes, 3 = gradianes, 4 = vueltas)', 1]],
    fn: v => { const f = [0, Math.PI / 180, 1, Math.PI / 200, 2 * Math.PI]; const r = v.x * (f[v.modo] || f[1]); return [['Grados (°)', r * 180 / Math.PI, 'n'], ['Radianes (rad)', r, 'n'], ['Gradianes (gon)', r * 200 / Math.PI, 'n'], ['Vueltas completas', r / (2 * Math.PI), 'n']]; },
    texto: '<p>Los ángulos se miden con varias unidades según la disciplina. El grado sexagesimal, que divide la circunferencia en 360 partes, es el más conocido y se usa en la escuela, la navegación y el dibujo. El radián es la unidad del Sistema Internacional para el ángulo plano y es el que usan las matemáticas superiores, la física y la programación en funciones como seno y coseno. El gradián, también llamado gon, divide el ángulo recto en 100 partes y se emplea en topografía y agrimensura en algunos países.</p><p>Las equivalencias salen de la definición del grado: 1° = π ÷ 180 rad. Una vuelta completa son 360°, 2π radianes (aproximadamente 6,2832) y 400 gradianes. Por eso 180° equivalen a π radianes (3,1416) y a 200 gradianes, y un ángulo recto de 90° vale π ÷ 2 radianes (1,5708) o 100 gradianes. Otro ejemplo: 1 radián son unos 57,2958° y 1 gradián son 0,9°. Este conversor pasa el valor a radianes y de ahí a las demás unidades. Los resultados se muestran con dos decimales; si necesitas mayor precisión, usa el valor exacto en función de π. No se incluyen minutos ni segundos de arco.</p><p><b>Fórmulas:</b> radianes = grados × π ÷ 180; gradianes = grados × 200 ÷ 180.</p>',
    fuente: 'BIPM, Folleto del SI (el grado se define como 1° = (π/180) rad; el radián es la unidad SI del ángulo plano); el gon (gradián) = π/200 rad, listado como unidad reconocida en la práctica internacional (p. ej., Oficina Europea de Patentes, Anexo 2).',
  },
  {
    slug: 'volumen-de-cuerpos-geometricos', pais: 'XX', titulo: 'Calculadora de volumen: cubo, cilindro, esfera y cono',
    desc: 'Calcula el volumen de un cubo, un cilindro, una esfera o un cono con sus fórmulas estándar.',
    campos: [['modo', 'Cuerpo (1 = cubo, 2 = cilindro, 3 = esfera, 4 = cono)', 2], ['a', 'Arista (cubo) o radio (cilindro, esfera, cono)', 3], ['h', 'Altura (cilindro y cono)', 5]],
    fn: v => { const { a, h } = v; if (a <= 0 || ((v.modo == 2 || v.modo == 4) && h <= 0)) return [['Aviso', 'Las medidas deben ser positivas', 't']]; const P = Math.PI; if (v.modo == 1) return [['Volumen del cubo', a * a * a, 'n']]; if (v.modo == 3) return [['Volumen de la esfera', 4 / 3 * P * a * a * a, 'n']]; if (v.modo == 4) return [['Volumen del cono', P * a * a * h / 3, 'n']]; return [['Volumen del cilindro', P * a * a * h, 'n']]; },
    texto: '<p>El volumen mide el espacio que ocupa un cuerpo. Conocerlo sirve para saber cuánta agua cabe en un tanque cilíndrico, cuánta tierra se necesita para una maceta cónica, cuánto aire contiene un balón esférico o cuánto concreto lleva un cubo de cimentación. Esta calculadora cubre los cuatro cuerpos más comunes y devuelve el resultado en la unidad de longitud elevada al cubo: si mides en metros, obtendrás metros cúbicos, y 1 m³ equivale a 1000 litros.</p><p>Las fórmulas son estas: el cubo de arista a tiene volumen a³; el cilindro de radio r y altura h tiene volumen π × r² × h, es decir, el área de la base por la altura; la esfera de radio r tiene volumen (4 ÷ 3) × π × r³; y el cono de radio r y altura h ocupa un tercio del cilindro con la misma base y altura, o sea (1 ÷ 3) × π × r² × h. Ejemplos: un cubo de arista 3 tiene volumen 27; una esfera de radio 3, unos 113,10; un cilindro de radio 3 y altura 5, unos 141,37; un cono de radio 3 y altura 5, unos 47,12. Recuerda que se introduce el radio, no el diámetro: si tienes el diámetro, divídelo entre dos antes de calcular. En el cubo se ignora la altura.</p><p><b>Fórmulas:</b> cubo = a³; cilindro = πr²h; esfera = 4πr³ ÷ 3; cono = πr²h ÷ 3.</p>',
    fuente: 'Fórmulas estándar de geometría de sólidos, p. ej. NASA Glenn Research Center (Volume formulas), OpenStax Prealgebra 9.6 y Western Sydney University (MESH).',
  },
  {
    slug: 'conversor-de-datos-digitales', pais: 'XX', titulo: 'Conversor de datos digitales: bytes, KB, MB, GB, KiB, MiB y GiB',
    desc: 'Convierte almacenamiento digital entre bytes, kilobytes, megabytes y gigabytes (decimales) y kibibytes, mebibytes y gibibytes (binarios).',
    campos: [['x', 'Cantidad', 1], ['modo', 'Unidad de origen (1 = byte, 2 = KB, 3 = MB, 4 = GB, 5 = KiB, 6 = MiB, 7 = GiB)', 4]],
    fn: v => { const f = [0, 1, 1e3, 1e6, 1e9, 1024, 1048576, 1073741824]; const b = v.x * (f[v.modo] || 1); return [['Bytes', b, 'n'], ['Bits', b * 8, 'n'], ['Kilobytes (KB, 1000 bytes)', b / f[2], 'n'], ['Megabytes (MB, 10⁶ bytes)', b / f[3], 'n'], ['Gigabytes (GB, 10⁹ bytes)', b / f[4], 'n'], ['Kibibytes (KiB, 1024 bytes)', b / f[5], 'n'], ['Mebibytes (MiB, 2²⁰ bytes)', b / f[6], 'n'], ['Gibibytes (GiB, 2³⁰ bytes)', b / f[7], 'n']]; },
    texto: '<p>Los fabricantes de discos y memorias USB anuncian la capacidad con prefijos decimales: un kilobyte son 1000 bytes, un megabyte son un millón y un gigabyte son mil millones. Sin embargo, muchos sistemas operativos cuentan en potencias de 1024 y, por costumbre, siguen llamando «GB» a lo que en realidad son gibibytes. Por eso un disco de 500 GB aparece en la computadora con unos 465 GB: no falta espacio, solo cambia la unidad. Para evitar la confusión, la Comisión Electrotécnica Internacional (IEC) aprobó en 1998 los prefijos binarios kibi, mebi y gibi.</p><p>Las equivalencias son: 1 KB = 1000 bytes y 1 KiB = 1024 bytes; 1 MB = 1 000 000 bytes y 1 MiB = 1 048 576 bytes (2²⁰); 1 GB = 1 000 000 000 bytes y 1 GiB = 1 073 741 824 bytes (2³⁰). Además, 1 byte = 8 bits. Con estos factores, 1 GB equivale a unos 0,9313 GiB, y 1 GiB equivale a unos 1,0737 GB. El conversor lleva la cantidad a bytes y de ahí a todas las demás unidades, de modo que puedes comparar la capacidad anunciada con la que muestra tu sistema. Los resultados se redondean a dos decimales; no se incluyen terabytes ni unidades mayores.</p><p><b>Fórmula:</b> bytes = cantidad × factor de origen; resultado = bytes ÷ factor de destino.</p>',
    fuente: 'NIST, Prefixes for binary multiples (prefijos kibi, mebi, gibi aprobados por la IEC en 1998; ver también ISO/IEC 80000-13) y prefijos SI del BIPM (kilo = 10³, mega = 10⁶, giga = 10⁹).',
  },
  {
    slug: 'regla-del-72', pais: 'XX', titulo: 'Regla del 72: en cuántos años se duplica tu dinero',
    desc: 'Estima en cuántos años se duplica una inversión con la regla del 72 y compáralo con el cálculo exacto de interés compuesto.',
    campos: [['tasa', 'Tasa de interés anual compuesta (%)', 9], ['anios', 'Años en los que quieres duplicar tu dinero', 10]],
    fn: v => { if (v.tasa <= 0 || v.anios <= 0) return [['Aviso', 'La tasa y los años deben ser positivos', 't']]; return [['Años para duplicar (regla del 72)', 72 / v.tasa, 'n'], ['Años para duplicar (cálculo exacto)', Math.log(2) / Math.log(1 + v.tasa / 100), 'n'], ['Tasa necesaria para duplicar en tus años (regla del 72, %)', 72 / v.anios, 'n'], ['Tasa exacta necesaria para duplicar en tus años (%)', (Math.pow(2, 1 / v.anios) - 1) * 100, 'n']]; },
    texto: '<p>La regla del 72 es un atajo mental para saber cuánto tarda una inversión en duplicarse cuando gana interés compuesto: se divide 72 entre la tasa de interés anual expresada en porcentaje. Con una tasa del 9 % anual, 72 ÷ 9 da 8 años; el cálculo exacto da 8,04 años, así que el atajo es muy cercano. También funciona al revés: si quieres duplicar tu dinero en 10 años, necesitas una tasa de aproximadamente 72 ÷ 10 = 7,2 % anual (la tasa exacta es 7,18 %).</p><p><b>De dónde sale:</b> la duplicación exacta cumple (1 + r)^t = 2, es decir t = ln 2 ÷ ln(1 + r). Para tasas pequeñas ln(1 + r) es casi r, y ln 2 vale 0,693, lo que da alrededor de 69,3 ÷ tasa. Se usa 72 porque tiene muchos divisores (2, 3, 4, 6, 8, 9, 12) y compensa mejor el error en tasas habituales. La regla es una aproximación: funciona bien entre 6 % y 10 % aproximadamente y se aleja a tasas muy altas. La calculadora muestra ambos resultados para que veas la diferencia. Sirve para inversiones, ahorros o incluso para estimar cómo la inflación reduce tu poder adquisitivo a la mitad.</p>',
    fuente: 'Regla del 72 y su derivación a partir de t = ln 2 / ln(1 + r): MathWorld (Wolfram), Wikipedia (Rule of 72) y materiales de Stanford (EE204).',
  },
  {
    slug: 'poligonos-regulares', pais: 'XX', titulo: 'Calculadora de polígonos regulares: área, apotema y perímetro',
    desc: 'Calcula el área, el apotema, el perímetro y el ángulo interior de un polígono regular a partir del número de lados y la longitud del lado.',
    campos: [['n', 'Número de lados (3 o más)', 6], ['s', 'Longitud de cada lado', 2]],
    fn: v => { const n = Math.round(v.n); if (n < 3 || v.s <= 0) return [['Aviso', 'Se necesitan al menos 3 lados y un lado positivo', 't']]; const ap = v.s / (2 * Math.tan(Math.PI / n)); return [['Perímetro', n * v.s, 'n'], ['Apotema', ap, 'n'], ['Área', n * v.s * ap / 2, 'n'], ['Ángulo interior (grados)', (n - 2) * 180 / n, 'n']]; },
    texto: '<p>Un polígono regular tiene todos sus lados iguales y todos sus ángulos iguales: el triángulo equilátero, el cuadrado, el pentágono y el hexágono regulares son los ejemplos más conocidos. Para calcular su superficie se divide el polígono en n triángulos isósceles iguales que parten del centro; cada triángulo tiene base s (el lado) y altura a (el apotema, la distancia del centro al punto medio de un lado).</p><p><b>Fórmulas:</b> perímetro P = n · s; apotema a = s ÷ (2 · tan(π/n)); área A = ½ · a · P = n · s² ÷ (4 · tan(π/n)); ángulo interior = (n − 2) · 180° ÷ n. Ejemplo: un hexágono regular de lado 2 tiene perímetro 12, apotema 1,73 y área 10,39; un cuadrado de lado 2 tiene apotema 1 y área 4. Este cálculo es útil para diseñar un mirador octagonal, una mesa hexagonal, un piso con losetas o una caja con base poligonal. Si conoces el apotema en lugar del lado, puedes obtener el lado con s = 2 · a · tan(π/n).</p>',
    fuente: 'Área de un polígono regular, A = ½ · apotema · perímetro = n·s²/(4·tan(π/n)): Mathwords, Wikipedia (Apothem) y Brilliant (Regular polygons).',
  },
  {
    slug: 'grados-decimales-a-grados-minutos-segundos', pais: 'XX', titulo: 'Conversor de grados decimales a grados, minutos y segundos (y viceversa)',
    desc: 'Convierte un ángulo o coordenada de grados decimales a grados, minutos y segundos, o de grados, minutos y segundos a grados decimales.',
    campos: [['modo', 'Conversión (1 = decimal a °, ′, ″; 2 = °, ′, ″ a decimal)', 1], ['dec', 'Grados decimales (modo 1)', 47.31], ['g', 'Grados (modo 2)', 40], ['m', 'Minutos (modo 2)', 26], ['s', 'Segundos (modo 2)', 46]],
    fn: v => { if (v.modo == 2) { const sg = (v.g < 0 || v.m < 0 || v.s < 0) ? -1 : 1; const d = sg * (Math.abs(v.g) + Math.abs(v.m) / 60 + Math.abs(v.s) / 3600); return [['Grados decimales', d.toFixed(6), 't']]; } const sg = v.dec < 0 ? -1 : 1; let tot = Math.round(Math.abs(v.dec) * 3600 * 100) / 100; let g = Math.floor(tot / 3600); tot -= g * 3600; let m = Math.floor(tot / 60); let s = Math.round((tot - m * 60) * 100) / 100; if (s >= 60) { s = 0; m += 1; } if (m >= 60) { m = 0; g += 1; } return [['Grados, minutos y segundos', (sg < 0 ? '-' : '') + g + '° ' + m + '′ ' + s + '″', 't']]; },
    texto: '<p>Los ángulos y las coordenadas geográficas se escriben de dos maneras: en grados decimales (por ejemplo 47,31°) o en grados, minutos y segundos (47° 18′ 36″). Ambas representan lo mismo, porque un grado se divide en 60 minutos de arco y cada minuto en 60 segundos de arco; es decir, 1° = 60′ = 3600″. Los mapas, el GPS y los programas de topografía y astronomía usan una u otra notación según el caso, por lo que conviene saber pasar de una a otra.</p><p><b>De decimal a grados, minutos y segundos:</b> los grados son la parte entera; la parte decimal se multiplica por 60 y su parte entera son los minutos; el decimal restante se vuelve a multiplicar por 60 y da los segundos. Ejemplo: 47,31° → 0,31 × 60 = 18,6′ → 0,6 × 60 = 36″, o sea 47° 18′ 36″. <b>De grados, minutos y segundos a decimal:</b> decimal = grados + minutos ÷ 60 + segundos ÷ 3600. Ejemplo: 40° 26′ 46″ = 40 + 0,4333 + 0,0128 = 40,446111°. Para valores negativos (sur u oeste) el signo se aplica a todo el ángulo.</p>',
    fuente: 'Definición 1° = 60′ = 3600″ y método de conversión: Penn State (Nature of Geographic Information, formatos de coordenadas), Microsoft Learn (conversión de ángulos DMS) y MathWorks (degrees2dms).',
  },
];

const fmtJS = `
function fmt(x,t,loc){ if(t==='t') return String(x); if(t==='e') return String(Math.round(x)); if(t==='n') return (Math.round(x*100)/100).toLocaleString(loc,{maximumFractionDigits:2});
  return x.toLocaleString(loc,{minimumFractionDigits:2,maximumFractionDigits:2}); }
`;

const css = `*{box-sizing:border-box}body{font-family:system-ui,Segoe UI,Arial,sans-serif;margin:0;background:#f6f7fb;color:#1c1f2a;line-height:1.55}
header{background:#2d1b6b;color:#fff;padding:16px 20px}header a{color:#fff;text-decoration:none;font-weight:700;font-size:1.2rem}
main{max-width:760px;margin:0 auto;padding:20px}.card{background:#fff;border-radius:12px;padding:20px;box-shadow:0 1px 4px #0001;margin-bottom:18px}
label{display:block;font-weight:600;margin:12px 0 4px}input{width:100%;padding:10px;font-size:1rem;border:1px solid #bbb;border-radius:8px}
button{margin-top:16px;background:#ff7a00;color:#fff;border:0;border-radius:8px;padding:12px 22px;font-size:1rem;font-weight:700;cursor:pointer}
.res{margin-top:16px}.res div{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}.res b{color:#2d1b6b}
.aviso{font-size:.85rem;color:#555}ul.l{list-style:none;padding:0}ul.l li{padding:8px 0;border-bottom:1px solid #eee}a{color:#2d1b6b}footer{text-align:center;color:#666;font-size:.85rem;padding:24px}`;

function page(title, desc, body, slug) {
  const canon = BASE ? `<link rel="canonical" href="${BASE}/${slug}">` : '';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">${canon}<style>${css}</style>${ADSENSE ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>` : ''}</head><body>
<header><a href="index.html">Calculadoras en español</a></header><main>${body}</main>
<footer>Resultados referenciales; no constituyen asesoría legal ni contable. Verifica siempre con la autoridad de tu país.<br><a href="acerca-de.html">Acerca de</a> · <a href="privacidad.html">Privacidad</a> · <a href="contacto.html">Contacto</a></footer></body></html>`;
}

fs.mkdirSync(OUT, { recursive: true });
const urls = [];
for (const c of C) {
  const pp = P[c.pais];
  const form = c.campos.map(([id, lab, def, tipo]) => `<label for="${id}">${lab}</label><input id="${id}" type="${tipo === 'fecha' ? 'date' : 'number'}" ${tipo === 'fecha' ? '' : 'step="any" '}value="${def}">`).join('');
  const body = `<div class="card"><h1>${c.titulo}</h1><p>${c.desc}</p>${form}<button onclick="calc()">Calcular</button><div class="res" id="res"></div></div>
<div class="card">${c.texto}<p class="aviso"><b>Fuente:</b> ${c.fuente}</p><p class="aviso"><a href="index.html">Ver todas las calculadoras</a></p></div>
<script>${fmtJS}
const FN=${c.fn.toString()};const IDS=${JSON.stringify(c.campos.map(x => x[0]))};const FEC=${JSON.stringify(c.campos.filter(x => x[3] === 'fecha').map(x => x[0]))};const MON=${JSON.stringify(pp.m)};const LOC=${JSON.stringify(pp.loc)};
function calc(){const v={};IDS.forEach(i=>{const e=document.getElementById(i).value;v[i]=FEC.indexOf(i)>=0?e:(parseFloat(e)||0);});
document.getElementById('res').innerHTML=FN(v).map(r=>'<div><span>'+r[0]+'</span><b>'+(r[2]==='m'?MON+' ':'')+fmt(r[1],r[2]==='m'||r[2]==='n2'?'m':r[2],LOC)+'</b></div>').join('');}
calc();</script>`;
  fs.writeFileSync(path.join(OUT, c.slug + '.html'), page(c.titulo, c.desc, body, c.slug + '.html'));
  urls.push(c.slug + '.html');
}

// Páginas informativas (requeridas por programas de publicidad)
const INFO = [
  ['acerca-de.html', 'Acerca de este sitio', 'Calculadoras en español: quiénes somos y cómo trabajamos',
   '<div class="card"><h1>Acerca de este sitio</h1><p>Calculadoras en español es un sitio gratuito con herramientas para calcular aguinaldos, vacaciones, prestaciones laborales, IVA, préstamos y operaciones matemáticas cotidianas para varios países de Latinoamérica y España.</p><p>Cada calculadora explica la fórmula que usa y cita la norma o la autoridad de la que proviene, por ejemplo leyes laborales, códigos fiscales o la administración tributaria de cada país. Solo publicamos fórmulas que podemos confirmar en una fuente oficial o muy reconocida; cuando no podemos confirmarlas, no las publicamos.</p><p>Los resultados son orientativos y no sustituyen la asesoría de un contador, abogado o de la autoridad competente. Las tasas y los montos pueden cambiar: verifica siempre el dato vigente en la fuente indicada en cada página.</p><p>Si encuentras un error o quieres sugerir una calculadora, escríbenos desde la página de <a href="contacto.html">contacto</a>.</p></div>'],
  ['privacidad.html', 'Política de privacidad', 'Política de privacidad de Calculadoras en español',
   '<div class="card"><h1>Política de privacidad</h1><p>Esta política explica qué información se trata cuando visitas este sitio.</p><h2>Datos que ingresas en las calculadoras</h2><p>Los montos y fechas que escribes se procesan únicamente en tu navegador. No se envían a nuestros servidores ni se almacenan.</p><h2>Cookies y publicidad</h2><p>Este sitio puede mostrar anuncios de terceros, como Google AdSense. Google y sus socios publicitarios pueden usar cookies para mostrar anuncios basados en tus visitas anteriores a este y otros sitios. Puedes administrar o desactivar la publicidad personalizada en la configuración de anuncios de Google (adssettings.google.com) y conocer más sobre cómo Google usa los datos en policies.google.com/technologies/partner-sites.</p><h2>Estadísticas</h2><p>Podemos usar herramientas de medición de tráfico, como Google Search Console o Google Analytics, que recopilan datos agregados y anónimos sobre las visitas, como país, dispositivo y páginas vistas.</p><h2>Enlaces externos</h2><p>Algunas páginas enlazan a sitios oficiales. No controlamos sus políticas de privacidad.</p><h2>Contacto</h2><p>Para consultas sobre esta política, usa la página de <a href="contacto.html">contacto</a>.</p></div>'],
  ['contacto.html', 'Contacto', 'Contacto de Calculadoras en español',
   '<div class="card"><h1>Contacto</h1><p>¿Encontraste un error en una calculadora, una tasa desactualizada o quieres sugerir una nueva? Escríbenos abriendo un mensaje en el <a href="https://github.com/gad502/calculadoras/issues">repositorio público del sitio</a> (pestaña Issues). Revisamos las sugerencias y corregimos los errores confirmados con una fuente oficial.</p><p>Recuerda que no ofrecemos asesoría legal, laboral ni contable personalizada.</p></div>'],
];
for (const [file, title, desc, body] of INFO) { fs.writeFileSync(path.join(OUT, file), page(title + ' | Calculadoras en español', desc, body, file)); urls.push(file); }
if (ADSENSE) fs.writeFileSync(path.join(OUT, 'ads.txt'), `google.com, ${ADSENSE.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
const groups = {};
for (const c of C) (groups[P[c.pais].n] = groups[P[c.pais].n] || []).push(c);
const idx = Object.entries(groups).map(([n, l]) => `<div class="card"><h2>${n}</h2><ul class="l">${l.map(c => `<li><a href="${c.slug}.html">${c.titulo}</a></li>`).join('')}</ul></div>`).join('');
fs.writeFileSync(path.join(OUT, 'index.html'), page('Calculadoras en español: aguinaldo, bono 14, IGSS, préstamos', 'Calculadoras gratis de aguinaldo, bono 14, IGSS, horas extra, IVA, préstamos e interés compuesto para Guatemala, México, Perú, España, Argentina y Colombia.', `<div class="card"><h1>Calculadoras en español</h1><p>Herramientas gratuitas de nómina, impuestos y finanzas para Guatemala, México, Perú, España, Argentina y Colombia.</p></div>${idx}`, 'index.html'));
if (BASE) {
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['index.html', ...urls].map(u => `<url><loc>${BASE}/${u}</loc></url>`).join('')}</urlset>`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
}
// Pruebas de ejemplos conocidos
const t = (slug, v) => C.find(c => c.slug === slug).fn(v);
const ok = (a, b) => Math.abs(a - b) < 0.01;
const checks = [
  ['horas extra GT 6000 -> hora 25 / extra 37.5', ok(t('horas-extra-guatemala', { salario: 6000, horas: 1 })[0][1], 25) && ok(t('horas-extra-guatemala', { salario: 6000, horas: 1 })[1][1], 37.5)],
  ['préstamo 50000 12 % 24m -> 2353.67', ok(t('calculadora-prestamo', { capital: 50000, tae: 12, meses: 24 })[0][1], 2353.67)],
  ['IVA GT 1000 -> 1120', ok(t('calcular-iva-guatemala', { monto: 1000, modo: 1 })[2][1], 1120)],
  ['aguinaldo GT 4000 365d -> 4000', ok(t('aguinaldo-guatemala', { salario: 4000, dias: 365 })[0][1], 4000)],
  ['AR neto 100 -> 83', ok(t('sueldo-neto-argentina', { bruto: 100 })[4][1], 83)],
  ['15 % de 200 -> 30', ok(t('calculadora-de-porcentajes', { a: 200, b: 50, p: 15 })[0][1], 30)],
  ['descuento 20 % de 500 -> 400', ok(t('calculadora-de-descuento', { precio: 500, desc: 20, pf: 400 })[1][1], 400)],
  ['regla de tres 4/20/10 -> 50', ok(t('regla-de-tres', { a: 4, b: 20, c: 10, tipo: 1 })[0][1], 50)],
  ['margen 100->150: 33.33 % y markup 50 %', ok(t('margen-de-ganancia-y-markup', { costo: 100, precio: 150, mm: 30 })[1][1], 33.33) && ok(t('margen-de-ganancia-y-markup', { costo: 100, precio: 150, mm: 30 })[2][1], 50)],
  ['IMC 70 kg 170 cm -> 24.22', ok(t('calculadora-imc', { kg: 70, cm: 170 })[0][1], 24.22)],
  ['interés simple 10000 6 % 3 años -> 1800', ok(t('interes-simple', { capital: 10000, tasa: 6, anios: 3 })[0][1], 1800)],
  ['vacaciones MX: 1 año 12 d, 5 años 20 d, 6 años 22 d, 11 años 24 d', t('vacaciones-mexico', { anios: 1, diario: 100 })[0][1] === 12 && t('vacaciones-mexico', { anios: 5, diario: 100 })[0][1] === 20 && t('vacaciones-mexico', { anios: 6, diario: 100 })[0][1] === 22 && t('vacaciones-mexico', { anios: 11, diario: 100 })[0][1] === 24],
  ['prima vacacional MX 400 x 12 d -> 1200', ok(t('prima-vacacional-mexico', { diario: 400, dias: 12, pct: 25 })[1][1], 1200)],
  ['PTU MX renta 1,000,000, 10 % de días y 10 % de salarios -> 10000', ok(t('ptu-mexico', { renta: 1000000, dias: 365, dtot: 3650, sal: 100000, stot: 1000000, diario: 1000, prom: 0 })[5][1], 10000)],
  ['PTU MX tope 3 meses: 300 diario -> máx 27000', ok(t('ptu-mexico', { renta: 100000000, dias: 365, dtot: 3650, sal: 100000, stot: 1000000, diario: 300, prom: 0 })[5][1], 27000)],
  ['vacaciones GT 6000 mensual, 12 meses -> 3000', ok(t('vacaciones-guatemala', { salario: 6000, meses: 12 })[2][1], 3000)],
  ['IVA MX 1000 -> 1160 y 1160 con IVA -> base 1000', ok(t('iva-mexico', { monto: 1000, modo: 1 })[2][1], 1160) && ok(t('iva-mexico', { monto: 1160, modo: 2 })[0][1], 1000)],
  ['IVA ES 100 al 21 % -> 121; 110 al 10 % con IVA -> base 100', ok(t('iva-espana', { monto: 100, tipo: 21, modo: 1 })[2][1], 121) && ok(t('iva-espana', { monto: 110, tipo: 10, modo: 2 })[0][1], 100)],
  ['propina 1000 10 % 4 personas -> 100, total 1100, 275 c/u', ok(t('calculadora-de-propina', { cuenta: 1000, pct: 10, personas: 4 })[0][1], 100) && ok(t('calculadora-de-propina', { cuenta: 1000, pct: 10, personas: 4 })[2][1], 275)],
  ['ahorro meta 12000, 0 %, 12 meses -> 1000; con 12 % anual -> 946.19', ok(t('calculadora-de-ahorro-meta', { meta: 12000, inicial: 0, tasa: 0, meses: 12 })[0][1], 1000) && ok(t('calculadora-de-ahorro-meta', { meta: 12000, inicial: 0, tasa: 12, meses: 12 })[0][1], 946.19)],
  ['promedio 80,90 con pesos 50/50 -> 85; simple 80,90,70,100 -> 85', ok(t('calculadora-de-promedio', { n1: 80, p1: 50, n2: 90, p2: 50, n3: 0, p3: 0, n4: 0, p4: 0 })[1][1], 85) && ok(t('calculadora-de-promedio', { n1: 80, p1: 25, n2: 90, p2: 25, n3: 70, p3: 25, n4: 100, p4: 25 })[0][1], 85)],
  ['IVA CO 100000 -> 119000; 119000 con IVA -> base 100000', ok(t('iva-colombia', { monto: 100000, modo: 1 })[2][1], 119000) && ok(t('iva-colombia', { monto: 119000, modo: 2 })[0][1], 100000)],
  ['IVA AR 1000 al 21 % -> 1210; 110.5 al 10.5 % con IVA -> neto 100', ok(t('iva-argentina', { monto: 1000, alic: 21, modo: 1 })[2][1], 1210) && ok(t('iva-argentina', { monto: 110.5, alic: 10.5, modo: 2 })[0][1], 100)],
  ['cesantías CO 1,000,000 360 d -> 1,000,000; 180 d -> 500,000 e intereses 30,000', ok(t('cesantias-colombia', { sal: 1000000, aux: 0, dias: 360 })[1][1], 1000000) && ok(t('cesantias-colombia', { sal: 1000000, aux: 0, dias: 180 })[1][1], 500000) && ok(t('cesantias-colombia', { sal: 1000000, aux: 0, dias: 180 })[2][1], 30000)],
  ['prima servicios CO 1,000,000 180 d -> 500,000', ok(t('prima-servicios-colombia', { sal: 1000000, aux: 0, dias: 180 })[1][1], 500000)],
  ['vacaciones CO 1,000,000 360 d -> 500,000 y 15 días', ok(t('vacaciones-colombia', { sal: 1000000, dias: 360 })[1][1], 500000) && ok(t('vacaciones-colombia', { sal: 1000000, dias: 360 })[0][1], 15)],
  ['edad 1990-05-15 a 2026-05-15 -> 36 a 0 m 0 d; a 2026-12-18 -> 36 a 7 m 3 d', (() => { const a = t('calculadora-de-edad', { nac: '1990-05-15', ref: '2026-05-15' }), b = t('calculadora-de-edad', { nac: '1990-05-15', ref: '2026-12-18' }); return a[0][1] === 36 && a[1][1] === 0 && a[2][1] === 0 && b[0][1] === 36 && b[1][1] === 7 && b[2][1] === 3; })()],
  ['edad 2000-02-29 a 2001-02-28 -> 0 a 11 m 30 d; 2000-01-01 a 2000-12-31 -> 365 días', (() => { const a = t('calculadora-de-edad', { nac: '2000-02-29', ref: '2001-02-28' }), b = t('calculadora-de-edad', { nac: '2000-01-01', ref: '2000-12-31' }); return a[0][1] === 0 && a[1][1] === 11 && a[2][1] === 30 && b[3][1] === 365; })()],
  ['días 2024-02-28 a 2024-03-01 -> 2 (bisiesto); 2026-01-01 a 2026-12-31 -> 364; contando inicio 365', t('calculadora-de-dias-entre-fechas', { ini: '2024-02-28', fin: '2024-03-01', inc: 0 })[0][1] === 2 && t('calculadora-de-dias-entre-fechas', { ini: '2026-01-01', fin: '2026-12-31', inc: 0 })[0][1] === 364 && t('calculadora-de-dias-entre-fechas', { ini: '2026-01-01', fin: '2026-12-31', inc: 1 })[0][1] === 365],
  ['porcentaje a fracción: 25 -> 1/4; 12.5 -> 1/8; 0.5 -> 1/200; 75 -> 3/4', t('porcentaje-a-fraccion', { pct: 25 })[0][1] === '1/4' && t('porcentaje-a-fraccion', { pct: 12.5 })[0][1] === '1/8' && t('porcentaje-a-fraccion', { pct: 0.5 })[0][1] === '1/200' && t('porcentaje-a-fraccion', { pct: 75 })[0][1] === '3/4'],
  ['IVA CL 100000 -> 119000; 119000 con IVA -> neto 100000', ok(t('iva-chile', { monto: 100000, modo: 1 })[2][1], 119000) && ok(t('iva-chile', { monto: 119000, modo: 2 })[0][1], 100000)],
  ['ITBMS PA 100 -> 107; 107 con ITBMS -> base 100', ok(t('itbms-panama', { monto: 100, modo: 1 })[2][1], 107) && ok(t('itbms-panama', { monto: 107, modo: 2 })[0][1], 100)],
  ['IVA UY 1000 al 22 % -> 1220; 1100 al 10 % con IVA -> base 1000', ok(t('iva-uruguay', { monto: 1000, tasa: 22, modo: 1 })[2][1], 1220) && ok(t('iva-uruguay', { monto: 1100, tasa: 10, modo: 2 })[0][1], 1000)],
  ['IVA SV 100 -> 113; 113 con IVA -> base 100', ok(t('iva-el-salvador', { monto: 100, modo: 1 })[2][1], 113) && ok(t('iva-el-salvador', { monto: 113, modo: 2 })[0][1], 100)],
  ['ITBIS DO 1000 -> 1180; 1180 con ITBIS -> base 1000', ok(t('itbis-republica-dominicana', { monto: 1000, modo: 1 })[2][1], 1180) && ok(t('itbis-republica-dominicana', { monto: 1180, modo: 2 })[0][1], 1000)],
  ['IVA BO 100 -> 113; 113 con IVA -> neto 100', ok(t('iva-bolivia', { monto: 100, modo: 1 })[2][1], 113) && ok(t('iva-bolivia', { monto: 113, modo: 2 })[0][1], 100)],
  ['IVA EC 100 -> 115; 115 con IVA -> base 100', ok(t('iva-ecuador', { monto: 100, modo: 1 })[2][1], 115) && ok(t('iva-ecuador', { monto: 115, modo: 2 })[0][1], 100)],
  ['variación 80 -> 100 = 25 %; 100 -> 75 = -25 %', ok(t('variacion-porcentual', { ini: 80, fin: 100 })[0][1], 25) && ok(t('variacion-porcentual', { ini: 100, fin: 75 })[0][1], -25)],
  ['temperatura 25 °C -> 77 °F y 298.15 K; 98.6 °F -> 37 °C; 0 K -> -273.15 °C', ok(t('conversor-de-temperatura', { t: 25, modo: 1 })[1][1], 77) && ok(t('conversor-de-temperatura', { t: 25, modo: 1 })[2][1], 298.15) && ok(t('conversor-de-temperatura', { t: 98.6, modo: 2 })[0][1], 37) && ok(t('conversor-de-temperatura', { t: 0, modo: 3 })[0][1], -273.15)],
  ['figuras: rectángulo 5x3 -> A 15, P 16; triángulo 3-4 -> A 6, hip 5, P 12; círculo r=1 -> 3.14', ok(t('area-y-perimetro-figuras', { modo: 2, a: 5, b: 3 })[0][1], 15) && ok(t('area-y-perimetro-figuras', { modo: 2, a: 5, b: 3 })[1][1], 16) && ok(t('area-y-perimetro-figuras', { modo: 3, a: 3, b: 4 })[0][1], 6) && ok(t('area-y-perimetro-figuras', { modo: 3, a: 3, b: 4 })[2][1], 5) && ok(t('area-y-perimetro-figuras', { modo: 3, a: 3, b: 4 })[1][1], 12) && ok(t('area-y-perimetro-figuras', { modo: 1, a: 1, b: 0 })[0][1], 3.1416)],
  ['longitud: 1 mi -> 1609.344 m, 100 in -> 2.54 m, 1 ft -> 12 in', ok(t('conversor-de-longitud', { x: 1, modo: 7 })[0][1], 1609.344) && ok(t('conversor-de-longitud', { x: 100, modo: 4 })[0][1], 2.54) && ok(t('conversor-de-longitud', { x: 1, modo: 5 })[3][1], 12)],
  ['masa: 1 kg -> 2.2046 lb y 35.274 oz; 10 lb -> 4.5359 kg; 1 t -> 1000 kg', ok(t('conversor-de-masa-peso', { x: 1, modo: 1 })[2][1], 2.2046) && ok(t('conversor-de-masa-peso', { x: 1, modo: 1 })[3][1], 35.274) && ok(t('conversor-de-masa-peso', { x: 10, modo: 3 })[0][1], 4.5359) && ok(t('conversor-de-masa-peso', { x: 1, modo: 5 })[0][1], 1000)],
  ['MCD/MCM: 12,18 -> 6,36; 21,6 -> 3,42; 7,13 -> 1,91', (() => { const r = (a, b) => t('mcd-y-mcm', { a, b }); return r(12, 18)[0][1] === 6 && r(12, 18)[1][1] === 36 && r(21, 6)[0][1] === 3 && r(21, 6)[1][1] === 42 && r(7, 13)[0][1] === 1 && r(7, 13)[1][1] === 91; })()],
  ['velocidad: 80 km/h x 2.5 h -> 200 km; 200 km / 2.5 h -> 80; 200 km a 80 km/h -> 150 min', ok(t('velocidad-distancia-tiempo', { modo: 2, vel: 80, dist: 0, tiempo: 2.5 })[0][1], 200) && ok(t('velocidad-distancia-tiempo', { modo: 1, vel: 0, dist: 200, tiempo: 2.5 })[0][1], 80) && ok(t('velocidad-distancia-tiempo', { modo: 3, vel: 80, dist: 200, tiempo: 0 })[1][1], 150)],
  ['volumen: 1 gal -> 3.7854 L y 128 fl oz; 1 m³ -> 1000 L; 128 fl oz -> 1 gal', ok(t('conversor-de-volumen', { x: 1, modo: 4 })[0][1], 3.7854) && ok(t('conversor-de-volumen', { x: 1, modo: 4 })[5][1], 128) && ok(t('conversor-de-volumen', { x: 1, modo: 3 })[0][1], 1000) && ok(t('conversor-de-volumen', { x: 128, modo: 6 })[3][1], 1)],
  ['área: 1 ha -> 10000 m² y 2.4711 acres; 1 acre -> 4046.86 m² y 43560 ft²', ok(t('conversor-de-area', { x: 1, modo: 2 })[0][1], 10000) && ok(t('conversor-de-area', { x: 1, modo: 2 })[5][1], 2.4711) && ok(t('conversor-de-area', { x: 1, modo: 6 })[0][1], 4046.8564) && ok(t('conversor-de-area', { x: 1, modo: 6 })[3][1], 43560)],
  ['IMC: 70 kg y 175 cm -> 22.86 peso normal; 50/160 -> 19.53; 90/170 -> 31.14 obesidad; 50/180 -> 15.43 bajo peso', ok(t('calculadora-de-imc', { kg: 70, cm: 175 })[0][1], 22.86) && t('calculadora-de-imc', { kg: 70, cm: 175 })[1][1].startsWith('Peso normal') && ok(t('calculadora-de-imc', { kg: 90, cm: 170 })[0][1], 31.14) && t('calculadora-de-imc', { kg: 90, cm: 170 })[1][1].startsWith('Obesidad') && t('calculadora-de-imc', { kg: 50, cm: 180 })[1][1].startsWith('Bajo') && t('calculadora-de-imc', { kg: 80, cm: 175 })[1][1].startsWith('Sobrepeso')],
  ['velocidad: 100 km/h -> 27.78 m/s y 62.14 mph; 10 kt -> 18.52 km/h; 60 mph -> 96.56 km/h', ok(t('conversor-de-velocidad', { x: 100, modo: 1 })[1][1], 27.78) && ok(t('conversor-de-velocidad', { x: 100, modo: 1 })[2][1], 62.14) && ok(t('conversor-de-velocidad', { x: 10, modo: 4 })[0][1], 18.52) && ok(t('conversor-de-velocidad', { x: 60, modo: 3 })[0][1], 96.56)],
  ['presión: 1 atm -> 101325 Pa, 1.01325 bar, 14.696 psi; 1 bar -> 100000 Pa; 32 psi -> 220.63 kPa', ok(t('conversor-de-presion', { x: 1, modo: 4 })[0][1], 101325) && ok(t('conversor-de-presion', { x: 1, modo: 4 })[4][1], 14.696) && ok(t('conversor-de-presion', { x: 1, modo: 3 })[0][1], 100000) && ok(t('conversor-de-presion', { x: 32, modo: 5 })[1][1], 220.63)],
  ['consumo: 30 mpg -> 7.84 L/100 km; 8 L/100 km -> 12.5 km/L y 29.4 mpg', ok(t('consumo-de-combustible-l100km-mpg', { x: 30, modo: 3 })[0][1], 7.84) && ok(t('consumo-de-combustible-l100km-mpg', { x: 8, modo: 1 })[1][1], 12.5) && ok(t('consumo-de-combustible-l100km-mpg', { x: 8, modo: 1 })[2][1], 29.4)],
  ['cuadrática: x²-3x+2 -> 2 y 1; x²+2x+5 -> -1±2i; x²-2x+1 -> 1 doble', (() => { const a = t('ecuacion-de-segundo-grado', { a: 1, b: -3, c: 2 }), b = t('ecuacion-de-segundo-grado', { a: 1, b: 2, c: 5 }), c = t('ecuacion-de-segundo-grado', { a: 1, b: -2, c: 1 }); return ok(a[0][1], 1) && ok(a[1][1], 2) && ok(a[2][1], 1) && b[1][1] === '-1 + 2i' && b[2][1] === '-1 − 2i' && ok(c[1][1], 1) && ok(c[2][1], 1); })()],
  ['energía: 1 kWh -> 3600 kJ y 860.42 kcal; 1 kcal -> 4.184 kJ', ok(t('conversor-de-energia', { x: 1, modo: 5 })[1][1], 3600) && ok(t('conversor-de-energia', { x: 1, modo: 5 })[3][1], 860.42) && ok(t('conversor-de-energia', { x: 1, modo: 4 })[1][1], 4.184)],
  ['potencia: 100 kW -> 134.10 hp y 135.96 CV', ok(t('conversor-de-potencia', { x: 100, modo: 2 })[2][1], 134.1) && ok(t('conversor-de-potencia', { x: 100, modo: 2 })[3][1], 135.96)],
  ['tiempo: 2.5 h -> 150 min y 9000 s; 1 semana -> 168 h', ok(t('conversor-de-tiempo', { x: 2.5, modo: 3 })[1][1], 150) && ok(t('conversor-de-tiempo', { x: 2.5, modo: 3 })[0][1], 9000) && ok(t('conversor-de-tiempo', { x: 1, modo: 5 })[2][1], 168)],
  ['Pitágoras: 3-4 -> 5, área 6, perímetro 12; c=13, a=5 -> 12', ok(t('teorema-de-pitagoras', { modo: 1, a: 3, b: 4 })[0][1], 5) && ok(t('teorema-de-pitagoras', { modo: 1, a: 3, b: 4 })[1][1], 6) && ok(t('teorema-de-pitagoras', { modo: 1, a: 3, b: 4 })[2][1], 12) && ok(t('teorema-de-pitagoras', { modo: 2, a: 5, c: 13 })[0][1], 12)],
  ['regla del 72: 9 % -> 8 años (exacto 8.04); duplicar en 10 años -> 7.2 % (exacto 7.18 %)', ok(t('regla-del-72', { tasa: 9, anios: 10 })[0][1], 8) && ok(t('regla-del-72', { tasa: 9, anios: 10 })[1][1], 8.04) && ok(t('regla-del-72', { tasa: 9, anios: 10 })[2][1], 7.2) && ok(t('regla-del-72', { tasa: 9, anios: 10 })[3][1], 7.18)],
  ['polígonos: cuadrado lado 2 -> A 4, apotema 1, P 8, 90°; hexágono lado 2 -> A 10.39, 120°; triángulo lado 2 -> A 1.73; pentágono -> 108°', (() => { const q = t('poligonos-regulares', { n: 4, s: 2 }), h = t('poligonos-regulares', { n: 6, s: 2 }), r = t('poligonos-regulares', { n: 3, s: 2 }), p = t('poligonos-regulares', { n: 5, s: 1 }); return ok(q[2][1], 4) && ok(q[1][1], 1) && ok(q[0][1], 8) && ok(q[3][1], 90) && ok(h[2][1], 10.39) && ok(h[3][1], 120) && ok(r[2][1], 1.73) && ok(p[3][1], 108); })()],
  ['DMS: 47.31 -> 47° 18′ 36″; -33.5 -> -33° 30′ 0″; 40° 26′ 46″ -> 40.446111; 12° 0′ 0″ -> 12.000000', t('grados-decimales-a-grados-minutos-segundos', { modo: 1, dec: 47.31, g: 0, m: 0, s: 0 })[0][1] === '47° 18′ 36″' && t('grados-decimales-a-grados-minutos-segundos', { modo: 1, dec: -33.5, g: 0, m: 0, s: 0 })[0][1] === '-33° 30′ 0″' && t('grados-decimales-a-grados-minutos-segundos', { modo: 2, dec: 0, g: 40, m: 26, s: 46 })[0][1] === '40.446111' && t('grados-decimales-a-grados-minutos-segundos', { modo: 2, dec: 0, g: 12, m: 0, s: 0 })[0][1] === '12.000000'],
  ['Herón: 3-4-5 -> 6; 13-14-15 -> 84; 1-2-5 inválido', ok(t('area-triangulo-heron', { a: 3, b: 4, c: 5 })[0][1], 6) && ok(t('area-triangulo-heron', { a: 13, b: 14, c: 15 })[0][1], 84) && t('area-triangulo-heron', { a: 1, b: 2, c: 5 })[0][0] === 'Aviso'],
  ['ángulos: 180° -> 3.14 rad y 200 gon; 1 vuelta -> 360°; 1 rad -> 57.30°', ok(t('conversor-de-angulos', { x: 180, modo: 1 })[1][1], 3.14) && ok(t('conversor-de-angulos', { x: 180, modo: 1 })[2][1], 200) && ok(t('conversor-de-angulos', { x: 1, modo: 4 })[0][1], 360) && ok(t('conversor-de-angulos', { x: 1, modo: 2 })[0][1], 57.3)],
  ['volumen: cubo 3 -> 27; esfera r=3 -> 113.10; cilindro r=3 h=5 -> 141.37; cono -> 47.12', ok(t('volumen-de-cuerpos-geometricos', { modo: 1, a: 3, h: 0 })[0][1], 27) && ok(t('volumen-de-cuerpos-geometricos', { modo: 3, a: 3, h: 0 })[0][1], 113.1) && ok(t('volumen-de-cuerpos-geometricos', { modo: 2, a: 3, h: 5 })[0][1], 141.37) && ok(t('volumen-de-cuerpos-geometricos', { modo: 4, a: 3, h: 5 })[0][1], 47.12)],
  ['datos: 1 GB -> 0.93 GiB y 8e9 bits; 1 GiB -> 1073741824 bytes; 1 KiB -> 1024 bytes', ok(t('conversor-de-datos-digitales', { x: 1, modo: 4 })[7][1], 0.93) && ok(t('conversor-de-datos-digitales', { x: 1, modo: 4 })[1][1], 8e9) && ok(t('conversor-de-datos-digitales', { x: 1, modo: 7 })[0][1], 1073741824) && ok(t('conversor-de-datos-digitales', { x: 1, modo: 5 })[0][1], 1024)],
];
checks.forEach(([n, r]) => console.log((r ? 'OK   ' : 'FALLA'), n));
console.log('Páginas generadas:', C.length + 1, '->', OUT);
