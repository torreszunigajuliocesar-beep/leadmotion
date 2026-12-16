// Prueba la validación, el formato de Telegram y el SQL. Uso: node pruebas/automatizacion.mjs
import assert from 'node:assert/strict'
import { INSERTAR, MARCAR, base, valores, validarSolicitud } from './servidor-prospectos.mjs'
const bueno = { id: '3f2b8c1e-5d4a-4b6f-9a7c-1234567890ab', nombre: 'Persona de Prueba', empresa: 'Consultorio <Prueba> & Asociados', whatsapp: '000 000 0000', correo: '', red: '', servicio: 'Motion graphics', cantidad: '8 videos', duracion: '30 a 60 segundos', paquete: 'LEADMOTION PRO', descripcion: "Texto con 'comillas', $1 y ; drop table prospectos;", presupuesto: '', consentimiento: true, fuente: 'instagram', utm: { utm_source: 'instagram', raro: 'x' }, sitio_web: '', segundos: 40 }
const hora = new Date('2026-01-02T03:30:00Z')
let n = 0; const ok = (t, f) => Promise.resolve(f()).then(() => { n++; console.log('  ok ', t) })
await ok('acepta una solicitud completa y descarta UTM desconocidos', () => { const v = validarSolicitud(bueno, hora); assert.equal(v.valido, true); assert.deepEqual(v.p.utm, { utm_source: 'instagram' }) })
await ok('formato exacto de Telegram, hora de Hermosillo y HTML escapado', () => {
  const l = validarSolicitud(bueno, hora).telegram.split('\n')
  assert.deepEqual(l.map((x) => x.split(':')[0]), ['🎬 NUEVO PROSPECTO | LEADMOTION', '👤 Nombre', '🏢 Profesión o empresa', '📱 WhatsApp', '🎥 Servicio', '📦 Paquete', '💰 Presupuesto', '📝 Proyecto', '📅 Fecha', '🚀 Nuevo cliente potencial para LeadMotion.'])
  assert.match(l[8], /1 de enero de 2026/); assert.match(l[8], /8:30/); assert.match(l[2], /&lt;Prueba&gt; &amp;/)
})
await ok('rechaza robots (campo trampa y envío instantáneo)', () => { assert.equal(validarSolicitud({ ...bueno, sitio_web: 'x' }, hora).motivo, 'robot'); assert.equal(validarSolicitud({ ...bueno, segundos: 0 }, hora).valido, false) })
await ok('rechaza datos incompletos, sin consentimiento o malformados', () => { for (const x of [{ nombre: '' }, { whatsapp: '123' }, { correo: 'a@b' }, { cantidad: '500' }, { consentimiento: 'true' }, { id: 'x' }, { descripcion: null }]) assert.equal(validarSolicitud({ ...bueno, ...x }, hora).valido, false); for (const x of [null, 'a', [], 5, undefined]) assert.equal(validarSolicitud(x, hora).valido, false) })
const db = await base(), v = validarSolicitud(bueno, hora)
await ok('guarda con estado Nuevo y texto hostil intacto', async () => { const { rows } = await db.query(INSERTAR, valores(v.p).map(String)); assert.equal(rows[0].nuevo, true); const r = (await db.query('select * from prospectos')).rows[0]; assert.equal(r.estado, 'Nuevo'); assert.equal(r.descripcion, bueno.descripcion); assert.equal(r.correo, null); assert.deepEqual(r.utm, { utm_source: 'instagram' }) })
await ok('un reintento con el mismo id no duplica', async () => { const { rows } = await db.query(INSERTAR, valores(v.p).map(String)); assert.equal(rows[0].nuevo, false); assert.equal((await db.query('select count(*)::int c from prospectos')).rows[0].c, 1) })
await ok('acepta los 8 estados, rechaza otros y guarda historial', async () => { for (const e of ['Contactado', 'Cotización enviada', 'En negociación', 'Cliente confirmado', 'Proyecto en edición', 'Proyecto entregado', 'No interesado', 'Nuevo']) await db.query('update prospectos set estado=$1', [e]); await assert.rejects(db.query("update prospectos set estado='Otro'")); assert.equal((await db.query('select count(*)::int c from prospectos_historial')).rows[0].c, 8) })
await ok('marca el aviso enviado', async () => { await db.query(MARCAR, [bueno.id]); assert.ok((await db.query('select telegram_en from prospectos')).rows[0].telegram_en) })
console.log(`${n} pruebas de automatización correctas`); process.exit(0)
