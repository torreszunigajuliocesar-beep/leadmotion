// Nodo Code "Validar solicitud". Este archivo es la fuente: `node construir.mjs` lo inserta en el flujo.
// Entrada: cuerpo del formulario. Salida: { valido, motivo, errores, p, telegram, correo }.
function validarSolicitud(cuerpo, ahora) {
  const b = cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo) ? cuerpo : {};
  const txt = (v, max) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, max);
  const una = (v, max) => txt(v, max).replace(/\s+/g, ' ');
  const CANTIDADES = ['1 video', '4 videos', '8 videos', '12 videos', 'Más de 12 videos', 'Proyecto personalizado'];
  const p = {
    id: una(b.id, 36).toLowerCase(), nombre: una(b.nombre, 100), empresa: una(b.empresa, 120), whatsapp: una(b.whatsapp, 22), correo: una(b.correo, 120).toLowerCase(), red: una(b.red, 120),
    servicio: una(b.servicio, 80), cantidad: una(b.cantidad, 30), duracion: una(b.duracion, 40), paquete: una(b.paquete, 60), descripcion: txt(b.descripcion, 1500), presupuesto: una(b.presupuesto, 60),
    fuente: una(b.fuente, 200) || 'directo', referencia: una(b.referencia, 200), pagina: una(b.pagina, 300), consentimiento: b.consentimiento === true,
    utm: Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid'].flatMap((k) => (una(b.utm && b.utm[k], 200) ? [[k, una(b.utm[k], 200)]] : []))),
  };
  const errores = [];
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p.id)) errores.push('id');
  if (p.nombre.length < 3) errores.push('nombre');
  if (p.empresa.length < 2) errores.push('empresa');
  const tel = p.whatsapp.replace(/\D/g, '');
  if (tel.length < 10 || tel.length > 15) errores.push('whatsapp');
  if (p.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.correo)) errores.push('correo');
  if (!p.servicio) errores.push('servicio');
  if (!CANTIDADES.includes(p.cantidad)) errores.push('cantidad');
  if (p.descripcion.length < 10) errores.push('descripcion');
  if (!p.consentimiento) errores.push('consentimiento');
  // Campo trampa lleno o formulario resuelto en menos de 3 segundos: casi siempre es un robot
  const robot = una(b.sitio_web, 50) !== '' || !(Number(b.segundos) >= 3);
  const fecha = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Hermosillo', dateStyle: 'long', timeStyle: 'short' }).format(ahora);
  const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const mensaje = [
    '🎬 NUEVO PROSPECTO | LEADMOTION',
    `👤 Nombre: ${p.nombre}`,
    `🏢 Profesión o empresa: ${p.empresa}`,
    `📱 WhatsApp: ${p.whatsapp}`,
    `🎥 Servicio: ${p.servicio}`,
    `📦 Paquete: ${p.paquete ? `${p.paquete} (${p.cantidad})` : p.cantidad}`,
    `💰 Presupuesto: ${p.presupuesto || 'No indicado'}`,
    `📝 Proyecto: ${p.descripcion}`,
    `📅 Fecha: ${fecha}`,
    '🚀 Nuevo cliente potencial para LeadMotion.',
  ].join('\n');
  const correo = `${mensaje}\n\nCorreo: ${p.correo || 'No indicado'}\nRed social: ${p.red || 'No indicada'}\nDuración por video: ${p.duracion || 'No indicada'}\nFuente: ${p.fuente}${Object.keys(p.utm).length ? ` ${JSON.stringify(p.utm)}` : ''}\nFolio: ${p.id}`;
  return { valido: !errores.length && !robot, motivo: robot ? 'robot' : errores.length ? 'datos' : '', errores, p, telegram: html(mensaje), correo };
}
