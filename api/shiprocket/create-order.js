export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    return res.status(500).json({ ok: false, error: 'Shiprocket credentials not configured' });
  }

  try {
    const loginRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok || !loginData.token) {
      return res.status(400).json({ ok: false, error: loginData.message || 'Shiprocket login failed' });
    }

    const {
      orderId,
      customerName = 'Organic Bandi Customer',
      phone = '9876543210',
      email: custEmail = 'customer@organicbandi.in',
      address = 'Tellapur, Hyderabad',
      city = 'Hyderabad',
      pincode = '502032',
      state = 'Telangana',
      items = [],
      subTotal = 100,
      paymentMethod = 'Prepaid',
    } = req.body || {};

    const cleanPhone = String(phone).replace(/\D/g, '').slice(-10) || '9876543210';
    const payload = {
      order_id: orderId || `OB-${Date.now()}`,
      order_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      pickup_location: 'Primary',
      billing_customer_name: customerName,
      billing_last_name: '',
      billing_address: address,
      billing_city: city,
      billing_pincode: pincode,
      billing_state: state,
      billing_country: 'India',
      billing_email: custEmail,
      billing_phone: cleanPhone,
      shipping_is_billing: true,
      order_items: (items.length ? items : [{ name: 'Organic Produce', sku: 'OB-01', units: 1, selling_price: subTotal }]).map(
        (it, i) => ({
          name: it.name || 'Organic Item',
          sku: it.id || `OB-${i + 1}`,
          units: Number(it.qty || it.units || 1),
          selling_price: Number(it.price || it.selling_price || 100),
        })
      ),
      payment_method: paymentMethod,
      sub_total: Number(subTotal),
      length: 20,
      breadth: 15,
      height: 10,
      weight: 0.5,
    };

    const srRes = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginData.token}`,
      },
      body: JSON.stringify(payload),
    });
    const srData = await srRes.json();
    return res.status(srRes.ok ? 200 : 400).json({ ok: srRes.ok, data: srData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
