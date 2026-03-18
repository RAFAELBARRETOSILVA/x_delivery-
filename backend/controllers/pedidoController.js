const db = require('../config/db');

exports.criarPedido = (req, res) => {
    const { loja_id, tipo_pagamento, latitude, longitude } = req.body;

    const precisa_retorno = tipo_pagamento === 'online' ? 0 : 1;

    db.query(
        `INSERT INTO pedidos 
        (loja_id, tipo_pagamento, precisa_retorno, latitude, longitude, status)
        VALUES (?,?,?,?,?, 'aguardando')`,
        [loja_id, tipo_pagamento, precisa_retorno, latitude, longitude],
        (err, result) => {
            if (err) return res.json(err);
            res.json({ ok: true });
        }
    );
};

exports.listarPedidos = (req, res) => {
    db.query('SELECT * FROM pedidos', (err, result) => {
        res.json(result);
    });
};