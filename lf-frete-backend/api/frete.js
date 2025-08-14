// api/frete.js
import fetch from "node-fetch";

/**
 * Endpoint: POST /api/frete
 * Body JSON:
 * {
 *   "recipientCep": "12345678",
 *   "shipmentValue": 100,
 *   "height": 16, "length": 4, "width": 12, "weight": 0.300,
 *   "sku": "IDW_54626", "category": "Perfumaria"
 * }
 */
export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      res.setHeader("Allow", ["POST"]);
      return res.status(405).json({ error: "Method not allowed" });
    }

    const {
      recipientCep,
      shipmentValue = 100,
      height = 16,
      length = 4,
      width = 12,
      weight = 0.300,
      sku = "IDW_54626",
      category = "Perfumaria",
    } = req.body || {};

    if (!recipientCep) {
      return res.status(400).json({ error: "recipientCep é obrigatório" });
    }

    const payload = {
      SellerCEP: "14785002",
      RecipientCEP: String(recipientCep).replace(/\D/g, ""),
      ShipmentInvoiceValue: Number(shipmentValue),
      ShippingServiceCode: null,
      ShippingItemArray: [
        {
          Height: Number(height),
          Length: Number(length),
          Quantity: 1,
          Weight: Number(weight),
          Width: Number(width),
          SKU: sku,
          Category: category
        }
      ],
      RecipientCountry: "BR"
    };

    const frenetResp = await fetch("https://api.frenet.com.br/shipping/quote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "token": process.env.FRENET_TOKEN
      },
      body: JSON.stringify(payload),
    });

    const data = await frenetResp.json().catch(() => ({}));
    const services = data.ShippingSevicesArray || data.ShippingServicesArray || [];

    return res.status(200).json({ ok: true, services, raw: data });
  } catch (e) {
    return res.status(500).json({ error: "Falha ao cotar frete", detail: e.message });
  }
}
