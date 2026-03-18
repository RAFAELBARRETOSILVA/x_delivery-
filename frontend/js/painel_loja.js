document.addEventListener("DOMContentLoaded", () => {
    console.log("X-DELIVERY: Painel v6.3 - Finalizado com Multi-Entrega");

    let map;
    let markerLoja;
    let isOnline = false;

    // -------- 1. MAPA (LEAFLET) --------
    function initMap(lat = -23.5505, lng = -46.6333) {
        if(map) return;
        map = L.map('map').setView([lat, lng], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
        
        const lojaIcon = L.icon({
            iconUrl: '../img/marker-loja.png', 
            iconSize: [40, 40], iconAnchor: [20, 40]
        });
        markerLoja = L.marker([lat, lng], {icon: lojaIcon}).addTo(map).bindPopup('Sua Loja');
    }

    // -------- 2. PAINEL OPERACIONAL (MAPA DINÂMICO) --------
    async function carregarPedidosOperacionais() {
        const container = document.getElementById('containerPedidosRecentes');
        const mapaContainer = document.getElementById('mapaMain');
        const lista = document.getElementById('listaPedidosMapa');

        try {
            const res = await fetch('processos/listar_pedidos_ativos.php');
            const pedidos = await res.json();

            if (pedidos && pedidos.length > 0) {
                container.style.display = 'block';
                mapaContainer.style.flex = '0 1 calc(100% - 250px)';
                
                lista.innerHTML = pedidos.map(p => `
                    <tr>
                        <td>#${p.id}</td>
                        <td>${p.cliente_nome}</td>
                        <td>R$ ${p.valor_total}</td>
                        <td><span class="status ${p.status}">${p.status.toUpperCase()}</span></td>
                        <td>
                            <button class="btn-off" style="padding: 5px 10px; font-size: 11px;" onclick="cancelarPedido(${p.id})">CANCELAR</button>
                        </td>
                    </tr>
                `).join('');
                if(map) map.invalidateSize();
            } else {
                container.style.display = 'none';
                mapaContainer.style.flex = '1';
                if(map) map.invalidateSize();
            }
        } catch (e) { console.log("Sem pedidos ativos."); }
    }

    window.cancelarPedido = (id) => {
        if(confirm("Deseja realmente cancelar o pedido #" + id + "?")) {
            alert("Pedido cancelado!");
            carregarPedidosOperacionais();
        }
    };

    // -------- 3. STATUS ONLINE / OFFLINE --------
    const btnOn = document.getElementById('btnOnline');
    const btnOff = document.getElementById('btnOffline');
    const statusTxt = document.getElementById('statusLoja');
    const overlay = document.getElementById('overlayOffline');
    const fieldsEntrega = document.querySelectorAll('.field-entrega');

    function gerenciarTrava(online) {
        isOnline = online;
        overlay.style.display = online ? 'none' : 'flex';
        statusTxt.innerText = online ? "Online" : "Offline";
        statusTxt.style.color = online ? "var(--neon)" : "var(--red)";
        btnOn.disabled = online;
        btnOff.disabled = !online;
        fieldsEntrega.forEach(f => f.disabled = !online);
    }

    async function toggleStatus(online) {
        const script = online ? 'ficar_online.php' : 'ficar_offline.php';
        try {
            const res = await fetch(script, { method: 'POST' });
            const data = await res.json();
            if (data.sucesso) gerenciarTrava(online);
        } catch (e) { gerenciarTrava(online); }
    }

    btnOn.onclick = () => toggleStatus(true);
    btnOff.onclick = () => toggleStatus(false);

    // -------- 4. ADICIONAR SEGUNDA ENTREGA (MÁXIMO 2) --------
    document.getElementById('btnAdicionarOutraEntrega').onclick = function() {
        if(!isOnline) return;
        
        const lista = document.getElementById('listaDeEntregasAgrupadas');
        
        // Verifica se já existe a segunda entrega
        if (lista.children.length >= 2) {
            alert("Limite máximo de 2 entregas por motoboy atingido.");
            return;
        }

        // Clona a primeira entrega
        const novaEntrega = lista.children[0].cloneNode(true);
        
        // Limpa os campos da nova entrega
        novaEntrega.querySelectorAll('input').forEach(input => {
            input.value = '';
            input.disabled = false;
        });
        
        // Atualiza o título
        novaEntrega.querySelector('.pedido-header span').innerText = "Entrega #2";
        
        // Adiciona botão de remover na segunda entrega
        const btnRemover = document.createElement('button');
        btnRemover.type = "button";
        btnRemover.className = "btn-remove-entrega";
        btnRemover.innerHTML = '<i class="fas fa-trash"></i>';
        btnRemover.onclick = function() {
            novaEntrega.remove();
            atualizarTotalGeral();
        };
        novaEntrega.querySelector('.pedido-header').appendChild(btnRemover);

        lista.appendChild(novaEntrega);
        
        // Re-vincula os cálculos automáticos aos novos campos
        vincularCalculos();
    };

    // -------- 5. CÁLCULO DE TAXAS AUTOMÁTICO --------
    function vincularCalculos() {
        document.querySelectorAll('.formPedido').forEach(bloco => {
            const end = bloco.querySelector('.input-endereco');
            const pag = bloco.querySelector('.tipo_pagamento');
            const tx = bloco.querySelector('.taxa_entrega_input');

            const calcular = () => {
                if (end.value.length > 5) {
                    let valor = 7.00; // Taxa Base (Só ida)
                    if (pag.value === 'dinheiro' || pag.value === 'cartao') valor += 3.00; // Soma volta
                    tx.value = `R$ ${valor.toFixed(2)}`;
                    atualizarTotalGeral();
                }
            };
            end.onblur = calcular;
            pag.onchange = calcular;
        });
    }

    function atualizarTotalGeral() {
        let soma = 0;
        document.querySelectorAll('.taxa_entrega_input').forEach(i => {
            soma += parseFloat(i.value.replace('R$ ', '')) || 0;
        });
        const totalEl = document.getElementById('totalTaxasGeral');
        if(totalEl) totalEl.innerText = `R$ ${soma.toFixed(2)}`;
    }

    // -------- 6. FINANCEIRO (PIX) --------
    document.getElementById('abrirFormPix').onclick = function() {
        const area = document.getElementById('areaCompraCredito');
        document.getElementById('solicitanteCredito').value = document.getElementById('nomeFantasia').textContent;
        area.style.display = area.style.display === 'none' ? 'block' : 'none';
    };

    window.gerarPix = function() {
        const valor = parseFloat(document.getElementById('valorInputCredito').value);
        if(!valor || valor < 50) {
            alert("O valor mínimo para recarga é de R$ 50,00");
            return;
        }
        alert("SOLICITAÇÃO ENVIADA!\nO sistema de QR Code automático está em MANUTENÇÃO.\nEntre em contato com o suporte para concluir.");
    };

    // -------- 7. NAVEGAÇÃO E CHAT --------
    const navItems = document.querySelectorAll(".menu-abas li");
    const sections = document.querySelectorAll(".tab-content");

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const target = item.getAttribute("data-tab");
            navItems.forEach(i => i.classList.remove("active"));
            sections.forEach(s => s.style.display = "none");
            item.classList.add("active");
            const targetSection = document.getElementById(target);
            if (targetSection) targetSection.style.display = (target === 'abaMapa') ? 'flex' : 'block';
            if (target === 'abaMapa' && map) setTimeout(() => { map.invalidateSize(); }, 200);
        });
    });

    const cMin = document.getElementById('chatMin');
    const cFix = document.getElementById('chatFixo');
    cMin.onclick = (e) => { e.stopPropagation(); cFix.style.display = 'flex'; cMin.style.display = 'none'; };
    document.getElementById('btnCloseChat').onclick = (e) => { e.stopPropagation(); cFix.style.display = 'none'; cMin.style.display = 'flex'; };
    document.addEventListener('click', (e) => {
        if (cFix.style.display === 'flex' && !cFix.contains(e.target)) {
            cFix.style.display = 'none'; cMin.style.display = 'flex';
        }
    });

    document.getElementById('chatSend').onclick = () => {
        const inp = document.getElementById('chatInput');
        const box = document.getElementById('chatBox');
        if(inp.value.trim()){
            box.innerHTML += `<div class="msg-loja"><strong>Você:</strong> ${inp.value}</div>`;
            inp.value = "";
            box.scrollTop = box.scrollHeight;
        }
    };

    // Chamada Final de Criação
    document.getElementById('btnFinalizarChamado').onclick = function() {
        if(!isOnline) return;
        alert("Chamado enviado com sucesso!");
        navItems[0].click(); // Volta pro mapa
        carregarPedidosOperacionais();
    };

    // INÍCIO
    fetch('dados_loja.php').then(r => r.json()).then(data => {
        document.getElementById('nomeFantasia').innerText = data.nome_fantasia;
        document.getElementById('saldoCredito').innerText = 'Créditos: R$ ' + data.saldo;
        initMap(data.lat, data.lng);
    }).catch(() => initMap());

    vincularCalculos();
    gerenciarTrava(false); // Inicia Offline
});