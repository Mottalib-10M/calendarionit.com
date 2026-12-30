import { defineText } from '../../lib/define';
import type { Helpers } from '../../lib/guide-types';

const datos = (h: Helpers) => {
  const c = h.M.ciudad('medellin')!;
  const ord = c.regimenes.find((r) => r.id === 'ordinario')!;
  const simp = c.regimenes.find((r) => r.id === 'simplificado')!;
  const decl = ord.filas.find((f) => f.accion === 'decl')!.fechas;
  const pago = ord.filas.find((f) => f.accion === 'pago')!.fechas.todos;
  return { c, ord, simp, decl, pago, rete: c.retencion!.filas };
};
const ORDEN = ['0', '9', '8', '7', '6', '5', '4', '3', '2', '1'];

/** « 24-feb » : fecha corta para la tabla 2027 ; el año solo si no es 2027. */
const corto = (_h: Helpers, iso: string) => `${Number(iso.slice(8))}-${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(iso.slice(5, 7)) - 1]}${iso.startsWith('2027') ? '' : `-${iso.slice(0, 4)}`}`;

export default defineText({
  slug: 'ica-medellin',
  nav: 'ICA Medellín',
  card: 'Declaración anual por último dígito en abril, pago hasta junio, cobro bimestral del régimen simplificado y ReteICA.',
  title: 'ICA Medellín 2026: fechas por dígito del NIT y ReteICA',
  description: 'ICA Medellín 2026: declaración del año gravable 2025 del 17 al 30 de abril según el último dígito, pago hasta el 25 de junio y ReteICA bimestral en fecha común.',
  h1: 'ICA de Medellín: calendario 2026',
  intro: 'En Medellín se declara en abril y se paga después, con la factura que emite el Distrito.',
  resume: (h) => {
    const { decl, pago, rete, simp } = datos(h);
    return `En Medellín, el impuesto de industria y comercio del año gravable 2025 se declaró en 2026 según la Resolución 202550100057 de 2025. El régimen ordinario presentó la declaración del ${h.date(decl['0'])} (NIT terminado en 0) al ${h.date(decl['1'])} (terminado en 1) según el último dígito del NIT o la cédula. Lo particular de Medellín es que declarar y pagar son pasos separados: el Distrito factura en mayo las declaraciones presentadas a tiempo y el pago vence el ${h.date(pago)}; autorretenedores y ocasionales pagan al presentar. El régimen simplificado, para personas naturales con un solo establecimiento e ingresos de hasta ${simp.quien.es.match(/[\d.]+ UVT/)![0]} (Acuerdo 093 de 2023), no declara: paga un documento de cobro cada bimestre. La retención de ICA (ReteICA) se declara y paga cada bimestre en una fecha única para todos; la del último bimestre de 2026 vence el ${h.date(rete[rete.length - 1].fechas.todos)}. La resolución no prevé descuento por pronto pago del ICA.`;
  },
  faqs: (h) => {
    const { pago, rete } = datos(h);
    return [
      { q: '¿Si declaré el ICA en Medellín a tiempo, cuándo tengo que pagarlo?', a: `Hasta el ${h.date(pago)}, con la factura que el Distrito genera en mayo a partir de su declaración, siempre que la Administración la haya procesado. Si al presentar eligió «Declarar y pagar», o si es autorretenedor u ocasional, el pago debía hacerse en el mismo momento de la presentación. Así lo dice el parágrafo 1 del artículo 3 de la Resolución 202550100057 de 2025.` },
      { q: '¿Debo presentar la declaración de ReteICA en Medellín si no retuve nada?', a: `No. La Resolución 202550100057 de 2025 dice que no es obligatorio presentar la declaración de retención en la fuente de industria y comercio en el bimestre en que no se practicaron retenciones. Si retuvo en el quinto bimestre de 2026, la fecha límite para declarar y pagar es el ${h.date(rete[4].fechas.todos)}, igual para todos los NIT.` },
      { q: '¿Cuándo se declara el ICA de Medellín en 2027?', a: `Del ${h.date(h.M.ICA_2027.medellin!.regimenes.ordinario[0].fechas['0'])} (NIT terminado en 0) al ${h.date(h.M.ICA_2027.medellin!.regimenes.ordinario[0].fechas['1'])} (terminado en 1), según la ${h.M.ICA_2027.medellin!.acto}. Es la declaración del año gravable 2026 del régimen ordinario. El calendario que publicó el Distrito no indica la fecha de pago de la factura; autorretenedores y ocasionales pagan al presentar la declaración.` },
    ];
  },
  body: (h) => {
    const { c, decl, simp, rete } = datos(h);
    const filasDecl = ORDEN.map((d) => [d, h.date(decl[d]).replace(' de 2026', '')]);
    const filasBim = simp.filas.map((f, i) => [`${i + 1}`, h.date(f.fechas.todos).replace(' de 2026', ''), h.date(rete[i].fechas.todos).replace(' de 2026', '')]);
    const c27 = h.M.ICA_2027.medellin!, d27 = c27.regimenes.ordinario[0].fechas;
    const bim27 = c27.regimenes.simplificado.map((f, i) => [`${i + 1}`, corto(h, f.fechas.todos), corto(h, c27.retencion[i].fechas.todos)]);
    return `
<h2>Cómo usar la calculadora</h2>
<p>Escriba el último dígito de su NIT, elija régimen ordinario o simplificado y marque ReteICA si retiene. El .ics las lleva a su agenda.</p>
<h2>Declaración anual del ICA de Medellín, año gravable 2025, por último dígito</h2>
${h.table(['Último dígito', 'Fecha límite para declarar'], filasDecl, `Año 2026, ${c.acto}, art. 1. El calendario empieza por el dígito 0`, ['l', 'l'])}
<p>Después, todos pagan la factura en la misma fecha.</p>
<h2>Régimen simplificado y ReteICA: seis bimestres</h2>
${h.table(['Bimestre', 'Cobro régimen simplificado', 'ReteICA (declarar y pagar)'], filasBim, 'Fechas únicas de 2026, sin distinción por NIT', ['l', 'l', 'l'])}
<h2>ICA Medellín 2027: fechas por dígito y ReteICA</h2>
${h.table(['Último dígito', ...ORDEN], [['Abril de 2027', ...ORDEN.map((d) => String(Number(d27[d].slice(8))))]], 'Declaración del año gravable 2026', ['l', ...ORDEN.map(() => 'r' as const)])}
<p><a href="${c27.url}" target="_blank" rel="nofollow noopener noreferrer">Resolución 202650009035 de 2026</a>. La autorretención del sexto bimestre vence antes, el 22 de diciembre.</p>
<h3>Simplificado y ReteICA 2027</h3>
${h.table(['Bimestre de 2027', 'Simplificado', 'ReteICA'], bim27, '', ['l', 'l', 'l'])}
<p>El Distrito liquida el impuesto del simplificado y envía el cobro. Quien está en el ${h.a('simple', 'Régimen Simple de Tributación')} no puede estar en él (Acuerdo 093 de 2023, art. 62). Vea el ${h.a('ica-bogota', 'ICA de Bogotá')}.</p>`;
  },
});
