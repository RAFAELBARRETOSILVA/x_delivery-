/**
 * X-BOX DELIVERY - CORE ENGINE v7.0 (OTIMIZADO)
 * Logística + Financeiro + Tempo Real
 */

// --- 1. ENGINE DE PEDIDOS ---
function carregarListaPedidosCompleta() {
    const pedidos = [
        { id: '2001', loja: 'Pizzaria Bauru', moto: '---', valor: 10.20, status: 'Disponível', hora: '20:15' },
        { id: '2002', loja: 'Burguer King', moto: 'Marcos Silva', valor: 8.50, status: 'Em Andamento', hora: '20:00' },
        { id: '2003', loja: 'Sushi Prime', moto: 'Ricardo Bauru', valor: 15.00, status: 'Finalizado', hora: '19:30' },
        { id: '2004', loja: 'Adega Zé', moto: 'João Moto', valor: 12.00, status: 'Cancelado', hora: '19:10' }
    ];

    const tabelas = {
        'lista-pedidos-disponiveis': pedidos.filter(p => p.status === 'Disponível'),
        'lista-pedidos-andamento': pedidos.filter(p => p.status === 'Em Andamento'),
        'lista-pedidos-finalizados': pedidos.filter(p => p.status === 'Finalizado'),
        'lista-pedidos-cancelados': pedidos.filter(p => p.status === 'Cancelado'),
        'lista-pedidos-full': pedidos 
    };

    Object.keys(tabelas).forEach(idTabela => {
        const elemento = document.getElementById(idTabela);
        if (!elemento) return;

        elemento.innerHTML = tabelas[idTabela].map(p => `
            <tr>
                <td>${p.hora}</td>
                <td>#${p.id}</td>
                <td><b>${p.loja}</b></td>
                <td>${p.moto === '---' ? '<span style="color:#ef4444">🔍 Procurando...</span>' : p.moto}</td>
                <td>R$ ${p.valor.toFixed(2)}</td>
                <td><span class="status-badge ${getBadgeClass(p.status)}">${p.status}</span></td>
                <td style="display: flex; gap: 8px;">
                    <button class="btn-action" style="background:#3498db; color:#fff;" onclick="deslocarPedido('${p.id}')">🔄</button>
                    <button class="btn-action" style="background:#ef4444; color:#fff;" onclick="cancelarPedido('${p.id}')">✖</button>
                </td>
            </tr>
        `).join('');
    });
}

// --- STATUS BADGE ---
function getBadgeClass(status) {
    switch(status) {
        case 'Disponível': return 'status-pendente';
        case 'Em Andamento': return 'status-rota';
        case 'Finalizado': return 'status-ativa';
        case 'Cancelado': return 'status-bloqueado';
        default: return '';
    }
}

// --- 2. AÇÕES ---
function deslocarPedido(id) {
    const novoMoto = prompt(`Deslocar pedido #${id} para qual motoboy?`);
    if (!novoMoto) return;

    console.log(`Pedido ${id} movido para ${novoMoto}`);
    carregarListaPedidosCompleta();
}

function cancelarPedido(id) {
    if (!confirm(`Confirmar cancelamento do pedido #${id}?`)) return;

    console.log(`Pedido ${id} cancelado`);
    carregarListaPedidosCompleta();
}

// --- 3. TAXA DE CHUVA ---
function calcularTudo(input) {
    const tr = input.closest('tr');
    const inputs = tr.querySelectorAll('input');

    const valSR = parseFloat(inputs[0].value) || 0;
    const valCR = parseFloat(inputs[1].value) || 0;

    const totalChuvaSR = valSR * 1.20;
    const totalChuvaCR = valCR * 1.20;

    tr.querySelector('.chuva-sr').innerText = `R$ ${totalChuvaSR.toFixed(2).replace('.', ',')}`;
    tr.querySelector('.chuva-cr').innerText = `R$ ${totalChuvaCR.toFixed(2).replace('.', ',')}`;
}

function toggleTaxaChuva() {
    const isAtivo = document.getElementById('btn-taxa-chuva')?.checked;
    const cardPend = document.getElementById('st-pend');

    if (cardPend) {
        cardPend.style.color = isAtivo ? '#3498db' : '#f59e0b';
    }

    console.log(isAtivo ? "🌧️ Chuva Ativada" : "☀️ Chuva Desativada");
}

// --- 4. FINANCEIRO ---
const dbMotosPix = {
    "1": { nome: "Marcos Silva", pix: "14998887766" },
    "2": { nome: "Ricardo Bauru", pix: "321.456.987-00" }
};

function mostrarPix(id) {
    const campoPix = document.getElementById('pag-moto-pix');

    if (!campoPix) return;

    if (dbMotosPix[id]) {
        campoPix.value = dbMotosPix[id].pix;
        campoPix.style.background = "#eefcf5"; 
    } else {
        campoPix.value = "";
        campoPix.style.background = "#f9fafb";
    }
}

function carregarListaNomesFinanceiro() {
    const tipo = document.getElementById('recarga-tipo')?.value;
    const selectDestino = document.getElementById('recarga-destino');

    if (!selectDestino) return;

    if (tipo === 'loja') {
        selectDestino.innerHTML = `
            <option>Pizzaria Bauru</option>
            <option>Burguer King</option>
        `;
    } else {
        selectDestino.innerHTML = `
            <option value="1">Marcos Silva</option>
            <option value="2">Ricardo Bauru</option>
        `;
    }
}

// --- 5. RELÓGIO DIGITAL (ÚNICO E CORRETO) ---
function atualizarRelogio() {
    const agora = new Date();

    const h = String(agora.getHours()).padStart(2, '0');
    const m = String(agora.getMinutes()).padStart(2, '0');
    const s = String(agora.getSeconds()).padStart(2, '0');

    const display = document.getElementById('relogio-digital');
    if (display) display.innerText = `${h}:${m}:${s}`;
}

// --- 6. INIT GLOBAL ---
document.addEventListener('DOMContentLoaded', () => {

    // relógio
    atualizarRelogio();
    setInterval(atualizarRelogio, 1000);

    // pedidos
    carregarListaPedidosCompleta();

    // selects
    const selectTipo = document.getElementById('recarga-tipo');
    if (selectTipo) {
        selectTipo.addEventListener('change', carregarListaNomesFinanceiro);
    }

    // mapa (se existir)
    if (typeof initMap === 'function') {
        initMap();
    }

    console.log("🚀 X-BOX DELIVERY v7.0 ONLINE");
});