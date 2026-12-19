# Jornada da Gestante | Revisão de produto e implantação

Base: prévia `preview/cmbd-jornada`, commit `3f526a33`. A aplicação continua multi-clínica. A versão de apresentação não deve ser promovida automaticamente. O portal institucional, o banco da clínica e os domínios não fazem parte desta alteração.

## Apresentação de cinco minutos

1. Abra / e alterne entre azul, rosa e neutro. O tema personalizado da clínica prevalece em sua área.
2. Em /guia, escolha uma das 40 semanas. São 40 propostas de escrita e seis leituras gerais. Não são 40 artigos clínicos aprovados.
3. Em /demonstracao, selecione uma semana, veja a referência do trimestre, escreva um relato de teste e veja um exemplo de conversa. Nenhuma foto de teste é enviada. Recarregar apaga as alterações.
4. Baixe o modelo de álbum em /demonstracao/livro e um compromisso em .ics. A agenda não agenda o exame na clínica. O arquivo é independente: alterar um compromisso no site não atualiza o arquivo importado.
5. Em /clinicas, explique o convite por link, QR Code ou código e a separação entre atendimento e memórias. Configure COMMERCIAL_WHATSAPP (55 + DDD + número) ou COMMERCIAL_EMAIL para exibir o contato de vendas autorizado. O contrato, o preço por clínica e a cobrança empresarial são externos ao aplicativo.

## Achados e controles

| Achado | Alteração e limite |
| --- | --- |
| Cadastro direto associado ao plano pago | A interface só inicia o plano gratuito, sem checkout, vencimento ou cobrança simulada. O banco e o ambiente precisam liberar o cadastro. Contratos antigos não são convertidos, e o canal de parceiro continua disponível. |
| Prévia apontava para variáveis compartilhadas | O acesso exige destino de teste e origem da prévia autorizados, inclusive no retorno de login. A prévia pública funciona sem conexão. |
| Semanas sem artigo e link da semana zero | Rotas limitadas a 1–40. A edição aprovada prevalece; sem artigo, uma reflexão e leitura educativa. Há ilustrações esquemáticas dos três trimestres. A revisão profissional continua pendente. |
| Falta de lembretes pessoais | Agenda privada, exportação de calendário, opção de um canal de celular com verificação e preferências separadas. Não indicar exames por conta própria. |
| Comunidade mantinha acesso após a gestação | A nova política exige gestação ativa registrada, acesso vigente, módulo ligado e ausência de bloqueio. É autodeclaração, não comprovação clínica. A moderação administrativa permanece. |
| Fotos grandes e álbum | Redução local só de fotos pessoais acima de 2 MB (até 16 MB). Não reduzir laudos originais. PDF de até 4 MB, até 100 registros por seleção, anexos de até 30 páginas cada. As exportações baixadas ficam no dispositivo. |
| Ordenação inválida na área de acompanhante | Ordenar conteúdo já publicado e aprovado pela coluna published_at existente. |

## Próximas ações, na ordem

1. Reautorizar o acesso ao **Supabase da Jornada**, verificar identidade, backup e histórico de migrações. Uma prévia usa um Supabase de testes isolado já autorizado, nunca as credenciais do portal ou da produção. Seguir também [Prévia CMBD](PREVIA-CMBD-14-12.md). Não executar reset nem seed no banco remoto. Se o histórico estiver em 20261006000434, a única migração adicional é `20261219203603_sponsored_journey_and_reminders.sql`. Revisar o diff e aplicar primeiro em teste. Validar RLS, Auth e Storage com duas contas de gestantes e um gestor em uma clínica de teste.
2. As páginas de termos e privacidade são minutas, não documentos finais. Antes de permitir dados reais, revisar as finalidades e os aceites, atualizar simultaneamente as versões nas páginas, ações, RPC e gatilhos, revisar as ilustrações e designar moderação. Manter os dois bloqueios (REGISTRATION_ENABLED e private.registration_settings) até aprovação. A nova migração não os liga.
3. Configurar Google e Apple no Supabase, seus callbacks e URLs autorizadas. Habilitar GOOGLE_LOGIN_ENABLED e APPLE_LOGIN_ENABLED somente após teste completo. O login não cria vínculo clínico; em /acesso, a gestante sem jornada informa DPP ou DUM, nome, aceites e código opcional. Para contas sociais, usar recuperação e criação de senha antes de excluir a conta se ainda não houver senha. Validar também cancelamento de OAuth, recuperação e retorno ao tenant.
4. No painel da Jatobá, controlar book, community e whatsapp globalmente e por clínica. Ensaiar o convite com limite e o fim da gestação. As flags não são ligadas pela migração. Revalidar recusa de acesso cruzado, leitura privada e cancelamento da inscrição.
5. Depois da validação e autorização do lançamento, revisar a implantação de produção e o contato comercial. Não promover a prévia com configurações de teste.

## Mensagens opcionais

- MOBILE_NOTIFICATIONS_ENABLED fica falso. O bloqueio adicional de prévia e captura mensal local prevalece. Usar apenas variáveis privadas de servidor de .env.example, CRON_SECRET e conta Twilio autorizada. O e-mail de autenticação continua independente.
- Verificação via Twilio Verify (SMS), número de celular brasileiro com DDD. Uma solicitação em dez minutos por telefone e conta, até cinco tentativas por desafio. Configurar também limites antifraude e de gastos no provedor antes da liberação. Só a titular pode desativar os avisos na aplicação.
- SMS: TWILIO_SMS_FROM em E.164. WhatsApp: TWILIO_WHATSAPP_FROM em E.164, sem prefixo de canal. Dois modelos de utilidade aprovados: TWILIO_WEEK_CONTENT_SID usa uma variável, número da semana; TWILIO_APPOINTMENT_CONTENT_SID não usa variáveis e menciona apenas compromisso amanhã. Incluir instrução para cancelamento nos modelos. Validar os opt-outs do provedor e sua sincronização antes de atender pacientes.
- O cron existente roda diariamente às 12 UTC. Agenda na manhã anterior, consolidada por dia; semana na mudança de semana estimada, de 1 a 40, em horário de Brasília. Autorização e situação são conferidas antes de enviar. Não enviar títulos de exames. Fim da gestação remove a preferência. O status accepted indica aceite do provedor, não confirmação de entrega. Não repetir automaticamente tentativas ambíguas. Monitorar falhas e lotes incompletos, dimensionar a fila antes de escalar.
- Retorno: desligar MOBILE_NOTIFICATIONS_ENABLED e flags, fechar o cadastro, reverter apenas o código ao deployment validado anterior. Preservar o histórico e as tabelas até revisão dos dados.

## Verificação local

`npm ci`, `npm test`, `npm run typecheck`, `npm run build`. Os testes de banco usam PostgreSQL local (PGlite) com migrações, autenticação simulada e dados fictícios. A demonstração é testável sem credenciais. Nenhum teste local comprova a entrega de SMS ou o funcionamento de provedores reais.
