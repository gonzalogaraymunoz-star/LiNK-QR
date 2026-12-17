import assert from 'node:assert/strict';
import test from 'node:test';
import {advanceMerchantPilot, makeMerchantPilot} from '../src/components/merchantPilot.ts';

const initial = makeMerchantPilot();
const proposal = {...initial, responsible:'Equipo demo', nextAction:'Revisar', actionDate:'2026-12-18', offer:'Cupones demo'};
function ok(result: ReturnType<typeof advanceMerchantPilot>) {
  if (!result.ok) assert.fail(result.message);
  return result.record;
}

test('requiere responsable, próximo paso, fecha y producto', () => {
  assert.equal(advanceMerchantPilot(initial,{type:'propose'}).ok,false);
  assert.equal(ok(advanceMerchantPilot(proposal,{type:'propose'})).stage,'propuesta');
});

test('sin aprobación y evidencia no hay traspaso ni activación', () => {
  const record=ok(advanceMerchantPilot(proposal,{type:'propose'}));
  assert.equal(advanceMerchantPilot(record,{type:'approve'}).ok,false);
  assert.equal(advanceMerchantPilot(record,{type:'enable',capability:'Cupones'}).ok,false);
});

test('convenio aprobado conserva ID e historial y activa solo con acción posterior', () => {
  const record=ok(advanceMerchantPilot(proposal,{type:'propose'}));
  const client=ok(advanceMerchantPilot({...record,agreement:'DEMO-01',approvedBy:'Aprobación demo',contracted:['Cupones']},{type:'approve'}));
  assert.equal(client.stage,'cliente');
  assert.equal(client.id,initial.id);
  assert.equal(client.history.length,3);
  assert.deepEqual(client.enabled,[]);
  assert.equal(advanceMerchantPilot(client,{type:'enable',capability:'Web'}).ok,false);
  const enabled=ok(advanceMerchantPilot(client,{type:'enable',capability:'Cupones'}));
  assert.deepEqual(enabled.enabled,['Cupones']);
  assert.equal(advanceMerchantPilot(enabled,{type:'enable',capability:'Cupones'}).ok,false);
  assert.equal(advanceMerchantPilot(enabled,{type:'approve'}).ok,false);
});
