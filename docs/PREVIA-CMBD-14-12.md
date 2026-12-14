# Prévia Branca Dias • 14 de dezembro de 2026

Base main 72c86dd. A branch inclui os ajustes anteriores de retorno à clínica e recuperação que estavam apenas no diretório de trabalho. Sem migração, seed remoto ou alteração nas flags de cadastro. O provedor de dados do portal é separado e não deve ser usado aqui.

## Mapa e conteúdo

A cena é compartilhada com a prévia do portal. O catálogo de artigos publicados não ganha novas semanas. Os SVGs 1 e 3 são referências esquemáticas do trimestre, o 2 adapta o desenho da semana 20. Os limites editoriais seguem a [Caderneta do MS, junho de 2026, parte II](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf/view). O desenho, os textos e a interpretação dos marcos aguardam aprovação da equipe clínica. O mapa interativo não altera a data armazenada.

## Liberação em ambiente isolado

- O administrador da Jornada deve confirmar o projeto Supabase de teste e a associação real do slug. As variáveis da Vercel existentes são compartilhadas entre ambientes. A prévia falha fechada até ter configuração exclusiva do ambiente, BD_TEST_SUPABASE_ORIGIN igual à URL Supabase **de teste**, APP_URL igual à origem HTTPS exata da implantação ou ao endereço estável da branch preview/cmbd-jornada no projeto da Jornada e chaves próprias. Nunca copiar chaves de produção.
- Aplicar as instruções do documento de integração de novembro somente no ambiente correto. Permitir a rota /auth/callback da origem autorizada com next interno da clínica codificado e a rota de recuperação descrita naquele documento. Na configuração do provedor Google, usar o callback exato do projeto Supabase de teste. Habilitar GOOGLE_LOGIN_ENABLED apenas depois da configuração. O retorno intercambia o código via SSR e exige o vínculo ativo já consultado por requireClinic. O início e o retorno precisam usar a mesma origem autorizada. Google não define função e não converte perfis sem vínculo.
- BRANCA_DIAS_CLINIC_SLUG e BRANCA_DIAS_PORTAL_ORIGIN habilitam o encaminhamento para o botão de recepção. O destino termina em /#recepcao-5d, sem informação privada. Não há confirmação de agendamento.
- A inscrição real continua dependente das autorizações da clínica, das políticas de dados, de RLS e Storage e de homologação do provedor. Não usar credenciais pessoais nesta branch.

## Mensagem opcional

Somente para teste local dedicado com Supabase local. Definir BD_MONTHLY_CAPTURE=local, APP_URL de loopback e slug explicitamente configurado. O consumidor existente /api/cron/weekly reconhece esse modo antes do transporte legado. Nesse modo nenhuma comunicação sai e não se executa a fila semanal normal. Em Vercel Preview o cron fica bloqueado. Sem ativação local o cron legado continua separado. Não habilitar o modo em uma instalação multi-clínica compartilhada.

A janela escolhida é das 9h às 9h59 no Recife. A primeira execução elegível do mês cria uma entrada por inscrição e período. O provedor de captura local implementa EmailProvider e guarda apenas o assunto, texto neutro e recibo opaco. O aceite fica separado do consentimento de cadastro. Revogação cancela pendências. Cada tentativa exige preferências vigentes, inscrição ativa e ausência de nascimento. O worker local não usa endereço de destinatário real.

Para o futuro, adaptar EmailProvider em src/lib/email-provider.ts com variáveis privadas do servidor para Brevo e uma fila durável isolada por clínica, somente após autorização e testes. Não conectar a captura a um serviço externo. Não há lista importada.

## Reversão

Parar o processo de teste, retirar a configuração de captura e descartar a base de captura local .monthly-demo.sqlite com os dados fictícios se desejado. Regressar à branch anterior. Não há alteração a reverter no Supabase. A implantação não deve ser promovida.
