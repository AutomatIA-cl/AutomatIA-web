// Vercel Serverless Function — Pipeline seguro de leads para AutomatIA
// Oculta credenciales/webhooks del cliente, valida honeypot anti-spam y retorna estado HTTP real.

const DEFAULT_CRM_WEBHOOK =
  'https://script.google.com/macros/s/AKfycbzRwRvf-wABZ6X1_3d9lWcFn-FuyAu631d1WFZi8Gt1se-Ohd4CHDTv43e3055gcrU/exec';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Formato JSON inválido.' });
    }
  }

  const {
    nombre = '',
    email = '',
    whatsapp = '',
    plan = 'diagnostico',
    perfil = '',
    origen = 'Landing AutomatIA',
    funnel_stage = 'BOF',
    website = ''
  } = body || {};

  // 1. Validación real de honeypot anti-spam (descarta bots silenciosamente sin contaminar el CRM)
  if (typeof website === 'string' && website.trim() !== '') {
    return res.status(200).json({ ok: true });
  }

  // 2. Validación estricta de campos obligatorios
  const cleanNombre = String(nombre).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanWhatsapp = String(whatsapp).trim();
  const cleanPlan = String(plan || 'diagnostico').trim().slice(0, 60);
  const cleanPerfil = String(perfil || '').trim().slice(0, 60);
  const cleanOrigen = String(origen || 'Landing AutomatIA').trim().slice(0, 120);
  const cleanStage = String(funnel_stage || 'BOF').trim().slice(0, 20);

  if (cleanNombre.length < 2 || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({
      ok: false,
      error: 'Por favor ingresa un nombre y un correo electrónico válidos.'
    });
  }

  const crmWebhookUrl = process.env.CRM_WEBHOOK_URL || DEFAULT_CRM_WEBHOOK;

  try {
    const payload = {
      nombre: cleanNombre,
      email: cleanEmail,
      whatsapp: cleanWhatsapp,
      plan: cleanPlan,
      perfil: cleanPerfil,
      origen: `${cleanOrigen} [plan: ${cleanPlan}]`,
      funnel_stage: cleanStage,
      timestamp: new Date().toISOString()
    };

    const webhookRes = await fetch(crmWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      redirect: 'follow',
      body: JSON.stringify(payload)
    });

    if (!webhookRes.ok) {
      throw new Error(`CRM webhook HTTP ${webhookRes.status}`);
    }

    return res.status(200).json({
      ok: true,
      plan: cleanPlan
    });
  } catch (err) {
    console.error('AutomatIA /api/leads error:', err);
    return res.status(502).json({
      ok: false,
      error: 'No pudimos registrar tu solicitud en este momento. Por favor intenta nuevamente o escríbenos por WhatsApp.'
    });
  }
}
