const db = require('../config/db');

exports.loginAdmin = async (req, res) => {
    try {
        const { usuario, senha } = req.body;

        const [rows] = await db.query("SELECT * FROM usuarios_adm WHERE usuario = ?", [usuario]);

        if (rows.length > 0 && rows[0].senha === senha) {
            return res.json({ 
                sucesso: true, 
                mensagem: "ACESSO CONCEDIDO AO TERMINAL" 
            });
        } else {
            return res.json({ 
                sucesso: false, 
                mensagem: "ACESSO NEGADO: CREDENCIAIS INVÁLIDAS" 
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ sucesso: false, mensagem: "ERRO INTERNO NO SERVIDOR" });
    }
};