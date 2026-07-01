# Navalha Barbearia — protótipo front-end

Site estático (HTML + CSS + JS puro, sem framework/build step) baseado nos
mockups enviados: Pag Inicial, Login, Cadastro, Pagina Cliente e Pagina do Adm.

## Estrutura

```
navalha/
├── index.html         # Pag Inicial
├── login.html
├── cadastro.html
├── dashboard.html      # Pagina Cliente E Pagina do Adm (mesma página, renderização condicional)
├── css/
│   └── style.css        # tema claro — tokens em :root
├── js/
│   ├── data.js          # "banco de dados" via localStorage (única camada que toca storage)
│   ├── auth.js           # lógica de login.html / cadastro.html
│   └── dashboard.js       # lógica de dashboard.html
├── assets/
│   └── logo.png          # logo real fornecida pelo cliente
└── README.md
```

Faltam ainda duas telas (o autor do projeto vai enviar depois) — a estrutura
acima foi pensada para receber novas páginas sem refatoração: qualquer nova
página só precisa importar `css/style.css`, e se precisar de dados, `js/data.js`.

## Por que dashboard.html é uma página só para cliente e admin

Nos mockups, "Pagina Cliente" e "Pagina do Adm" têm o mesmo layout-base
(mesma topbar, mesmo card de agendamento); a versão admin só adiciona a
coluna "Lista de Clientes" e a capacidade de confirmar/cancelar qualquer
agendamento, não só os próprios. Em vez de duplicar HTML/CSS em dois arquivos,
`dashboard.js` decide o que renderizar a partir de `sessao.admin`
(calculado em `data.js`, comparando o e-mail logado com `barbeiro@gmail.com`).

Trade-off: se as duas visões divergissem mais (fluxos totalmente diferentes,
não só uma coluna a mais), valeria separar em `cliente.html` e `admin.html`
com um componente de layout compartilhado — a duplicação de lógica condicional
ficaria pior que a duplicação de arquivo. Com a diferença atual (uma seção
extra + permissões), uma página só é mais simples de manter.

## Autenticação e controle de acesso ao admin

- **Regra pedida:** só quem faz login com `barbeiro@gmail.com` acessa a área
  de admin. Isso é resolvido em `NavalhaDB.isAdmin(email)`, comparando o
  e-mail (case-insensitive) — não existe um campo "role" separado porque só
  há uma regra de negócio (um único admin fixo).
- **`dashboard.js` faz um guard de rota**: se não há sessão ativa em
  `localStorage`, redireciona para `login.html` antes de renderizar qualquer
  dado. Isso impede que alguém acesse `dashboard.html` diretamente pela URL
  sem estar logado.
- **Conta admin seed:** `data.js` cria automaticamente, na primeira execução,
  o usuário `barbeiro@gmail.com` / senha `admin123`.

### Limitação importante (isso NÃO é seguro para produção)

Este protótipo não tem backend — toda a "autenticação" acontece no
navegador, com senha em texto puro dentro do `localStorage`. Isso é
aceitável só para fins didáticos/demo. Qualquer pessoa com acesso ao
DevTools consegue ler os dados ou mesmo criar uma sessão manualmente. Para
um sistema real, seria necessário:

1. Mover toda validação de credenciais para um servidor (Node/Express,
   Django, etc.), nunca confiar em checagem feita só no cliente.
2. Armazenar senha com hash (bcrypt/argon2), nunca em texto puro.
3. Usar um token de sessão (JWT ou cookie httpOnly) em vez de guardar o
   e-mail livremente em `localStorage`.
4. Validar a regra "só barbeiro@gmail.com é admin" no servidor a cada
   requisição sensível — o front-end nunca deve ser a única barreira de
   autorização.

## Dados de agendamento

`js/data.js` expõe funções para criar/listar/remover agendamentos e
usuários, todas centralizadas ali — nenhuma outra parte do código acessa
`localStorage` diretamente. Isso facilita trocar o storage por chamadas
`fetch` para uma API real no futuro sem tocar em `auth.js` ou
`dashboard.js`.

## Como rodar

Basta abrir `index.html` no navegador (não precisa de servidor). Se preferir
servir localmente (recomendado para evitar restrições de `file://` em
algumas configurações de navegador):

```bash
cd navalha
python3 -m http.server 8000
# depois acesse http://localhost:8000
```
