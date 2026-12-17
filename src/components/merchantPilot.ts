export const capabilities = ['Cupones', 'Web', 'Reservas', 'Contenido'] as const;
export type Capability = typeof capabilities[number];
export type MerchantPilot = {
  id: string;
  stage: 'prospecto' | 'propuesta' | 'cliente';
  responsible: string;
  nextAction: string;
  actionDate: string;
  offer: string;
  agreement: string;
  approvedBy: string;
  contracted: Capability[];
  enabled: Capability[];
  history: string[];
};
export const makeMerchantPilot = (): MerchantPilot => ({
  id: 'DEMO-COMERCIO-01', stage: 'prospecto', responsible: '', nextAction: '',
  actionDate: '', offer: '', agreement: '', approvedBy: '', contracted: [],
  enabled: [], history: ['VENTA · Ficha de prueba abierta.'],
});

type Action = { type: 'propose' } | { type: 'approve' } | { type: 'enable'; capability: Capability };
type Result = { ok: true; record: MerchantPilot } | { ok: false; message: string };

export function advanceMerchantPilot(record: MerchantPilot, action: Action): Result {
  const apply = (change: Partial<MerchantPilot>, entry: string): Result => ({
    ok: true, record: {...record, ...change, history: [...record.history, entry]},
  });
  const fail = (message: string): Result => ({ok: false, message});
  if (action.type === 'propose') {
    if (record.stage !== 'prospecto') return fail('La ficha ya tiene una propuesta.');
    if (![record.responsible, record.nextAction, record.actionDate, record.offer].every(s => s.trim())) {
      return fail('Completa responsable, próxima acción, fecha y propuesta.');
    }
    return apply({stage: 'propuesta'}, 'VENTA · Propuesta registrada.');
  }
  if (action.type === 'approve') {
    if (record.stage !== 'propuesta') return fail('Primero registra una propuesta.');
    if (!record.agreement.trim() || !record.approvedBy.trim() || !record.contracted.length) {
      return fail('Completa referencia del convenio, quién aprobó y las capacidades contratadas.');
    }
    if (record.contracted.some(capability => !capabilities.includes(capability))) {
      return fail('Hay una capacidad no reconocida.');
    }
    return apply({stage: 'cliente', enabled: []}, 'VENTA → OPERA · Convenio aprobado; misma ficha, sin activar nada.');
  }
  if (record.stage !== 'cliente') return fail('El convenio todavía no está aprobado.');
  if (!record.contracted.includes(action.capability)) return fail('Esa capacidad no está contratada.');
  if (record.enabled.includes(action.capability)) return fail('Esa capacidad ya está habilitada.');
  return apply({enabled: [...record.enabled, action.capability]}, 'OPERA · Habilitación de prueba: ' + action.capability + '.');
}
