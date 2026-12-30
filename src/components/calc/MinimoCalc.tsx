/** Salario mínimo vigente (2026, y 2027 desde el 1 de enero) : lo que recibe el trabajador (auxilio de transporte, aportes) para un salario dado. */
import NumberField from '../ui/NumberField';
import { T, cop, nr, Frame, ResultPanel, useParams, type L } from './kit';
import { useEffect, useState } from 'react';
import { neto, minimoDe, SMMLV } from '../../lib/engine/nomina';
import { P } from '../../lib/engine/params';

declare const __BUILD_DAY__: string;

export default function MinimoCalc({ lang: l, methodHref }: { lang: L; methodHref?: string }) {
  const [v, set] = useParams({ s: SMMLV });
  const [hoy, setHoy] = useState(__BUILD_DAY__);
  // Au 1er janvier, le minimum par défaut suit la date ; un salaire saisi ou partagé n'est pas touché.
  useEffect(() => { const d = new Date().toISOString().slice(0, 10); setHoy(d); if (!new URLSearchParams(window.location.search).has('s')) set('s')(minimoDe(d).smmlv); }, []);
  const M = minimoDe(hoy), y = M === P.nomina ? 2026 : 2027, N27 = P.nomina.minimo_2027;
  const n = neto(v.s, false, hoy);
  const veces = v.s / M.smmlv;
  const form = (
    <>
      <NumberField id="min-s" label={T(l, 'Salario mensual', 'Monthly salary')} value={v.s} onChange={set('s')} unit="COP" max={200000000} lang={l}
        help={T(l, `Mínimo 2026: ${cop(SMMLV, l)}. 2027: ${cop(N27.smmlv, l)}.`, `2026 minimum: ${cop(SMMLV, l)}. 2027: ${cop(N27.smmlv, l)}.`)} />
      {v.s > 0 && v.s < M.smmlv && <p role="status" className="text-sm font-medium text-amber-700">{T(l, 'Por debajo del salario mínimo para jornada completa.', 'Below the full-time minimum wage.')}</p>}
    </>
  );
  const rows = [
    { label: T(l, 'Salario', 'Salary'), value: cop(n.salario, l) },
    { label: T(l, 'Auxilio de transporte', 'Transport allowance'), value: n.auxilio ? cop(n.auxilio, l) : T(l, 'No aplica (más de 2 mínimos)', 'Not due (above 2 minimum wages)') },
    { label: T(l, 'Salud (4 %)', 'Health (4%)'), value: `− ${cop(n.salud, l)}` },
    { label: T(l, 'Pensión (4 %)', 'Pension (4%)'), value: `− ${cop(n.pension, l)}` },
    ...(n.fsp > 0 ? [{ label: T(l, 'Fondo de Solidaridad Pensional', 'Pension solidarity fund'), value: `− ${cop(n.fsp, l)}` }] : []),
  ];
  const result = (
    <ResultPanel lang={l} head={T(l, 'Pago neto del mes', 'Net monthly pay')} value={cop(n.neto, l)}
      sub={T(l, `${nr(veces, l, 2)} salarios mínimos`, `${nr(veces, l, 2)} minimum wages`)}
      rows={rows} methodHref={methodHref}
      notes={[T(l, `Mínimo ${y} ${cop(M.smmlv, l)} (${M.smmlv_acto}) y auxilio ${cop(M.auxilio, l)} (${M.auxilio_acto}).`, `${y} minimum ${cop(M.smmlv, l)} (${M.smmlv_acto}) and allowance ${cop(M.auxilio, l)} (${M.auxilio_acto}).`)]}
      hyp={T(l, 'Salario ordinario de jornada completa, antes de retención en la fuente y de otros descuentos pactados.', 'Ordinary full-time salary, before withholding tax and other agreed deductions.')}
      copyText={`${T(l, 'Neto', 'Net')}: ${cop(n.neto, l)}`} />
  );
  return <Frame form={form} result={result} />;
}
