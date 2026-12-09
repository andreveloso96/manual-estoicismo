# Manual Estoicismo Para Uma Vida Moderna — Página de Vendas

Página de vendas editorial, ultraleve e *mobile-first* do e-book **Manual Estoicismo Para Uma Vida Moderna** (Mr. Estoico), pronta para hospedagem **100% gratuita no GitHub + Vercel**.

## Como editar configurações rápidas
Abra o arquivo `config.js` para alterar em segundos (sem precisar compilar nada):
- `checkoutUrl`: link de pagamento na Hotmart (`https://pay.hotmart.com/T105556149G`)
- `priceCash` e `priceInstallments`: valores exibidos na página
- `supportEmail`: seu e-mail profissional quando criar (aparece automaticamente no rodapé e na Política de Privacidade)
- `clarityProjectId`: ID gratuito do [Microsoft Clarity](https://clarity.microsoft.com/) para ver mapas de calor e gravações de tela
- `metaPixelId`: ID do Meta Pixel (caso passe a usar anúncios pagos)

## Rastreamento gratuito por rede social (sem precisar de Pixel)
A página repassa automaticamente o parâmetro `?src=` para o link da Hotmart. Use assim nas suas automações:
- **Instagram Direct:** `https://SEU-DOMINIO.vercel.app/?src=instagram`
- **Facebook Messenger:** `https://SEU-DOMINIO.vercel.app/?src=facebook`
- **YouTube (descrição/comentário fixado):** `https://SEU-DOMINIO.vercel.app/?src=youtube`

Nos relatórios da própria Hotmart, você verá exatamente qual rede está gerando cada venda.

## Como publicar gratuitamente (GitHub + Vercel)
1. Crie um repositório no GitHub (ex: `manual-estoicismo`).
2. Suba os arquivos desta pasta para o repositório.
3. Acesse [vercel.com](https://vercel.com/), clique em **Add New → Project** e importe o repositório `manual-estoicismo`.
4. Clique em **Deploy** (não precisa configurar comando de build). Em menos de 15 segundos sua página estará no ar com HTTPS grátis.
