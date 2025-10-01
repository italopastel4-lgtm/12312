/// <reference path="./deno.d.ts" />

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import mercadopago from 'https://esm.sh/mercadopago@1.5.15'; // SDK do Mercado Pago
import { corsHeaders } from '../_shared/cors.ts';

// Constantes
const ORIGIN_CEP = "87020025";
const COST_TOLERANCE = 0.01;

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. Obter tokens e URLs de ambiente
    const mpAccessToken = Deno.env.get('VITE_MERCADOPAGO_ACCESS_TOKEN');
    const meApiToken = Deno.env.get('MELHOR_ENVIO_API_TOKEN');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const siteUrl = Deno.env.get('SITE_URL') || 'http://localhost:5173';

    if (!mpAccessToken || !meApiToken || !supabaseUrl || !supabaseAnonKey) {
      throw new Error('API tokens or Supabase config are not configured correctly in secrets.');
    }

    // 2. Configurar SDKs
    mercadopago.configure({ access_token: mpAccessToken });
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // 3. Extrair e validar dados da requisição
    const { orderId, cart, payer, shipping } = await req.json();
    if (!orderId || !cart || !payer || !shipping || !shipping.receiver_address) {
      throw new Error('Invalid request body. Expected orderId, cart, full payer, and shipping info with receiver_address.');
    }

    // 4. Buscar detalhes dos produtos no banco de dados
    const productIds = cart.map(item => item.product_id);
    const { data: products, error: dbError } = await supabase
      .from('products')
      .select('id, name, price, image_url, weight, length, height, width')
      .in('id', productIds);

    if (dbError) throw new Error(`Database error: ${dbError.message}`);
    if (products.length !== productIds.length) throw new Error('One or more products not found.');

    // 5. Recalcular o frete no backend para validação usando Melhor Envio
    const productsPayload = cart.map(cartItem => {
      const product = products.find(p => p.id === cartItem.product_id);
      if (!product) throw new Error(`Product with id ${cartItem.product_id} not found during payload creation.`);
      return {
        id: String(product.id),
        weight: product.weight || 0.3,
        width: product.width || 10,
        height: product.height || 10,
        length: product.length || 15,
        insurance_value: Number(product.price),
        quantity: cartItem.quantity,
      };
    });

    const cleanedCep = shipping.cep.replace(/\D/g, "");
    const validationPayload = {
      from: { postal_code: ORIGIN_CEP },
      to: { postal_code: cleanedCep },
      products: productsPayload,
    };

    const meResponse = await fetch("https://www.melhorenvio.com.br/api/v2/me/shipment/calculate", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${meApiToken}`,
        "User-Agent": "E-commerce de Perfumes Validation (italosantos123x@gmail.com)",
      },
      body: JSON.stringify(validationPayload),
    });

    if (!meResponse.ok) {
      const errorBody = await meResponse.json();
      throw new Error(`Melhor Envio validation API error: ${JSON.stringify(errorBody)}`);
    }

    const shippingOptions = await meResponse.json();
    const selectedOption = shippingOptions.find(option => 
        !option.error && `${option.company.name} - ${option.name}` === shipping.service
    );

    if (!selectedOption) {
      throw new Error(`Selected shipping service '${shipping.service}' not available for the given CEP.`);
    }

    const serverShippingCost = parseFloat(selectedOption.custom_price || selectedOption.price);
    if (Math.abs(serverShippingCost - shipping.cost) > COST_TOLERANCE) {
      throw new Error(`Shipping cost mismatch. Client: ${shipping.cost}, Server: ${serverShippingCost}`);
    }

    // 6. Montar objeto da preferência de pagamento
    const items = products.map(product => ({
        id: product.id,
        title: product.name,
        description: product.description || '',
        picture_url: product.image_url,
        category_id: 'perfumes', // Categoria genérica
        quantity: cart.find(item => item.product_id === product.id)?.quantity || 0,
        unit_price: Number(product.price),
    })).filter(item => item.quantity > 0 && item.unit_price > 0);

    if (items.length === 0) {
      throw new Error("Cart contains no valid items to process.");
    }

    const preference = {
      items: items,
      payer: payer,
      shipments: {
        cost: serverShippingCost,
        mode: 'custom',
        receiver_address: {
          zip_code: shipping.receiver_address.zip,
          street_name: shipping.receiver_address.address,
          street_number: shipping.receiver_address.number,
          floor: '',
          apartment: shipping.receiver_address.complement,
          city_name: shipping.receiver_address.city,
          state_name: shipping.receiver_address.state,
          country_name: shipping.receiver_address.country,
        }
      },
      back_urls: {
        success: `${siteUrl}/order-confirmation?order_id=${orderId}`,
        failure: `${siteUrl}/cart?status=failure`,
        pending: `${siteUrl}/orders`,
      },
      notification_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/payment-webhook`,
      external_reference: String(orderId),
    };

    // 7. Criar a preferência usando o SDK do Mercado Pago
    const result = await mercadopago.preferences.create(preference);

    // 8. Retornar ID da preferência para o frontend
    return new Response(JSON.stringify({ id: result.body.id, init_point: result.body.init_point }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error creating preference:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
