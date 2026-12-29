let cachedToken = null;
let cachedTokenExp = 0;

async function getShiprocketToken() {
  if (cachedToken && Date.now() < cachedTokenExp) return cachedToken;
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error('Shiprocket credentials (SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD) not configured');
  }
  const loginRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok || !loginData.token) {
    throw new Error(loginData.message || 'Shiprocket authentication failed');
  }
  cachedToken = loginData.token;
  cachedTokenExp = Date.now() + 8 * 24 * 60 * 60 * 1000;
  return cachedToken;
}

async function srFetch(path, token, options = {}) {
  const res = await fetch(`https://apiv2.shiprocket.in/v1/external${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    const { action, ...payload } = req.body || {};
    if (!action) return res.status(400).json({ ok: false, error: 'action is required' });

    const token = await getShiprocketToken();

    switch (action) {
      case 'pickup-locations': {
        const out = await srFetch('/settings/company/pickup', token);
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data });
      }

      case 'serviceability': {
        const {
          pickup_postcode = '502032',
          delivery_postcode = '500001',
          weight = 0.5,
          cod = 0,
        } = payload;
        const qs = new URLSearchParams({
          pickup_postcode: String(pickup_postcode),
          delivery_postcode: String(delivery_postcode),
          weight: String(weight),
          cod: String(cod),
        });
        const out = await srFetch(`/courier/serviceability/?${qs.toString()}`, token);
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data });
      }

      case 'create-order': {
        if (payload.existingShipmentId) {
          return res.status(200).json({
            ok: true,
            duplicatePrevented: true,
            data: { shipment_id: payload.existingShipmentId },
            message: `Shipment ${payload.existingShipmentId} already exists`,
          });
        }
        const cleanPhone = String(payload.phone || '9876543210').replace(/\D/g, '').slice(-10) || '9876543210';
        const items = Array.isArray(payload.items) && payload.items.length
          ? payload.items
          : [{ name: 'Organic Produce', id: 'OB-1', qty: 1, price: payload.subTotal || 100 }];

        const orderPayload = {
          order_id: payload.orderId || `OB-${Date.now()}`,
          order_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          pickup_location: payload.pickupLocation || 'Primary',
          billing_customer_name: payload.customerName || 'Organic Bandi Customer',
          billing_last_name: '',
          billing_address: payload.address || 'Tellapur, Hyderabad',
          billing_city: payload.city || 'Hyderabad',
          billing_pincode: payload.pincode || '502032',
          billing_state: payload.state || 'Telangana',
          billing_country: 'India',
          billing_email: payload.email || 'customer@organicbandi.in',
          billing_phone: cleanPhone,
          shipping_is_billing: true,
          order_items: items.map((it, i) => ({
            name: it.name || 'Organic Item',
            sku: it.sku || it.id || `OB-${i + 1}`,
            units: Number(it.qty || it.units || 1),
            selling_price: Number(it.price || it.selling_price || 100),
          })),
          payment_method: payload.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
          sub_total: Number(payload.subTotal || 100),
          length: Number(payload.length || 20),
          breadth: Number(payload.breadth || 15),
          height: Number(payload.height || 10),
          weight: Number(payload.weight || 0.5),
        };
        const out = await srFetch('/orders/create/adhoc', token, {
          method: 'POST',
          body: JSON.stringify(orderPayload),
        });
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      case 'assign-awb': {
        const { shipmentId, courierId } = payload;
        if (!shipmentId) return res.status(400).json({ ok: false, error: 'shipmentId is required' });
        const body = { shipment_id: shipmentId };
        if (courierId) body.courier_id = courierId;
        const out = await srFetch('/courier/assign/awb', token, {
          method: 'POST',
          body: JSON.stringify(body),
        });
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      case 'schedule-pickup': {
        const { shipmentId } = payload;
        if (!shipmentId) return res.status(400).json({ ok: false, error: 'shipmentId is required' });
        const out = await srFetch('/courier/generate/pickup', token, {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        });
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      case 'generate-label': {
        const { shipmentId } = payload;
        if (!shipmentId) return res.status(400).json({ ok: false, error: 'shipmentId is required' });
        const out = await srFetch('/courier/generate/label', token, {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        });
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      case 'generate-manifest': {
        const { shipmentId } = payload;
        if (!shipmentId) return res.status(400).json({ ok: false, error: 'shipmentId is required' });
        const out = await srFetch('/manifests/generate', token, {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        });
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      case 'track': {
        const { shipmentId, awbCode } = payload;
        if (!shipmentId && !awbCode) {
          return res.status(400).json({ ok: false, error: 'shipmentId or awbCode is required' });
        }
        const path = awbCode
          ? `/courier/track/awb/${encodeURIComponent(awbCode)}`
          : `/courier/track/shipment/${encodeURIComponent(shipmentId)}`;
        const out = await srFetch(path, token);
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      case 'cancel': {
        const { srOrderId } = payload;
        if (!srOrderId) return res.status(400).json({ ok: false, error: 'srOrderId is required' });
        const out = await srFetch('/orders/cancel', token, {
          method: 'POST',
          body: JSON.stringify({ ids: [srOrderId] }),
        });
        return res.status(out.ok ? 200 : 400).json({ ok: out.ok, data: out.data, error: out.data?.message });
      }

      default:
        return res.status(400).json({ ok: false, error: `Unknown Shiprocket action: ${action}` });
    }
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
