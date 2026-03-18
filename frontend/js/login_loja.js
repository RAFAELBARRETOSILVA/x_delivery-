

document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const login = this.login.value;
  const senha = this.senha.value;

  fetch('../loja/login_loja.js', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: `login=${encodeURIComponent(login)}&senha=${encodeURIComponent(senha)}`
  })
  .then(r => r.json())
  .then(data => {
    if (data.sucesso) {
      window.location.href = 'painel_loja.html';
    } else {
      document.getElementById('loginMsg').textContent = data.msg;
      fotoPerfil.src = '../img/perffil_lojas/default.png';
    }
  });
});
