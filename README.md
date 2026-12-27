# SugereQR

Sugestões anônimas por QR code para estabelecimentos.

**Site publicado:** <https://sugereqr.vercel.app>  
**Código:** <https://github.com/edcleydev/sugereqr>

O dono se cadastra, imprime um cartaz com o QR do estabelecimento e coloca no balcão, na mesa ou na porta. O cliente escaneia, escreve o que pensa (com nota opcional de 1 a 5 estrelas) e envia sem se identificar. A mensagem cai apenas no painel do dono daquele estabelecimento.

## O que já funciona

- **Landing page** com explicação do serviço e chamada para proprietários.
- **Cadastro de proprietários** em `/cadastro`: nome, e-mail, senha (mínimo 8 caracteres) e o primeiro estabelecimento. A conta já é criada logada.
- **Login de proprietário** em `/entrar`.
- **Painel do proprietário** em `/painel`:
  - lista somente os próprios estabelecimentos, com total e quantas sugestões novas cada um tem;
  - cria novos estabelecimentos (até 15 por conta);
  - abre o painel de cada estabelecimento com QR code, link público, cartaz para imprimir, renomear e pausar/reativar.
- **Sugestões**:
  - lista da mais recente para a mais antiga, com nota (se houver), data e selo **Nova** ou **Lida**;
  - botões **Marcar como lida / não lida** e **Atualizar**;
  - nenhum nome, e-mail, IP ou dado de aparelho de quem enviou.
- **QR code**:
  - cada estabelecimento tem um código público aleatório (22 caracteres, seguro para URL);
  - a imagem é um SVG de 512 px gerado em `/api/qr/[token]`, com download em `/api/qr/[token]?download=1`;
  - o QR aponta para `APP_URL/s/[token]`, ou seja, para o formulário daquele estabelecimento.
- **Cartaz A4** para impressão em `/painel/estabelecimentos/[id]/imprimir`:
  - botão **Imprimir cartaz** (abre a janela de impressão do navegador);
  - layout pensado para papel A4, com o nome do estabelecimento e o QR em destaque;
  - se o QR estiver pausado, a página avisa em vez de mostrar um cartaz com a imagem quebrada.
- **Página pública de sugestão** em `/s/[token]`:
  - mostra apenas o nome do estabelecimento e o formulário;
  - nota de 1 a 5 estrelas é opcional; mensagem de 3 a 600 caracteres;
  - não exige login, não cria conta e não seta cookie;
  - link inválido, QR pausado ou conta desativada mostram um aviso amigável.
- **Área administrativa** em `/admin`, exclusiva do administrador:
  - login separado em `/admin/login`;
  - números gerais: proprietários, estabelecimentos ativos, sugestões recebidas e não lidas;
  - lista de proprietários com e-mail, data de cadastro, estabelecimentos e sugestões;
  - abre o painel de qualquer estabelecimento (com nome/e-mail do dono) e o respectivo cartaz;
  - marca sugestões como lidas/não lidas, pausa/reativa QR codes e ativa/desativa contas de proprietários;
  - não cria contas de proprietário: o cadastro é sempre feito pelo próprio dono.

## Como rodar localmente

Requisitos: Node.js 20 ou mais recente, npm e PostgreSQL. O jeito mais simples de ter o banco local é com Docker.

```powershell
docker compose up -d          # sobe o PostgreSQL local na porta 5434
Copy-Item .env.example .env   # no Linux/macOS: cp .env.example .env
npm install
npm run db:deploy             # aplica as migrações
npm run db:seed               # cria/atualiza o administrador
npm run dev
```

Abra <http://localhost:3100>.

O `docker-compose.yml` usa credenciais só de desenvolvimento (`sugereqr` / `sugereqr`) e guarda os dados no volume `sugereqr_pgdata`. Para apagar o banco local: `docker compose down -v`.

Se já existir um PostgreSQL local, basta apontar `DATABASE_URL` no `.env` para ele e rodar `npm run db:deploy`.

### Variáveis de ambiente (`.env`)

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL. Localmente, a do `docker-compose.yml`; em produção, a do Neon. |
| `SESSION_SECRET` | Segredo que assina o cookie de login. Use um valor aleatório grande (mínimo 32 caracteres). |
| `APP_URL` | Endereço público do site, **sem barra no final**. É o endereço gravado dentro do QR code. Local: `http://localhost:3100`. Produção: `https://sugereqr.vercel.app`. |
| `ADMIN_NAME` | Nome exibido do administrador. |
| `ADMIN_EMAIL` | E-mail de login do administrador. |
| `ADMIN_PASSWORD` | Senha do administrador, usada apenas pelo seed. |

O `.env` local tem segredos e **não é enviado para o Git**. O `.env.example` tem só valores de exemplo.

### Acesso do administrador

- URL local: <http://localhost:3100/admin/login>
- URL em produção: <https://sugereqr.vercel.app/admin/login>
- E-mail padrão: `admin@sugereqr.local`
- Senha: a definida em `ADMIN_PASSWORD`. A senha de produção não está no repositório; ela foi usada pelo seed diretamente a partir do ambiente local.

Para trocar a senha: altere `ADMIN_PASSWORD` no ambiente, rode `npm run db:seed` contra o banco desejado e faça login de novo. O seed cria ou atualiza o administrador sem apagar proprietários, estabelecimentos ou sugestões.

### Acesso do proprietário

- Cadastro: <https://sugereqr.vercel.app/cadastro>
- Login: <https://sugereqr.vercel.app/entrar>
- Painel: <https://sugereqr.vercel.app/painel>

## Mapa de URLs

| URL | Quem acessa | Função |
| --- | --- | --- |
| `/` | Público | Página inicial |
| `/cadastro` | Público | Criar conta de proprietário |
| `/entrar` | Público | Login de proprietário |
| `/painel` | Proprietário logado | Meus estabelecimentos |
| `/painel/estabelecimentos/[id]` | Dono do estabelecimento | QR, link, sugestões, renomear, pausar |
| `/painel/estabelecimentos/[id]/imprimir` | Dono do estabelecimento | Cartaz A4 |
| `/admin/login` | Público | Login exclusivo do administrador |
| `/admin` | Administrador | Visão geral, proprietários, últimas sugestões |
| `/admin/estabelecimentos/[id]` | Administrador | Painel do estabelecimento com dados do dono |
| `/admin/estabelecimentos/[id]/imprimir` | Administrador | Cartaz A4 |
| `/s/[token]` | Público, sem login | Formulário anônimo de sugestão |
| `/api/qr/[token]` | Público | Imagem SVG do QR (404 se pausado ou inativo) |

## Publicação atual

- **Hospedagem:** Vercel, projeto `sugereqr` (plano Hobby), em <https://sugereqr.vercel.app>.
- **Banco:** PostgreSQL no Neon, plano Free, conectado ao projeto pela integração de Marketplace da Vercel. A Vercel injeta `DATABASE_URL` (pooled) e `DATABASE_URL_UNPOOLED` (direta).
- **Schema:** versionado em `prisma/migrations/` e aplicado com `prisma migrate deploy`.
- **Variáveis de produção:** `DATABASE_URL` (Neon), `SESSION_SECRET` (própria de produção, diferente da local) e `APP_URL=https://sugereqr.vercel.app`.
- **Administrador:** criado no banco de produção pelo seed; não há rota pública para virar administrador.
- **Deploy:** feito pela CLI da Vercel a partir da branch `main`. O projeto na Vercel ainda não está conectado ao GitHub para deploy automático a cada push.

Para publicar uma nova versão depois de mudar o código:

```powershell
npx vercel deploy --prod
```

Se mudar o schema:

```powershell
# DATABASE_URL precisa ser a conexão DIRETA (sem pooler) do Neon
npm run db:deploy
```

**Atenção ao domínio:** o `APP_URL` é gravado dentro de cada QR code. Se o site mudar de endereço, os QR codes já impressos deixam de funcionar; cartazes antigos precisam ser reimpressos. Por isso, use o domínio final antes de distribuir cartazes.

## Anonimato e privacidade

O anonimato aqui é estrutural, não só uma promessa de tela:

- A tabela `Suggestion` tem apenas: `id`, `establishmentId`, `rating`, `message`, `readAt`, `createdAt`.
- Não existem colunas de nome, e-mail, telefone, IP, cookie, aparelho ou autor.
- O envio público não pergunta quem é, não usa login e não grava cookie.
- Se o corpo da requisição trouxer campos extras (por exemplo `name`, `email`, `ip`), eles são descartados na validação antes de chegar ao banco.
- A página pública e as APIs públicas não expõem nome, e-mail ou id do proprietário.
- A sugestão fica ligada somente ao estabelecimento cujo QR foi escaneado; é isso que faz a mensagem chegar ao dono certo.
- O limite de envios é feito por QR code e guardado apenas na memória do servidor. Não há analytics, pixel de terceiros nem serviço externo de e-mail nesta versão.

**Limites importantes do anonimato:**

- O aplicativo não registra o IP de quem envia a sugestão, mas a infraestrutura onde o site está hospedado (Vercel, Neon) pode manter logs de acesso por conta própria, com IP e horário. Se isso for um problema, trate esses logs no contrato/plano de hospedagem.
- O texto é livre. Se a pessoa escrever o próprio nome ou telefone na mensagem, isso vai aparecer para o dono e para o administrador.
- O administrador da plataforma consegue ver as sugestões de todos os estabelecimentos no painel administrativo.
- Não há criptografia ponta a ponta: quem opera o banco de dados consegue ler as mensagens.

## Segurança e permissões

- Senhas guardadas com hash bcrypt (custo 10).
- Sessão em cookie `httpOnly` e `SameSite=Lax`, assinado com JWT HS256, validade de 7 dias. O cookie só vai marcado como `Secure` quando `APP_URL` começa com `https://` (é o caso da produção).
- A cada requisição o usuário é reconferido no banco: conta desativada perde o acesso e tem o QR bloqueado.
- Toda API de estabelecimento ou sugestão confere no servidor se o usuário logado é o dono; quem não é recebe 404 (sem revelar se o id existe).
- As rotas `/painel` e `/admin` redirecionam quem não tem o papel certo. O administrador não é redirecionado para o painel de proprietário, e vice-versa.
- Validação com Zod em todas as entradas de API.
- Cabeçalhos de segurança: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`. A Vercel acrescenta HSTS no domínio HTTPS.
- Limites de tentativas em memória:
  - cadastro: 20 por hora por IP;
  - login: 10 por 5 minutos por IP + e-mail;
  - sugestões: 6 por 10 minutos por QR code.
- Em produção (funções serverless), os limites em memória valem por instância do servidor e somem quando ela reinicia. Para uso público com muito tráfego, troque por um armazenamento compartilhado (por exemplo, Redis/Upstash), mantendo o limite por QR code para não guardar IP junto da sugestão.

## Decisões e suposições

- **Administrador único da plataforma:** a conta `ADMIN` é criada pelo seed a partir do ambiente. Não existe tela pública para virar administrador.
- **Proprietários se cadastram sozinhos:** não há convite nem aprovação prévia. O administrador pode desativar uma conta depois se precisar.
- **Administrador não cria contas de proprietário pela interface:** ele acompanha, abre os painéis, marca sugestões e ativa/desativa contas e QR codes.
- **Um QR por estabelecimento:** cada estabelecimento tem seu próprio token e seu próprio link. Uma conta pode ter vários estabelecimentos, e as sugestões nunca se misturam entre donos diferentes.
- **Sem app para o cliente:** a página pública funciona no navegador do celular.
- **Visual:** página em português do Brasil, sem dependências de fontes ou imagens externas.
- **Sem Tailwind:** o estilo é um CSS próprio em `src/app/globals.css`.
- **PostgreSQL em todos os ambientes:** o SQLite foi usado só no início do desenvolvimento local; como não serve para serverless, o projeto passou a usar PostgreSQL com migrações versionadas.

## O que não está incluído nesta versão

- Domínio próprio (o site usa o subdomínio `sugereqr.vercel.app`).
- Deploy automático a cada `git push` (o projeto está no GitHub, mas a Vercel ainda não está conectada ao repositório).
- Envio de e-mail: não há verificação de e-mail, recuperação de senha nem notificação de nova sugestão. Quem esquecer a senha precisa ser ajudado pelo administrador.
- Atualização automática do painel: as sugestões novas aparecem ao clicar em **Atualizar** ou recarregar a página.
- Exclusão de estabelecimentos ou de sugestões pela interface (dá para pausar o QR e desativar a conta).
- Anexos, fotos ou exportação das sugestões.
- Login com Google ou outros provedores.
- Termos de uso e política de privacidade jurídicos.
- Limite de tentativas compartilhado entre instâncias serverless.

## Estrutura do projeto

```
sugereqr/
├─ prisma/
│  ├─ schema.prisma              # User, Establishment, Suggestion (PostgreSQL)
│  ├─ seed.ts                    # cria/atualiza o administrador a partir do ambiente
│  └─ migrations/                # histórico versionado do schema
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                # landing
│  │  ├─ cadastro/               # cadastro de proprietário
│  │  ├─ entrar/                 # login de proprietário
│  │  ├─ painel/                 # área do proprietário
│  │  ├─ admin/                  # login + área administrativa
│  │  ├─ s/[token]/              # formulário público anônimo
│  │  ├─ api/                    # auth, establishments, suggestions, qr, admin
│  │  └─ globals.css             # estilos, responsivo e regras de impressão A4
│  ├─ components/                # formulários, painéis, cartaz, logo, botões
│  └─ lib/                       # prisma, auth, validação, tokens, formatação, limite
├─ docker-compose.yml            # PostgreSQL local de desenvolvimento
├─ .env.example                  # modelo sem segredos
├─ .env                          # local, fora do Git
└─ package.json
```

## Comandos úteis

```powershell
npm run dev         # servidor de desenvolvimento em http://localhost:3100
npm run build       # gera o Prisma Client e faz o build de produção
npm start           # sobe o build de produção em http://localhost:3100
npm run typecheck   # TypeScript sem gerar arquivos
npm test            # testes unitários (Vitest)
npm run db:deploy   # aplica as migrações no banco configurado
npm run db:push     # sincroniza o schema sem migração (útil só em desenvolvimento)
npm run db:seed     # cria/atualiza o administrador
```

## Verificação já realizada

- `npm run typecheck`: sem erros.
- `npm test`: 23 testes unitários passando (validação, formatação, tokens e limite de tentativas).
- Build de produção (`npm run build`): concluído.
- **Produção (<https://sugereqr.vercel.app>): 92 verificações de ponta a ponta, todas passando**, cobrindo login do administrador, cookie `HttpOnly`/`Secure`/`SameSite=Lax`, HSTS, cadastro de proprietários, e-mail repetido, isolamento entre contas, bloqueio de rotas, QR em SVG apontando para a URL pública, download do QR, cartaz, envio anônimo, descarte de campos extras de identificação, marcação de lida, pausa/reativação de QR, desativação/reativação de conta, limite de envios, logout e conferência de que o banco de produção não tem colunas de identificação na tabela `Suggestion`.
- Os dados de teste usados nessa bateria foram removidos do banco de produção ao final; ele ficou apenas com a conta de administrador.
- **Ambiente local:** PostgreSQL do `docker-compose.yml` com as migrações aplicadas e o administrador criado pelo seed; servidor local na porta 3100 conferido com login do administrador, redirecionamentos de papel e estado vazio do painel.
