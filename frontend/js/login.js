document.addEventListener('DOMContentLoaded', () => {
    // --- EFEITO MATRIX ---
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = "XBOX0123456789".split("");
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops = Array(Math.floor(columns)).fill(1);

    function drawMatrix() {
        ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#31f031";
        ctx.font = fontSize + "px monospace";

        drops.forEach((y, i) => {
            const text = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(text, i * fontSize, y * fontSize);
            if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        });
    }
    setInterval(drawMatrix, 40);

    // --- LÓGICA DE LOGIN ---
    const form = document.getElementById('formLogin');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const usuario = document.getElementById('user').value;
        const senha = document.getElementById('pass').value;
        const msg = document.getElementById('mensagem');
        const btn = document.getElementById('btnEntrar');

        btn.innerText = "AUTENTICANDO...";
        btn.disabled = true;

        try {
            // Chama a rota do servidor Node.js (Etapa 1 e 3)
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario, senha })
            });

            const res = await response.json();

            if (res.sucesso) {
                msg.style.color = "#31f031";
                msg.innerText = "ACESSO CONCEDIDO!";
                setTimeout(() => {
                    // Redireciona para o painel na mesma pasta admin
                    window.location.href = "dashboard_admin.html";
                }, 1000);
            } else {
                msg.style.color = "#ff4444";
                msg.innerText = res.mensagem;
                btn.innerText = "CONECTAR AO SISTEMA";
                btn.disabled = false;
            }
        } catch (err) {
            msg.style.color = "#ff4444";
            msg.innerText = "ERRO: TERMINAL OFFLINE";
            btn.innerText = "CONECTAR AO SISTEMA";
            btn.disabled = false;
        }
    });
});