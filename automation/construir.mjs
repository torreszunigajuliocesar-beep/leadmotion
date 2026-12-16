// Genera flujo-n8n.json a partir de validar.js. Uso: node construir.mjs
import fs from 'node:fs'
export const INSERTAR = `insert into prospectos (id, nombre, empresa, whatsapp, correo, red_social, servicio, cantidad, duracion, paquete, descripcion, presupuesto, fuente, utm, referencia, pagina, consentimiento)
values ($1::uuid, $2, $3, $4, nullif($5,''), nullif($6,''), $7, $8, nullif($9,''), nullif($10,''), $11, nullif($12,''), $13, $14::jsonb, nullif($15,''), nullif($16,''), $17::boolean)
on conflict (id) do update set reintentos = prospectos.reintentos + 1
returning id, reintentos = 0 as nuevo`
export const MARCAR = 'update prospectos set telegram_en = now() where id = $1::uuid'
export const CAMPOS = ['id', 'nombre', 'empresa', 'whatsapp', 'correo', 'red', 'servicio', 'cantidad', 'duracion', 'paquete', 'descripcion', 'presupuesto', 'fuente', 'utm', 'referencia', 'pagina', 'consentimiento']
const V = "$('Validar solicitud').first().json"
const codigo = `${fs.readFileSync(new URL('validar.js', import.meta.url), 'utf8').replace(/^\/\/.*\n/gm, '')}
return [{ json: validarSolicitud($input.first().json.body, new Date()) }];`
const nodo = (name, type, typeVersion, position, parameters, extra = {}) => ({ id: name.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-'), name, type: `n8n-nodes-base.${type}`, typeVersion, position, parameters, ...extra })
const si = (expr) => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and', conditions: [{ id: 'c1', leftValue: `={{ ${expr} }}`, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] }, options: {} })
const responder = (cuerpo, codigoHttp) => ({ respondWith: 'json', responseBody: cuerpo, options: { responseCode: codigoHttp } })
const reintenta = { retryOnFail: true, maxTries: 3, waitBetweenTries: 3000, onError: 'continueRegularOutput' }
const flujo = {
  name: 'LeadMotion | Prospectos del sitio',
  nodes: [
    nodo('Formulario del sitio', 'webhook', 2, [0, 300], { httpMethod: 'POST', path: 'leadmotion-prospectos', responseMode: 'responseNode', options: { allowedOrigins: 'https://CAMBIAR-POR-EL-DOMINIO-DEL-SITIO' } }, { webhookId: 'leadmotion-prospectos' }),
    nodo('Validar solicitud', 'code', 2, [220, 300], { jsCode: codigo }),
    nodo('¿Es válida?', 'if', 2.2, [440, 300], si('$json.valido')),
    nodo('Rechazar', 'respondToWebhook', 1.1, [680, 480], responder('={{ JSON.stringify({ ok: false, errores: $json.errores }) }}', 422)),
    nodo('Guardar prospecto', 'postgres', 2.5, [680, 220], { operation: 'executeQuery', query: INSERTAR, options: { queryReplacement: `={{ [${CAMPOS.map((c) => (c === 'utm' ? 'JSON.stringify($json.p.utm)' : `$json.p.${c}`)).join(', ')}] }}` } }, { onError: 'continueErrorOutput' }),
    nodo('Confirmar al sitio', 'respondToWebhook', 1.1, [920, 140], responder('={{ JSON.stringify({ ok: true, id: $json.id }) }}', 200)),
    nodo('Avisar error al sitio', 'respondToWebhook', 1.1, [920, 340], responder('={{ JSON.stringify({ ok: false }) }}', 500)),
    nodo('¿Es nuevo?', 'if', 2.2, [1140, 140], si("$('Guardar prospecto').first().json.nuevo")),
    nodo('Destinos', 'set', 3.4, [1360, 120], { mode: 'manual', duplicateItem: false, assignments: { assignments: [['chat_id', 'CAMBIAR_CHAT_ID'], ['correo_destino', 'CAMBIAR_CORREO_DESTINO'], ['correo_remitente', 'CAMBIAR_CORREO_REMITENTE']].map(([name, value], i) => ({ id: `d${i}`, name, value, type: 'string' })) }, options: {} }),
    nodo('Aviso por Telegram', 'telegram', 1.2, [1580, 20], { resource: 'message', operation: 'sendMessage', chatId: '={{ $json.chat_id }}', text: `={{ ${V}.telegram }}`, additionalFields: { parse_mode: 'HTML', appendAttribution: false } }, { ...reintenta, onError: 'continueErrorOutput' }),
    nodo('Marcar aviso enviado', 'postgres', 2.5, [1800, 0], { operation: 'executeQuery', query: MARCAR, options: { queryReplacement: `={{ [${V}.p.id] }}` } }, reintenta),
    nodo('Aviso por correo', 'emailSend', 2.1, [1580, 240], { fromEmail: '={{ $json.correo_remitente }}', toEmail: '={{ $json.correo_destino }}', subject: `=Nuevo prospecto: {{ ${V}.p.nombre }}, {{ ${V}.p.cantidad }}`, emailFormat: 'text', text: `={{ ${V}.correo }}`, options: { appendAttribution: false } }, reintenta),
  ],
  connections: {
    'Formulario del sitio': { main: [[{ node: 'Validar solicitud', type: 'main', index: 0 }]] },
    'Validar solicitud': { main: [[{ node: '¿Es válida?', type: 'main', index: 0 }]] },
    '¿Es válida?': { main: [[{ node: 'Guardar prospecto', type: 'main', index: 0 }], [{ node: 'Rechazar', type: 'main', index: 0 }]] },
    'Guardar prospecto': { main: [[{ node: 'Confirmar al sitio', type: 'main', index: 0 }], [{ node: 'Avisar error al sitio', type: 'main', index: 0 }]] },
    'Confirmar al sitio': { main: [[{ node: '¿Es nuevo?', type: 'main', index: 0 }]] },
    '¿Es nuevo?': { main: [[{ node: 'Destinos', type: 'main', index: 0 }], []] },
    Destinos: { main: [[{ node: 'Aviso por Telegram', type: 'main', index: 0 }, { node: 'Aviso por correo', type: 'main', index: 0 }]] },
    'Aviso por Telegram': { main: [[{ node: 'Marcar aviso enviado', type: 'main', index: 0 }], []] },
  },
  settings: { executionOrder: 'v1', timezone: 'America/Hermosillo', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'all' },
}
fs.writeFileSync(new URL('flujo-n8n.json', import.meta.url), JSON.stringify(flujo, null, 2) + '\n')
console.log('flujo-n8n.json:', flujo.nodes.length, 'nodos')
