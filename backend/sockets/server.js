const express = require('express');
const path = require('path');
const app = express();
const authRoutes = require('../routes/authRoutes');

// Middleware para entender JSON (importante para o login)
app.use(express.json());

// 1. Serve os arquivos estáticos (CSS, JS, Imagens)
// O Node precisa saber onde está a pasta frontend
app.use(express.static(path.join(__dirname, '../../frontend')));
app.use('/js', express.static(path.join(__dirname, '../../frontend/js')));

// 2. Rotas da API
app.use('/api/auth', authRoutes);

// 3. Rota principal: abre o login direto
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/admin/login_admin.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`[SISTEMA X-BOX] Operacional na porta ${PORT}`);
});