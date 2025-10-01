// Declarações de tipos para Deno em ambiente TypeScript
declare namespace Deno {
  interface Env {
    get(key: string): string | undefined;
  }
  
  const env: Env;
}

// Declarações para módulos externos
declare module 'https://deno.land/std@0.168.0/http/server.ts' {
  export function serve(handler: (request: Request) => Response | Promise<Response>): void;
}

declare module 'https://esm.sh/mercadopago@2.0.8' {
  export class MercadoPagoConfig {
    constructor(options: { accessToken: string });
  }
  
  export class Preference {
    constructor(client: MercadoPagoConfig);
    create(options: { body: any }): Promise<{ body: { sandbox_init_point: string } }>;
  }
}
