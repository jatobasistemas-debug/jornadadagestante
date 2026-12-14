# Continuidade — integração Branca Dias

Base: main 72c86dd1430a748d55f7dbe07a27f58d24a0eb51. Código preparado localmente, sem migrações ou publicação de produção.

Login aceita apenas destinos internos validados e mantém a clínica. Cadastro inclui destino da clínica na confirmação. Recuperação usa o endpoint SSR verifyOtp existente; o template passa a aproveitar RedirectTo gerado pela aplicação, incluindo next. Aplicar **código, template e allowlist de Redirect URLs juntos** no ambiente de teste. Em Authentication → URL Configuration, permitir a origem da prévia com `/auth/recovery?next=...`; manter os callbacks de cadastro. E-mails antigos continuam seguindo o fluxo antigo. APP_URL deve ser a origem de teste, não produção, no ambiente preview.

Para Google, configurar o provider no Supabase e GOOGLE_LOGIN_ENABLED=true. Contas e autorizações continuam sendo verificadas no servidor/RLS; o login não cria vínculo de equipe ou de clínica por parâmetros da URL. Validar com conta fictícia já vinculada à clínica antes de liberar.

O bloco Seu cuidado mostra 5D somente quando BRANCA_DIAS_CLINIC_SLUG corresponde ao slug corrente e BRANCA_DIAS_PORTAL_ORIGIN é válido. HTTPS é obrigatório em produção. Envia só exame e origem na navegação; nenhuma memória ou dado gestacional é transferido. O sistema de recepção exige sua própria sessão, não há SSO entre SQLite e Supabase.

Verificação: 142 testes aprovados, TypeScript e build Next.js com webpack aprovados. Testes de RLS usam PGlite e recuperação usa transporte Auth fictício. Não houve teste autenticado no Supabase hospedado. Revalidação externa depende de conectar o projeto correto e confirmar tenant/conta de testes. O conector atual só mostra o sistema QUERO, mantido intacto.

Vercel: projeto jornadadagestante, equipe jatobasistemas-8026. Health retorna configured-not-probed. A tentativa /branca-dias falha em get_public_clinic antes de login: "Não foi possível carregar a clínica", digest 197448371. Slug e referência Supabase não foram confirmados. Variáveis sensíveis existem, mas não são legíveis pelo conector. Não inferir que sejam ausentes ou válidas.

O portal Branca Dias possui uma **demonstração local separada**, autorizada pelo usuário, com tabelas demo_journeys/demo_memories/demo_mail. Não substituir o produto multi-clínica por ela, não sincronizar memórias e não aplicar esses schemas ao Supabase. Serve somente para apresentação com dados fictícios e fila local 5D idempotente.
