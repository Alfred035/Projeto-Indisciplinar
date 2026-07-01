/**
 * data.js
 * -----------------------------------------------------------------------
 * Camada de persistência do protótipo.
 *
 * Como o projeto é 100% front-end (sem servidor/API), usamos o
 * localStorage do navegador como um "banco de dados" simplificado.
 * Toda a leitura/escrita passa por este arquivo — nenhuma outra parte
 * do código acessa `localStorage` diretamente. Isso isola a decisão de
 * armazenamento: se um dia isso virar uma API real (Node/Express + banco),
 * só este arquivo precisa mudar (trocar por chamadas fetch), o resto do
 * app (auth.js, dashboard.js) continua igual, pois eles só conhecem
 * as funções expostas aqui.
 *
 * IMPORTANTE (segurança): senha em texto puro no localStorage é aceitável
 * apenas para fins didáticos/protótipo. Em um sistema real, autenticação
 * deve acontecer no servidor, com hash de senha (bcrypt/argon2) e nunca
 * deve existir validação de credenciais só no cliente.
 */

const NavalhaDB = (function () {
  const KEYS = {
    USUARIOS: 'navalha_usuarios',
    SESSAO: 'navalha_sessao',
    AGENDAMENTOS: 'navalha_agendamentos',
  };

  const ADMIN_EMAIL = 'barbeiro@gmail.com';

  function _ler(chave, padrao) {
    try {
      const raw = localStorage.getItem(chave);
      return raw ? JSON.parse(raw) : padrao;
    } catch (e) {
      console.error(`Falha ao ler "${chave}" do localStorage:`, e);
      return padrao;
    }
  }

  function _escrever(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
  }

  /** Cria o usuário administrador padrão na primeira execução. */
  function seed() {
    const usuarios = _ler(KEYS.USUARIOS, null);
    if (usuarios === null) {
      _escrever(KEYS.USUARIOS, [
        {
          nome: 'Barbeiro',
          numero: '0000-0000',
          email: ADMIN_EMAIL,
          senha: 'admin123',
        },
      ]);
    }
    if (_ler(KEYS.AGENDAMENTOS, null) === null) {
      _escrever(KEYS.AGENDAMENTOS, []);
    }
  }

  // ---------------------------------------------------------------- usuários
  function getUsuarios() {
    return _ler(KEYS.USUARIOS, []);
  }

  function buscarPorEmail(email) {
    const alvo = String(email || '').trim().toLowerCase();
    return getUsuarios().find((u) => u.email.toLowerCase() === alvo) || null;
  }

  function emailExiste(email) {
    return buscarPorEmail(email) !== null;
  }

  function criarUsuario({ nome, numero, email, senha }) {
    const usuarios = getUsuarios();
    usuarios.push({ nome, numero, email, senha });
    _escrever(KEYS.USUARIOS, usuarios);
  }

  function validarLogin(email, senha) {
    const usuario = buscarPorEmail(email);
    if (!usuario || usuario.senha !== senha) return null;
    return usuario;
  }

  function isAdmin(email) {
    return String(email || '').trim().toLowerCase() === ADMIN_EMAIL;
  }

  // ----------------------------------------------------------------- sessão
  function getSessao() {
    return _ler(KEYS.SESSAO, null);
  }

  function iniciarSessao(email) {
    _escrever(KEYS.SESSAO, { email, admin: isAdmin(email) });
  }

  function encerrarSessao() {
    localStorage.removeItem(KEYS.SESSAO);
  }

  // ------------------------------------------------------------ agendamentos
  function getAgendamentos() {
    return _ler(KEYS.AGENDAMENTOS, []);
  }

  function getAgendamentosPorCliente(email) {
    const alvo = String(email || '').trim().toLowerCase();
    return getAgendamentos().filter((a) => a.clienteEmail.toLowerCase() === alvo);
  }

  function criarAgendamento({ clienteEmail, nomeCliente, servico, data, hora }) {
    const agendamentos = getAgendamentos();
    const novo = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      clienteEmail,
      nomeCliente,
      servico,
      data,
      hora,
      status: 'pendente', // pendente | confirmado
    };
    agendamentos.push(novo);
    _escrever(KEYS.AGENDAMENTOS, agendamentos);
    return novo;
  }

  function removerAgendamento(id) {
    const agendamentos = getAgendamentos().filter((a) => a.id !== id);
    _escrever(KEYS.AGENDAMENTOS, agendamentos);
  }

  function atualizarStatusAgendamento(id, status) {
    const agendamentos = getAgendamentos();
    const alvo = agendamentos.find((a) => a.id === id);
    if (alvo) {
      alvo.status = status;
      _escrever(KEYS.AGENDAMENTOS, agendamentos);
    }
  }

  return {
    ADMIN_EMAIL,
    seed,
    getUsuarios,
    buscarPorEmail,
    emailExiste,
    criarUsuario,
    validarLogin,
    isAdmin,
    getSessao,
    iniciarSessao,
    encerrarSessao,
    getAgendamentos,
    getAgendamentosPorCliente,
    criarAgendamento,
    removerAgendamento,
    atualizarStatusAgendamento,
  };
})();

NavalhaDB.seed();
