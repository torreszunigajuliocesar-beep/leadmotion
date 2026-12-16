// Webhook local que ejecuta la validación y el SQL reales del flujo contra un PostgreSQL embebido. Solo para pruebas.
import { PGlite } from '@electric-sql/pglite'
import http from 'node:http'
import fs from 'node:fs'
const A = new URL('../../automation/', import.meta.url)
export const { INSERTAR, MARCAR, CAMPOS } = await import(new URL('construir.mjs', A).href)
export const validarSolicitud = new Function(`${fs.readFileSync(new URL('validar.js', A), 'utf8')};return validarSolicitud`)()
export async function base() { const db = new PGlite(); const sql = fs.readFileSync(new URL('esquema.sql', A), 'utf8'); await db.exec(sql); await db.exec(sql); return db }
export const valores = (p) => CAMPOS.map((c) => (c === 'utm' ? JSON.stringify(p.utm) : p[c]))
export async function servidor(puerto = 5678) {
  const db = await base(), estado = { falla: false, telegram: [] }
  const s = http.createServer((q, r) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Content-Type': 'application/json' }
    if (q.method === 'OPTIONS') return r.writeHead(204, cors).end()
    let t = ''; q.on('data', (c) => (t += c)).on('end', async () => {
      const fin = (c, o) => r.writeHead(c, cors).end(JSON.stringify(o))
      await new Promise((x) => setTimeout(x, 350))
      if (estado.falla) return fin(500, { ok: false })
      const v = validarSolicitud(JSON.parse(t), new Date())
      if (!v.valido) return fin(422, { ok: false, errores: v.errores })
      const { rows: [f] } = await db.query(INSERTAR, valores(v.p).map(String))
      if (f.nuevo) estado.telegram.push(v.telegram)
      fin(200, { ok: true, id: f.id })
    })
  })
  await new Promise((x) => s.listen(puerto, x))
  return { db, estado, cerrar: () => s.close() }
}
