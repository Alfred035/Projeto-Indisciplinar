/**
 * auth.js
 * Lógica das páginas login.html e cadastro.html.
 * Depende de data.js (NavalhaDB) já carregado antes deste script.
 */
(function () {
  // ------------------------------------------------------------------ login
  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', (evt) => {
      evt.preventDefault();
      const msg = document.getElementById('login-msg');
      const email = document.getElementById('login-email').value.trim();
      const senha = document.getElementById('login-senha').value;

      const usuario = NavalhaDB.validarLogin(email, senha);
      if (!usuario) {
        msg.textContent = 'E-mail ou senha inválidos.';
        msg.className = 'form-msg error';
        return;
      }

      NavalhaDB.iniciarSessao(usuario.email);
      msg.textContent = 'Login realizado! Redirecionando...';
      msg.className = 'form-msg success';
      window.location.href = 'dashboard.html';
    });
  }

  // --------------------------------------------------------------- cadastro
  const formCadastro = document.getElementById('form-cadastro');
  if (formCadastro) {
    formCadastro.addEventListener('submit', (evt) => {
      evt.preventDefault();
      const msg = document.getElementById('cadastro-msg');

      const nome = document.getElementById('cad-nome').value.trim();
      const numero = document.getElementById('cad-numero').value.trim();
      const email = document.getElementById('cad-email').value.trim();
      const senha = document.getElementById('cad-senha').value;

      if (!nome || !numero || !email || !senha) {
        msg.textContent = 'Preencha todos os campos.';
        msg.className = 'form-msg error';
        return;
      }

      if (NavalhaDB.emailExiste(email)) {
        msg.textContent = 'Já existe uma conta com esse e-mail.';
        msg.className = 'form-msg error';
        return;
      }

      NavalhaDB.criarUsuario({ nome, numero, email, senha });
      NavalhaDB.iniciarSessao(email);

      msg.textContent = 'Conta criada! Redirecionando...';
      msg.className = 'form-msg success';
      window.location.href = 'dashboard.html';
    });
  }
})();
