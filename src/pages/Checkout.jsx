import React, { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Checkout() {
  const { items, getTotal, removeItem } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [shippingLoading, setShippingLoading] = useState(false);
  
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    number: '',
    complement: '',
    city: '',
    state: '',
    zip: '',
    country: 'Brasil',
  });

  const [shippingOptions, setShippingOptions] = useState([]);
  const [selectedShipping, setSelectedShipping] = useState(null);

  useEffect(() => {
    if (user && user.user_metadata && user.user_metadata.name) {
      setForm(prevForm => ({ ...prevForm, fullName: user.user_metadata.name }));
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCepBlur = async () => {
    const cep = form.zip.replace(/\D/g, '');
    if (cep.length !== 8) {
      setShippingOptions([]);
      setSelectedShipping(null);
      return;
    }

    setShippingLoading(true);
    setShippingOptions([]);
    setSelectedShipping(null);

    try {
      const { data, error } = await supabase.functions.invoke('calculate-shipping', {
        body: { cep, items: items },
      });

      if (error) {
        let errorMessage = error.message;
        try {
          const errorBody = await error.context.json();
          if (errorBody && errorBody.error) {
            errorMessage = errorBody.error;
          }
        } catch (e) {
          // Ignore if parsing fails, use default message
        }
        toast.error(`Erro ao calcular o frete: ${errorMessage}`);
        setShippingLoading(false);
        return;
      }
      
      if (data && Array.isArray(data) && data.length > 0) {
        setShippingOptions(data);
      } else {
        throw new Error('Não foi possível encontrar opções de frete para este CEP.');
      }
    } catch (e) {
      console.error("Shipping calculation failed:", e);
      toast.error(`Erro ao calcular o frete: ${e.message}`);
    } finally {
      setShippingLoading(false);
    }
  };

  const handleShippingChange = (option) => {
    setSelectedShipping(option);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!form.fullName || form.fullName.trim() === '') {
      toast.error('Seu nome completo é necessário. Por favor, preencha o campo "Nome Completo".');
      return;
    }

    if (!selectedShipping) {
      toast.error('Por favor, selecione uma opção de frete.');
      return;
    }
    setLoading(true);

    try {
      // 1. Verificar a disponibilidade dos produtos ANTES de criar o pedido
      const productIds = items.map(item => item.id);
      const { data: productsInDb, error: productCheckError } = await supabase
        .from('products')
        .select('id, name, active')
        .in('id', productIds);

      if (productCheckError) {
        throw new Error('Erro ao verificar os produtos. Tente novamente.');
      }

      const unavailableItems = [];
      const availableItems = [];
      
      items.forEach(cartItem => {
        const product = productsInDb.find(p => p.id === cartItem.id);
        if (!product || !product.active) {
          unavailableItems.push(cartItem);
        } else {
          availableItems.push(cartItem);
        }
      });

      if (unavailableItems.length > 0) {
        unavailableItems.forEach(item => removeItem(item.id)); // Remove do carrinho
        const itemNames = unavailableItems.map(item => item.name).join(', ');
        throw new Error(`Os seguintes itens não estão mais disponíveis e foram removidos do seu carrinho: ${itemNames}. Por favor, revise seu pedido.`);
      }

      // 2. Se todos os produtos estiverem OK, prossiga com a criação do pedido
      const totalAmount = getTotal() + selectedShipping.cost;
      const orderData = {
        user_id: user.id,
        total: totalAmount,
        status: 'pending',
        payment_status: 'pending',
        shipping_address: form,
        shipping_cost: selectedShipping.cost,
        shipping_service: selectedShipping.service,
      };

      const { data: newOrder, error: orderError } = await supabase.from('orders').insert([orderData]).select().single();
      if (orderError) throw new Error(`Erro ao criar o pedido: ${orderError.message}`);

      const orderItems = items.map(item => ({ order_id: newOrder.id, product_id: item.id, quantity: item.quantity, price: item.price }));
      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) {
        // Rollback: Se a inserção de itens falhar, delete o pedido criado.
        await supabase.from('orders').delete().eq('id', newOrder.id);
        throw new Error(`Erro ao salvar os itens do pedido: ${itemsError.message}`);
      }

      // 3. Preparar dados para a preferência de pagamento
      const [firstName, ...lastNameParts] = form.fullName.split(' ');
      const lastName = lastNameParts.join(' ');
      const cleanedPhone = form.phone.replace(/\D/g, '');
      const areaCode = cleanedPhone.substring(0, 2);
      const phoneNumber = cleanedPhone.substring(2);

      const streetNumber = parseInt(form.number, 10);
      if (isNaN(streetNumber)) {
        // Lançar um erro ou definir um padrão. Lançar um erro é mais seguro para o usuário corrigir.
        throw new Error("O campo 'Número' do endereço deve ser um valor numérico.");
      }

      const payerData = {
        email: user.email,
        name: firstName,
        surname: lastName,
        phone: {
          area_code: areaCode,
          number: phoneNumber,
        },
        address: {
          street_name: form.address,
          street_number: streetNumber, // Usa o número validado
          zip_code: form.zip,
        },
      };

      // 4. Criar preferência de pagamento
      const { data: preferenceData, error: preferenceError } = await supabase.functions.invoke('create-preference', {
        body: {
          orderId: newOrder.id,
          cart: items.map(item => ({ product_id: item.id, quantity: item.quantity })),
          payer: payerData,
          shipping: { cep: form.zip, cost: selectedShipping.cost, service: selectedShipping.service, receiver_address: form },
        },
      });
      
      if (preferenceError) {
        await supabase.from('order_items').delete().eq('id', newOrder.id);
        await supabase.from('orders').delete().eq('id', newOrder.id);
        const errorBody = await preferenceError.context.json();
        throw new Error(errorBody.error || 'Erro ao criar preferência de pagamento.');
      }

      if (preferenceData && preferenceData.init_point) {
        window.location.href = preferenceData.init_point;
      } else {
        throw new Error('Não foi possível iniciar o processo de pagamento.');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const subtotal = getTotal();
  const total = selectedShipping ? subtotal + selectedShipping.cost : subtotal;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-luxury text-4xl font-bold mb-8">Finalizar Compra</h1>
      <form onSubmit={handlePlaceOrder} className="grid md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Endereço de Entrega</h2>
          {/* Form fields... */}
          <div className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
              <input type="text" name="address" id="address" onChange={handleChange} required className="input-field" />
            </div>
            <div>
              <label htmlFor="number" className="block text-sm font-medium text-gray-700 mb-1">Número</label>
              <input type="text" name="number" id="number" onChange={handleChange} required className="input-field" />
            </div>
          </div>
          <div>
            <label htmlFor="complement" className="block text-sm font-medium text-gray-700 mb-1">Complemento <span className="text-xs text-gray-500">(Apto, Bloco)</span></label>
            <input type="text" name="complement" id="complement" onChange={handleChange} className="input-field" />
          </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                <input type="text" name="city" id="city" onChange={handleChange} required className="input-field" />
              </div>
              <div>
                <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <input type="text" name="state" id="state" onChange={handleChange} required className="input-field" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                <input type="text" name="zip" id="zip" onChange={handleChange} onBlur={handleCepBlur} required className="input-field" placeholder="Apenas números"/>
              </div>
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">País</label>
                <input type="text" name="country" id="country" value={form.country} onChange={handleChange} required className="input-field bg-gray-100" readOnly />
              </div>
            </div>
          </div>

          {/* Shipping Options */}
          {shippingLoading && <div className="flex items-center gap-2"><LoadingSpinner size="sm" /> <span>Calculando frete...</span></div>}
          {!shippingLoading && shippingOptions.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Opções de Frete</h3>
              {shippingOptions.map((option) => (
                <label key={option.service} className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:border-luxury-500">
                  <div className="flex items-center">
                    <input type="radio" name="shippingOption" onChange={() => handleShippingChange(option)} checked={selectedShipping?.service === option.service} className="h-4 w-4 text-luxury-600 border-gray-300 focus:ring-luxury-500"/>
                    <div className="ml-3 text-sm">
                      <p className="font-medium text-gray-900">{option.service}</p>
                      <p className="text-gray-500">Prazo de entrega: {option.deadline} dias</p>
                    </div>
                  </div>
                  <p className="font-semibold">R$ {option.cost.toFixed(2)}</p>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-4 border-b pb-4">Resumo do Pedido</h2>
            <div className="space-y-2 mb-4">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.name} x {item.quantity}</span>
                  <span>R$ {(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Frete</span>
                <span className="font-semibold">{selectedShipping ? `R$ ${selectedShipping.cost.toFixed(2)}` : 'A selecionar'}</span>
              </div>
              <div className="flex justify-between font-bold text-lg mt-2">
                <span>Total</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>
            </div>
            <button type="submit" disabled={loading || items.length === 0 || !selectedShipping || shippingLoading} className="mt-6 w-full btn-primary text-center block disabled:opacity-50">
              {loading ? 'Processando...' : 'Ir para o Pagamento'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}