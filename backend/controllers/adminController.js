const db = require('../config/db'); // Sua conexão promise

exports.getDashboardStats = async (req, res) => {
    try {
        // 1. Busca estatísticas para os Cards
        const [totalRows] = await db.query("SELECT COUNT(id) as total FROM pedidos WHERE DATE(data_criacao) = CURDATE()");
        const [pendenteRows] = await db.query("SELECT COUNT(id) as total FROM pedidos WHERE status = 'Pendente'");
        const [faturamentoRows] = await db.query("SELECT SUM(valor_total) as total FROM pedidos WHERE DATE(data_criacao) = CURDATE()");

        // 2. Busca os últimos 10 pedidos para a tabela
        // Ajuste os nomes das colunas conforme seu banco real
        const [pedidos] = await db.query(`
            getDashboardStatsSELECT p.id, c.nome as cliente, l.nome_fantasia as loja, p.valor_total as valor, p.status 
            FROM pedidos p
            JOIN clientes c ON p.cliente_id = c.id
            JOIN lojas l ON p.loja_id = l.id
            ORDER BY p.data_criacao DESC 
            LIMIT 10
        `);

        // 3. Organiza a resposta
        res.json({
            sucesso: true,
            stats: {
                totalPedidos: totalRows[0].total || 0,
                pedidosPendentes: pendenteRows[0].total || 0,
                faturamento: faturamentoRows[0].total || 0
            },
            pedidos: pedidos // Array de pedidos reais
        });

    } catch (error) {
        console.error("Erro no Controlador Admin:", error);
        res.status(500).json({ sucesso: false, mensagem: "Erro interno no servidor X-BOX" });
    }
};
exports.getLocalizacao = async (req, res) => {
    try {
        // Busca lojas coordenadas
        const [lojas] = await db.query("SELECT nome_fantasia as nome, latitude as lat, longitude as lng FROM lojas WHERE status = 'Aberta'");
        // Busca motoboys ativos
        const [motoboys] = await db.query("SELECT nome, lat, lng FROM motoboys WHERE online = 1");

        res.json({ lojas, motoboys });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
};