// Fábrica de calculadoras: genera un sitio estático (HTML puro, sin dependencias).
// Uso: node build.js  -> escribe en ../sitio
const fs = require('fs');
const path = require('path');
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(__dirname, '..', 'sitio');
const BASE = process.env.SITE_URL || ''; // ej. https://usuario.github.io/calculadoras

const P = {
  GT: { n: 'Guatemala', m: 'Q', loc: 'es-GT' },
  MX: { n: 'México', m: '$', loc: 'es-MX', cod: 'MXN' },
  PE: { n: 'Perú', m: 'S/', loc: 'es-PE' },
  ES: { n: 'España', m: '€', loc: 'es-ES' },
  AR: { n: 'Argentina', m: '$', loc: 'es-AR' },
  CO: { n: 'Colombia', m: '$', loc: 'es-CO' },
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
];

const fmtJS = `
function fmt(x,t,loc){ if(t==='n') return (Math.round(x*100)/100).toLocaleString(loc,{maximumFractionDigits:2});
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
<title>${title}</title><meta name="description" content="${desc}">${canon}<style>${css}</style></head><body>
<header><a href="index.html">Calculadoras en español</a></header><main>${body}</main>
<footer>Resultados referenciales; no constituyen asesoría legal ni contable. Verifica siempre con la autoridad de tu país.</footer></body></html>`;
}

fs.mkdirSync(OUT, { recursive: true });
const urls = [];
for (const c of C) {
  const pp = P[c.pais];
  const form = c.campos.map(([id, lab, def]) => `<label for="${id}">${lab}</label><input id="${id}" type="number" step="any" value="${def}">`).join('');
  const body = `<div class="card"><h1>${c.titulo}</h1><p>${c.desc}</p>${form}<button onclick="calc()">Calcular</button><div class="res" id="res"></div></div>
<div class="card">${c.texto}<p class="aviso"><b>Fuente:</b> ${c.fuente}</p><p class="aviso"><a href="index.html">Ver todas las calculadoras</a></p></div>
<script>${fmtJS}
const FN=${c.fn.toString()};const IDS=${JSON.stringify(c.campos.map(x => x[0]))};const MON=${JSON.stringify(pp.m)};const LOC=${JSON.stringify(pp.loc)};
function calc(){const v={};IDS.forEach(i=>v[i]=parseFloat(document.getElementById(i).value)||0);
document.getElementById('res').innerHTML=FN(v).map(r=>'<div><span>'+r[0]+'</span><b>'+(r[2]==='m'?MON+' ':'')+fmt(r[1],r[2]==='n'?'n':'m',LOC)+'</b></div>').join('');}
calc();</script>`;
  fs.writeFileSync(path.join(OUT, c.slug + '.html'), page(c.titulo, c.desc, body, c.slug + '.html'));
  urls.push(c.slug + '.html');
}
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
];
checks.forEach(([n, r]) => console.log((r ? 'OK   ' : 'FALLA'), n));
console.log('Páginas generadas:', C.length + 1, '->', OUT);
