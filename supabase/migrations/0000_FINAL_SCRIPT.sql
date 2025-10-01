-- ====================================================================================
-- SCRIPT FINAL E DEFINITIVO
-- Este script combina TODAS as funcionalidades e correções em um único arquivo.
-- ATENÇÃO: ESTE SCRIPT APAGARÁ TODOS OS DADOS (PRODUTOS, USUÁRIOS, PEDIDOS, ETC).
-- ====================================================================================

-- ====================================================================================
-- PASSO 1: LIMPEZA COMPLETA (DROP CASCADE)
-- Remove todas as políticas, tabelas e funções para garantir um ambiente limpo.
-- ====================================================================================

-- O bloco DROP POLICY foi removido para evitar erros em bancos de dados limpos.

-- Remove as tabelas na ordem de dependência, usando CASCADE para remover objetos dependentes.
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.logs CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.store_settings CASCADE;

-- Remove as funções, o que também removerá o trigger dependente.
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin(uuid) CASCADE;


-- ====================================================================================
-- PASSO 2: RECRIAÇÃO COMPLETA DA ESTRUTURA CORRETA
-- Recria tudo do zero com os nomes em INGLÊS e as configurações de segurança corretas.
-- ====================================================================================

-- Tabela de Usuários (public.users)
CREATE TABLE public.users (
    id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text UNIQUE,
    name text,
    role text DEFAULT 'customer'::text NOT NULL CHECK (role IN ('customer', 'admin')),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.users IS 'Stores public user data. Links to auth.users.';

-- Tabela de Configurações da Loja (public.store_settings)
CREATE TABLE public.store_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text DEFAULT 'Essence Boutique'::text NOT NULL,
    description text,
    logo text,
    banner text,
    contact jsonb,
    social_media jsonb,
    about_us_content text,
    faq_content jsonb,
    shipping_policy text,
    return_policy text,
    privacy_policy text
);
COMMENT ON TABLE public.store_settings IS 'Stores general settings for the e-commerce site.';
-- Adiciona um registro padrão se a tabela estiver vazia
INSERT INTO public.store_settings (id, name, description)
SELECT 'a1b2c3d4-e5f6-7890-1234-567890abcdef', 'Essence Boutique', 'Perfumes de luxo com as melhores fragrâncias'
WHERE NOT EXISTS (SELECT 1 FROM public.store_settings);

-- Tabela de Categorias (public.categories)
CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    description text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.categories IS 'Stores product categories.';

-- Tabela de Produtos (public.products)
CREATE TABLE public.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    original_price numeric(10,2),
    brand text,
    category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
    image_url text,
    stock integer DEFAULT 0 NOT NULL,
    rating numeric(2,1) DEFAULT 5.0,
    reviews integer DEFAULT 0,
    active boolean DEFAULT true NOT NULL,
    weight numeric(10,3) DEFAULT 0.3 NOT NULL, -- Peso em kg (ex: 0.3 para 300g)
    length integer DEFAULT 15 NOT NULL, -- Comprimento em cm
    height integer DEFAULT 10 NOT NULL, -- Altura em cm
    width integer DEFAULT 10 NOT NULL, -- Largura em cm
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.products IS 'Stores all product information.';

-- Tabela de Pedidos (public.orders)
CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total numeric(10,2) NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    payment_status text DEFAULT 'pending'::text NOT NULL,
    shipping_address jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.orders IS 'Stores customer order information.';

-- Tabela de Itens do Pedido (public.order_items)
CREATE TABLE public.order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity integer NOT NULL,
    price numeric(10,2) NOT NULL
);
COMMENT ON TABLE public.order_items IS 'Stores individual items within an order.';

-- Tabela de Logs (public.logs)
CREATE TABLE public.logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    user_email text,
    action text NOT NULL,
    details jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.logs IS 'Records administrative actions for auditing purposes.';

-- ====================================================================================
-- PASSO 3: FUNÇÕES DE SEGURANÇA E GATILHOS (TRIGGERS)
-- ====================================================================================

-- Função para checar se o usuário é admin (essencial para RLS)
CREATE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM users
    WHERE id = user_id AND role = 'admin'
  );
END;
$$;
COMMENT ON FUNCTION public.is_admin(uuid) IS 'Checks if a user has the admin role. Secured with a fixed search_path.';

-- Função para criar um perfil de usuário automaticamente
CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'name', 'customer');
  return new;
END;
$$;
COMMENT ON FUNCTION public.handle_new_user() IS 'Trigger function to create a user profile upon new user signup. Secured with a fixed search_path.';

-- Gatilho (Trigger) que chama a função acima quando um novo usuário se cadastra
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ====================================================================================
-- PASSO 4: HABILITAÇÃO DE RLS E CRIAÇÃO DAS POLÍTICAS DE SEGURANÇA
-- ====================================================================================

-- Habilita RLS em todas as tabelas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs ENABLE ROW LEVEL SECURITY;

-- Políticas para 'users'
CREATE POLICY "Allow users to view their own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Allow users to update their own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage all user profiles" ON public.users FOR ALL USING (public.is_admin(auth.uid()));

-- Políticas para 'store_settings'
CREATE POLICY "Allow public read access to store settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Admins can update store settings" ON public.store_settings FOR UPDATE USING (public.is_admin(auth.uid()));

-- Políticas para 'categories' e 'products' (leitura pública)
CREATE POLICY "Allow public read access to categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Allow public read access to products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins can manage products" ON public.products FOR ALL USING (public.is_admin(auth.uid()));

-- Políticas para 'orders' e 'order_items' (acesso restrito)
CREATE POLICY "Allow users to view their own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Allow users to create their own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow users to view items of their own orders" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Allow users to insert items for their own new orders" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Admins can manage all orders" ON public.orders FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins can manage all order items" ON public.order_items FOR ALL USING (public.is_admin(auth.uid()));

-- Políticas para 'logs' (somente admin)
CREATE POLICY "Admins can manage logs" ON public.logs FOR ALL USING (public.is_admin(auth.uid()));

-- ====================================================================================
-- PASSO 5: ÍNDICES DE PERFORMANCE
-- ====================================================================================
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_logs_user_id ON public.logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_action ON public.logs(action);

-- ====================================================================================
-- FIM DO SCRIPT
-- ====================================================================================
