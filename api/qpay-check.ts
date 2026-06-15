export const config = { runtime: 'nodejs' };

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const username = process.env.QPAY_USERNAME;
  const password = process.env.QPAY_PASSWORD;

  if (!username || !password) {
    return new Response(JSON.stringify({ error: 'QPay not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { invoiceId } = await request.json() as { invoiceId: string };
  const auth = Buffer.from(`${username}:${password}`).toString('base64');

  const qpayRes = await fetch('https://merchant.qpay.mn/v2/payment/check', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${auth}`,
    },
    body: JSON.stringify({
      object_type: 'INVOICE',
      object_id: invoiceId,
    }),
  });

  const data = await qpayRes.json();
  return new Response(JSON.stringify(data), {
    status: qpayRes.ok ? 200 : qpayRes.status,
    headers: { 'Content-Type': 'application/json' },
  });
}
