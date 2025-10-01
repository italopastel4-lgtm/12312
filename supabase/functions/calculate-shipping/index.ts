import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/cors.ts";

const ORIGIN_CEP = "87020025";

serve(async (req) => {
  console.log("--- calculate-shipping function started ---");

  if (req.method === "OPTIONS") {
    console.log("Responding to OPTIONS request");
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    console.log("Step 1: Getting API token and request data");
    const apiToken = Deno.env.get("MELHOR_ENVIO_API_TOKEN");
    if (!apiToken) {
      throw new Error("Melhor Envio API token is not configured.");
    }

    const { cep, items } = await req.json();
    if (!cep || typeof cep !== 'string' || !items || items.length === 0) {
      throw new Error("CEP (string) and items are required.");
    }
    console.log(`Step 1 successful. CEP: ${cep}`);

    const cleanedCep = cep.replace(/\D/g, "");
    if (cleanedCep.length !== 8) {
      throw new Error("CEP inválido. O CEP deve conter 8 dígitos.");
    }

    console.log("Step 2: Building payload for Melhor Envio");
    const productsPayload = items.map(item => ({
      id: item.id,
      weight: item.weight || 0.3,
      width: item.width || 10,
      height: item.height || 10,
      length: item.length || 15,
      insurance_value: item.price,
      quantity: item.quantity,
    }));

    const payload = {
      from: { postal_code: ORIGIN_CEP },
      to: { postal_code: cleanedCep },
      products: productsPayload,
      options: {
        receipt: false,
        own_hand: false,
      },
    };
    console.log("Step 2 successful. Payload built.");

    console.log("Step 3: Calling Melhor Envio API");
    const response = await fetch("https://www.melhorenvio.com.br/api/v2/me/shipment/calculate", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiToken}`,
        "User-Agent": "E-commerce de Perfumes (italosantos123x@gmail.com)",
      },
      body: JSON.stringify(payload),
    });
    console.log(`Step 3 successful. Melhor Envio responded with status: ${response.status}`);

    if (!response.ok) {
      const errorBody = await response.json();
      console.error("Melhor Envio Error Body:", errorBody);
      let readableError = errorBody.message || response.statusText;
      if (errorBody.errors) {
        readableError = Object.entries(errorBody.errors).map(([field, messages]) => `${field}: ${messages.join(', ')}`).join('; ');
      }
      throw new Error(`Erro da API Melhor Envio: ${readableError}`);
    }

    const data = await response.json();

    console.log("Step 4: Formatting shipping options");
    const shippingOptions = data
      .filter(option => !option.error)
      .map(option => ({
        service: `${option.company.name} - ${option.name}`,
        cost: parseFloat(option.custom_price || option.price),
        deadline: parseInt(option.custom_delivery_time || option.delivery_time, 10),
      }));

    if (shippingOptions.length === 0) {
      throw new Error("No shipping options available for the provided address.");
    }
    console.log("Step 4 successful. Options formatted.");

    console.log("--- calculate-shipping function finished successfully ---");
    return new Response(JSON.stringify(shippingOptions), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("--- ERROR in calculate-shipping function ---", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});