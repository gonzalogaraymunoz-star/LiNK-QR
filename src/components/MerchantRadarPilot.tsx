import React, {useState} from 'react';
import {advanceMerchantPilot, capabilities, makeMerchantPilot, type MerchantPilot} from './merchantPilot.ts';

const inputClass = 'mt-1 w-full rounded-lg border border-[#e9e2d3] bg-white px-3 py-2 text-sm text-[#11120f]';
const buttonClass = 'rounded-lg bg-[#24392c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40';
const labels = {prospecto: 'Prospecto', propuesta: 'Propuesta', cliente: 'Cliente'};

export function MerchantRadarPilot({onExit}: {onExit: () => void}) {
  const [record, setRecord] = useState(makeMerchantPilot);
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const edit = (patch: Partial<MerchantPilot>) => setRecord(current => ({...current, ...patch}));
  const run = (action: Parameters<typeof advanceMerchantPilot>[1]) => {
    const result = advanceMerchantPilot(record, action);
    setDone(result.ok);
    if (!result.ok) return setMessage(result.message);
    setRecord(result.record);
    setMessage(result.record.history.at(-1) ?? '');
  };
  const input = (label: string, key: 'responsible' | 'nextAction' | 'actionDate' | 'offer' | 'agreement' | 'approvedBy', type = 'text') =>
    <label className="block text-sm font-medium">{label}
      <input className={inputClass} type={type} value={record[key]} onChange={event => edit({[key]: event.target.value})}/>
    </label>;

  return <section className="mx-auto max-w-5xl space-y-5 rounded-2xl border border-[#e9e2d3] bg-[#fffdf7] p-5 text-[#11120f]" aria-labelledby="pilot-title">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-wider text-[#526253]">LINK ID · Radar de comercios · prueba</p>
        <h2 id="pilot-title" className="text-2xl font-bold">Una ficha, de prospecto a cliente</h2>
        <p className="max-w-xl text-sm text-[#55584f]">Comercio ficticio. Este ensayo no guarda datos, envía mensajes, publica cupones ni mueve dinero. Usa solo datos de ejemplo.</p>
      </div>
      <button className="rounded-lg border px-3 py-2 text-sm" onClick={onExit}>Volver al Radar</button>
    </header>
    <div className="rounded-xl bg-[#eef3e9] p-4">
      <p className="text-xs font-semibold text-[#526253]">{record.id} · Sin registro en producción</p>
      <p className="font-bold">Comercio de prueba · {labels[record.stage]}</p>
    </div>
    {record.stage === 'prospecto' && <form onSubmit={e => {e.preventDefault(); run({type:'propose'});}} className="space-y-3">
      <h3 className="text-lg font-bold">VENTA · preparar propuesta</h3>
      <div className="grid gap-3 sm:grid-cols-2">{input('Responsable interno', 'responsible')}{input('Próxima acción', 'nextAction')}{input('Fecha de la acción', 'actionDate', 'date')}{input('Producto o propuesta LINK', 'offer')}</div>
      <button className={buttonClass}>Registrar propuesta de prueba</button>
    </form>}
    {record.stage === 'propuesta' && <form onSubmit={e => {e.preventDefault(); run({type:'approve'});}} className="space-y-3">
      <h3 className="text-lg font-bold">VENTA · aprobar convenio de prueba</h3>
      <p className="text-sm">Propuesta: {record.offer} · Responsable: {record.responsible}</p>
      <div className="grid gap-3 sm:grid-cols-2">{input('Referencia del convenio', 'agreement')}{input('Quién lo aprobó', 'approvedBy')}</div>
      <fieldset className="flex flex-wrap gap-3"><legend className="mb-2 text-sm font-semibold">Capacidades contratadas</legend>
        {capabilities.map(capability => <label key={capability} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={record.contracted.includes(capability)} onChange={event => edit({contracted: event.target.checked ? [...record.contracted, capability] : record.contracted.filter(item => item !== capability)})}/>{capability}</label>)}
      </fieldset>
      <button className={buttonClass}>Aprobar y pasar a Cliente de prueba</button>
    </form>}
    {record.stage === 'cliente' && <div className="space-y-3">
      <h3 className="text-lg font-bold">OPERA · onboarding de prueba</h3>
      <p className="text-sm">Convenio: {record.agreement} · Aprobación: {record.approvedBy}. No se habilita nada hasta que lo decidas aquí.</p>
      <ul className="grid gap-2 sm:grid-cols-2">{capabilities.map(capability => <li key={capability} className="flex items-center justify-between gap-2 rounded-xl border p-3 text-sm">
        <span>{capability}</span>
        {!record.contracted.includes(capability) ? <span>No contratada</span> : record.enabled.includes(capability) ? <span>Habilitada en prueba</span> : <button className={buttonClass} onClick={() => run({type:'enable', capability})}>Habilitar en prueba</button>}
      </li>)}</ul>
      <p className="rounded-xl border p-3 text-sm"><strong>FINANZAS:</strong> liquidación fuera de este piloto. No hay cobros ni montos registrados.</p>
    </div>}
    {message && <p className={done?'text-sm text-[#325e38]':'text-sm text-[#973922]'} role="status">{message}</p>}
    <div className="flex flex-wrap items-start justify-between gap-3 border-t border-[#e9e2d3] pt-4"><div><h3 className="text-sm font-bold">Historial de la misma ficha</h3><ol className="mt-1 space-y-1 text-sm">{record.history.map(entry => <li key={entry}>{entry}</li>)}</ol></div>
      <button className="rounded-lg border px-3 py-2 text-sm" onClick={() => {setRecord(makeMerchantPilot());setMessage('');}}>Reiniciar prueba</button>
    </div>
  </section>;
}
