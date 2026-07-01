/**
 * dashboard.js
 * -----------------------------------------------------------------------
 * dashboard.html é UMA ÚNICA página para cliente e admin. O que muda é
 * o CONTEÚDO renderizado, de acordo com `sessao.admin` (calculado em
 * data.js a partir do e-mail: só barbeiro@gmail.com é admin).
 *
 * Isso evita duplicar HTML/CSS entre "pagina cliente" e "pagina do adm"
 * (que nos mockups são visualmente a mesma estrutura, só que a versão
 * admin tem uma coluna extra "Lista de Clientes"). A alternativa seria
 * duas páginas separadas com um guard de rota cada uma; optei por uma
 * página + renderização condicional porque o layout-base é idêntico e
 * isso reduz duplicação de marcação/estilo. Se as telas divergissem
 * muito, separar em duas páginas teria sido mais simples de manter.
 */
(function () {
  const sessao = NavalhaDB.getSessao();

  // --------------------------------------------------------- guard de rota
  if (!sessao) {
    window.location.href = 'login.html';
    return;
  }

  const usuario = NavalhaDB.buscarPorEmail(sessao.email);
  if (!usuario) {
    // sessão órfã (usuário não existe mais) -> força novo login
    NavalhaDB.encerrarSessao();
    window.location.href = 'login.html';
    return;
  }

  const ehAdmin = NavalhaDB.isAdmin(usuario.email);

  let agendamentoSelecionadoId = null;

  // ------------------------------------------------------------- topbar
  document.getElementById('avatar-inicial').textContent = usuario.nome.charAt(0).toUpperCase();
  const badge = document.getElementById('badge-admin');
  if (ehAdmin) badge.style.display = 'inline-block';

  document.getElementById('btn-logout').addEventListener('click', () => {
    NavalhaDB.encerrarSessao();
    window.location.href = 'login.html';
  });

  // ------------------------------------------------------ layout condicional
  const grid = document.getElementById('dash-grid');
  const painelClientes = document.getElementById('painel-clientes');
  if (ehAdmin) {
    grid.classList.add('with-admin');
    painelClientes.style.display = 'block';
  }

  // -------------------------------------------------------------- helpers
  /**
   * Retorna a data de hoje no fuso LOCAL do usuário, em formato ISO
   * (YYYY-MM-DD), compatível com o atributo `min`/`value` de <input type="date">.
   *
   * `new Date().toISOString()` usa UTC — perto da meia-noite isso pode
   * devolver o dia errado dependendo do fuso do usuário. Corrigimos
   * subtraindo o offset de fuso antes de converter para ISO.
   */
  function hojeISO() {
    const agora = new Date();
    const offsetMs = agora.getTimezoneOffset() * 60000;
    const local = new Date(agora.getTime() - offsetMs);
    return local.toISOString().split('T')[0];
  }

  function formatarData(iso) {
    if (!iso) return 'dd/mm/aaaa';
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  function criarCardAgendamento(ag, { permitirSelecionar }) {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.id = ag.id;
    if (ag.id === agendamentoSelecionadoId) card.classList.add('selected');

    card.innerHTML = `
      <span class="status-dot ${ag.status}"></span>
      <div class="top-row">
        <div>
          <div class="nome">${ehAdmin ? ag.nomeCliente : ag.servico}</div>
          <div class="servico">${ehAdmin ? ag.servico : ''}</div>
        </div>
        <div class="meta">${formatarData(ag.data)}<br>${ag.hora || 'hh:mm'}</div>
      </div>
      <div class="bottom-row">
        <span>${usuarioTelefone(ag.clienteEmail)}</span>
        <span>${ag.status}</span>
      </div>
    `;

    if (permitirSelecionar) {
      card.addEventListener('click', () => {
        agendamentoSelecionadoId = ag.id === agendamentoSelecionadoId ? null : ag.id;
        renderAgendamentos();
      });
    }

    return card;
  }

  function usuarioTelefone(email) {
    const u = NavalhaDB.buscarPorEmail(email);
    return u ? u.numero : '----';
  }

  // ------------------------------------------------------ lista principal
  function renderAgendamentos() {
    const lista = document.getElementById('lista-agendamentos');
    lista.innerHTML = '';

    const dados = ehAdmin
      ? NavalhaDB.getAgendamentos()
      : NavalhaDB.getAgendamentosPorCliente(usuario.email);

    if (dados.length === 0) {
      lista.innerHTML = '<div class="empty-state">Nenhum agendamento ainda.</div>';
      return;
    }

    dados
      .slice()
      .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`))
      .forEach((ag) => lista.appendChild(criarCardAgendamento(ag, { permitirSelecionar: true })));
  }

  // -------------------------------------------------- lista de clientes (adm)
  function renderClientes() {
    if (!ehAdmin) return;
    const lista = document.getElementById('lista-clientes');
    lista.innerHTML = '';

    const clientes = NavalhaDB.getUsuarios().filter((u) => !NavalhaDB.isAdmin(u.email));

    if (clientes.length === 0) {
      lista.innerHTML = '<div class="empty-state">Nenhum cliente cadastrado ainda.</div>';
      return;
    }

    clientes.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.style.cursor = 'default';
      card.innerHTML = `
        <div class="nome">${c.nome}</div>
        <div class="servico">${c.email}</div>
        <div class="bottom-row"><span>${c.numero}</span></div>
      `;
      lista.appendChild(card);
    });
  }

  // ------------------------------------------------------- formulário lateral
  const form = document.getElementById('form-agendamento');
  const selectServico = document.getElementById('ag-servico');

  const SERVICOS = ['Corte de cabelo', 'Barba', 'Corte + Barba', 'Sobrancelha'];
  SERVICOS.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    selectServico.appendChild(opt);
  });

  const inputData = document.getElementById('ag-data');
  inputData.min = hojeISO(); // impede selecionar/digitar datas passadas no seletor nativo

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const msg = document.getElementById('ag-msg');
    const data = inputData.value;
    const hora = document.getElementById('ag-hora').value;
    const servico = selectServico.value;

    msg.textContent = '';

    if (!data || !hora || !servico) {
      msg.textContent = 'Preencha data, hora e serviço.';
      return;
    }

    // Guard real: o atributo `min` no input só evita seleção no seletor
    // nativo. Como o submit já foi interceptado (preventDefault acima),
    // a validação de constraint do HTML não roda sozinha — por isso
    // checamos aqui manualmente contra a mesma referência (hojeISO()).
    if (data < hojeISO()) {
      msg.textContent = 'A data não pode ser anterior a hoje.';
      inputData.focus();
      return;
    }

    NavalhaDB.criarAgendamento({
      clienteEmail: usuario.email,
      nomeCliente: usuario.nome,
      servico,
      data,
      hora,
    });

    form.reset();
    inputData.min = hojeISO(); // form.reset() não reaplica min dinamicamente
    renderAgendamentos();
  });

  document.getElementById('btn-cancelar').addEventListener('click', () => {
    if (!agendamentoSelecionadoId) return;
    NavalhaDB.removerAgendamento(agendamentoSelecionadoId);
    agendamentoSelecionadoId = null;
    renderAgendamentos();
  });

  // admin: clicar em um agendamento confirma o horário
  if (ehAdmin) {
    document.getElementById('btn-cancelar').textContent = 'Cancelar selecionado';
    const btnConfirmar = document.getElementById('btn-concluir');
    btnConfirmar.textContent = 'Confirmar selecionado';
    btnConfirmar.type = 'button';
    btnConfirmar.addEventListener('click', () => {
      if (!agendamentoSelecionadoId) return;
      NavalhaDB.atualizarStatusAgendamento(agendamentoSelecionadoId, 'confirmado');
      renderAgendamentos();
    });
    document.getElementById('form-lateral-titulo').textContent = 'Selecione um agendamento à esquerda';
    document.getElementById('campos-novo-agendamento').style.display = 'none';
  }

  renderAgendamentos();
  renderClientes();
})();
