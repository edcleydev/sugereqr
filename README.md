# SugereQR

Sugestões anônimas por QR code para estabelecimentos.

O dono se cadastra, imprime um cartaz com o QR do estabelecimento e coloca no balcão, na mesa ou na porta.
O cliente escaneia, escreve o que pensa (com nota opcional de 1 a 5 estrelas) e envia sem se identificar.
A mensagem cai apenas no painel do dono daquele estabelecimento.

> Projeto novo em `D:\Projetos\sugereqr`. Está rodando localmente e **não foi publicado** em nenhuma plataforma.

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

Requisitos: Node.js 20 ou mais recente (testado com Node 26) e npm.

O projeto já foi instalado e o banco local já foi criado nesta máquina. Para subir de novo:

```powershell
cd D:\Projetos\sugereqr
npm run dev
```

Abra <http://localhost:3100>.

Se for montar do zero em outra máquina:

```powershell
npm install
Copy-Item .env.example .env   # depois edite os valores
npm run db:push
npm run db:seed
npm run dev
```

### Variáveis de ambiente (`.env`)

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Banco. Localmente `file:./dev.db` (SQLite). |
| `SESSION_SECRET` | Segredo que assina o cookie de login. Use um valor aleatório grande. |
| `APP_URL` | Endereço público do site, **sem barra no final**. É o endereço gravado dentro do QR code. Local: `http://localhost:3100`. |
| `ADMIN_NAME` | Nome exibido do administrador. |
| `ADMIN_EMAIL` | E-mail de login do administrador. |
| `ADMIN_PASSWORD` | Senha inicial do administrador, usada pelo seed. |

O `.env` local já está preenchido com segredos aleatórios e **não deve ser enviado para o Git** (já está no `.gitignore`).
A senha do administrador local fica em `ADMIN_PASSWORD`, dentro do próprio `.env`.

### Acesso do administrador

- URL: <http://localhost:3100/admin/login>
- E-mail padrão: `admin@sugereqr.local`
- Senha: a que está em `ADMIN_PASSWORD` no `.env`.

Para trocar a senha do administrador: altere `ADMIN_PASSWORD` no `.env`, rode `npm run db:seed` e faça login de novo.
O seed cria ou atualiza o administrador sem apagar proprietários, estabelecimentos ou sugestões.

### Acesso do proprietário

- Cadastro: <http://localhost:3100/cadastro>
- Login: <http://localhost:3100/entrar>
- Painel: <http://localhost:3100/painel>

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

- O aplicativo não registra o IP de quem envia a sugestão, mas a infraestrutura onde o site estiver hospedado (por exemplo, a Vercel) pode manter logs de acesso por conta própria, com IP e horário. Se isso for um problema, trate esses logs no contrato/plano de hospedagem.
- O texto é livre. Se a pessoa escrever o próprio nome ou telefone na mensagem, isso vai aparecer para o dono e para o administrador.
- O administrador da plataforma consegue ver as sugestões de todos os estabelecimentos no painel administrativo.
- Não há criptografia ponta a ponta: quem opera o banco de dados consegue ler as mensagens.

## Segurança e permissões

- Senhas guardadas com hash bcrypt (custo 10).
- Sessão em cookie `httpOnly` e `SameSite=Lax`, assinado com JWT HS256, validade de 7 dias. O cookie só vai marcado como `Secure` quando `APP_URL` começa com `https://`.
- A cada requisição o usuário é reconferido no banco: conta desativada perde o acesso e tem o QR bloqueado.
- Toda API de estabelecimento ou sugestão confere no servidor se o usuário logado é o dono; quem não é recebe 404 (sem revelar se o id existe).
- As rotas `/painel` e `/admin` redirecionam quem não tem o papel certo. O administrador não é redirecionado para o painel de proprietário, e vice-versa.
- Validação com Zod em todas as entradas de API.
- Limites de tentativas em memória:
  - cadastro: 20 por hora por IP;
  - login: 10 por 5 minutos por IP + e-mail;
  - sugestões: 6 por 10 minutos por QR code.
- Em produção, limites em memória valem por instância do servidor e somem quando ela reinicia. Para uso público sério, troque por um armazenamento compartilhado (por exemplo, Redis/Upstash), mantendo o limite por QR code para não guardar IP junto da sugestão.

## Decisões e suposições

- **Administrador único da plataforma:** a conta `ADMIN` é criada pelo seed a partir do `.env`. Não existe tela pública para virar administrador.
- **Proprietários se cadastram sozinhos:** não há convite nem aprovação prévia. O administrador pode desativar uma conta depois se precisar.
- **Administrador não cria contas de proprietário pela interface:** ele acompanha, abre os painéis, marca sugestões e ativa/desativa contas e QR codes.
- **Um QR por estabelecimento:** cada estabelecimento tem seu próprio token e seu próprio link. Uma conta pode ter vários estabelecimentos, e as sugestões nunca se misturam entre donos diferentes.
- **Sem app para o cliente:** a página pública funciona no navegador do celular.
- **Visual:** página em português do Brasil, sem dependências de fontes ou imagens externas (o build funciona offline).
- **Sem Tailwind:** o estilo é um CSS próprio em `src/app/globals.css`.

## O que não está incluído nesta versão

- Publicação/hospedagem (Vercel ou outra). O projeto está apenas local.
- Envio de e-mail: não há verificação de e-mail, recuperação de senha nem notificação de nova sugestão. Quem esquecer a senha precisa ser ajudado pelo administrador.
- Atualização automática do painel: as sugestões novas aparecem ao clicar em **Atualizar** ou recarregar a página.
- Exclusão de estabelecimentos ou de sugestões pela interface (dá para pausar o QR e desativar a conta).
- Anexos, fotos ou exportação das sugestões.
- Login com Google ou outros provedores.
- Termos de uso e política de privacidade jurídicos.

## Publicar na Vercel (passo futuro, ainda não feito)

O código usa SQLite local para funcionar sem configuração. **SQLite em arquivo não serve para a Vercel**, porque o sistema de arquivos das funções não é permanente. Para publicar de verdade será preciso:

1. Criar um banco PostgreSQL (por exemplo, Neon ou Supabase).
2. Em `prisma/schema.prisma`, trocar `provider = "sqlite"` por `provider = "postgresql"`.
3. Configurar `DATABASE_URL` do PostgreSQL e rodar `npx prisma db push` (ou criar uma migração com `prisma migrate deploy`).
4. Cadastrar na Vercel as variáveis `DATABASE_URL`, `SESSION_SECRET`, `APP_URL`, `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`.
5. Usar em `APP_URL` o endereço público final em HTTPS (por exemplo, `https://seu-dominio.com.br`), porque é ele que vai dentro de cada QR code. Se o domínio mudar depois, os QR codes já impressos deixam de funcionar.
6. Rodar o seed do administrador contra o banco de produção.
7. Trocar o limite de tentativas em memória por um armazenamento compartilhado, como citado acima.

Nada disso foi executado: nenhum deploy, compra ou cobrança foi feita.

## Estrutura do projeto

```
D:\Projetos\sugereqr
├─ prisma/
│  ├─ schema.prisma       # User, Establishment, Suggestion
│  ├─ seed.ts             # cria/atualiza o administrador a partir do .env
│  └─ dev.db              # banco SQLite local (fora do Git)
├─ src/
│  ├─ app/
│  │  ├─ page.tsx         # landing
│  │  ├─ cadastro/        # cadastro de proprietário
│  │  ├─ entrar/          # login de proprietário
│  │  ├─ painel/          # área do proprietário
│  │  ├─ admin/           # login + área administrativa
│  │  ├─ s/[token]/       # formulário público anônimo
│  │  ├─ api/             # auth, establishments, suggestions, qr, admin
│  │  └─ globals.css      # estilos, responsivo e regras de impressão A4
│  ├─ components/         # formulários, painéis, cartaz, logo, botões
│  └─ lib/                # prisma, auth, validação, tokens, formatação, limite
├─ .env.example
├─ .env                   # local, fora do Git
└─ package.json
```

## Comandos úteis

```powershell
npm run dev         # servidor de desenvolvimento em http://localhost:3100
npm run build       # build de produção
npm start           # sobe o build de produção em http://localhost:3100
npm run typecheck   # TypeScript sem gerar arquivos
npm test            # testes unitários (Vitest)
npm run db:push     # aplica o schema no banco configurado
npm run db:seed     # cria/atualiza o administrador
```

## Verificação já realizada

- `npm run typecheck`: sem erros.
- `npm test`: 23 testes unitários passando (validação, formatação, tokens e limite de tentativas).
- Build de produção (`npm run build`): concluído.
- Bateria de ponta a ponta contra um servidor e um banco separados: **89 verificações, todas passando**, cobrindo cadastro, login, isolamento entre proprietários, bloqueio de rotas, geração do QR, página pública, envio anônimo, marcação de lida, pausa/reativação de QR, cartaz de QR pausado, desativação/reativação de conta, limite de envios e logout.
- Conferência do banco: a tabela `Suggestion` não tem nenhuma coluna de identificação de quem enviou; o QR servido é idêntico ao gerado para a URL pública do estabelecimento.
- Conferência visual no navegador: landing, login administrativo, painel administrativo, painel do proprietário, cartaz de impressão e formulário público com mensagem de agradecimento.
