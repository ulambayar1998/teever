export const config = { runtime: 'nodejs' };

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const username = process.env.QPAY_USERNAME;
  const password = process.env.QPAY_PASSWORD;
  const invoiceCode = process.env.QPAY_INVOICE_CODE;

  if (!username || !password || !invoiceCode) {
    return new Response(JSON.stringify({ error: 'QPay not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { amount, description, invoiceNo } = await request.json() as {
    amount: number;
    description: string;
    invoiceNo: string;
  };

  const auth = Buffer.from(`${username}:${password}`).toString('base64');

  const qpayRes = await fetch('https://merchant.qpay.mn/v2/invoice/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${auth}`,
    },
    body: JSON.stringify({
      invoice_code: invoiceCode,
      sender_invoice_no: String(invoiceNo),
      invoice_receiver_code: 'terminal',
      invoice_description: description,
      amount,
      callback_url: 'https://teever-two.vercel.app/api/qpay-callback',
    }),
  });

  const data = await qpayRes.json();
  return new Response(JSON.stringify(data), {
    status: qpayRes.ok ? 200 : qpayRes.status,
    headers: { 'Content-Type': 'application/json' },
  });
}
