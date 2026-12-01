
// ==========================================
// SMART GESTÃO - MÓDULO DE COMPRAS
// ==========================================

const CHAVE_COMPRAS = "smart_gestao_compras";

let solicitacoes = JSON.parse(
    localStorage.getItem(CHAVE_COMPRAS) || "[]"
);

function salvarCompras() {
    localStorage.setItem(CHAVE_COMPRAS, JSON.stringify(solicitacoes));
}

function dinheiro(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparCompra(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

window.renderCompras = function () {
    const area = document.getElementById("module-content");
    if (!area) return;

    area.innerHTML = `
        <div class="supplier-stats">
            <div class="stat-card">
                <div class="stat-top">Total de solicitações</div>
                <h2 id="compras-total">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-top">Aguardando aprovação</div>
                <h2 id="compras-pendentes">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-top">Aprovadas</div>
                <h2 id="compras-aprovadas">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-top">Valor solicitado</div>
                <h2 id="compras-valor">R$ 0,00</h2>
            </div>
        </div>

        <div class="panel supplier-form">
            <div class="panel-header">
                <div>
                    <h3>Nova solicitação de compra</h3>
                    <p>Informe os dados do produto ou serviço solicitado.</p>
                </div>
            </div>

            <form id="form-compra">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Solicitante *</label>
                        <input id="compra-solicitante" required
                            placeholder="Nome do solicitante">
                    </div>

                    <div class="form-group">
                        <label>Setor *</label>
                        <input id="compra-setor" required
                            placeholder="Ex.: Administrativo">
                    </div>

                    <div class="form-group">
                        <label>Produto ou serviço *</label>
                        <input id="compra-produto" required
                            placeholder="O que precisa comprar?">
                    </div>

                    <div class="form-group">
                        <label>Quantidade *</label>
                        <input id="compra-quantidade" type="number"
                            min="1" step="1" required placeholder="Ex.: 10">
                    </div>

                    <div class="form-group">
                        <label>Valor estimado (R$) *</label>
                        <input id="compra-valor" type="number"
                            min="0.01" step="0.01" required
                            placeholder="Ex.: 1500,00">
                    </div>

                    <div class="form-group">
                        <label>Prioridade</label>
                        <select id="compra-prioridade">
                            <option value="Normal">Normal</option>
                            <option value="Alta">Alta</option>
                            <option value="Urgente">Urgente</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Data da necessidade *</label>
                        <input id="compra-data" type="date" required>
                    </div>

                    <div class="form-group">
                        <label>Justificativa</label>
                        <input id="compra-justificativa"
                            placeholder="Motivo da solicitação">
                    </div>
                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Registrar solicitação
                    </button>
                    <button type="reset" class="secondary-button">
                        Limpar
                    </button>
                </div>
            </form>
        </div>

        <div class="panel">
            <div class="panel-header supplier-header">
                <div>
                    <h3>Solicitações de compra</h3>
                    <p>Acompanhe e gerencie os pedidos.</p>
                </div>
                <input class="search-input" id="pesquisar-compra"
                    placeholder="Pesquisar solicitação...">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Nº</th>
                            <th>Produto / Serviço</th>
                            <th>Solicitante</th>
                            <th>Setor</th>
                            <th>Quantidade</th>
                            <th>Valor estimado</th>
                            <th>Prioridade</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="tabela-compras"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("form-compra")
        .addEventListener("submit", registrarCompra);

    document.getElementById("pesquisar-compra")
        .addEventListener("input", atualizarCompras);

    document.getElementById("tabela-compras")
        .addEventListener("click", acaoCompra);

    atualizarCompras();
};

function registrarCompra(event) {
    event.preventDefault();

    const compra = {
        id: Date.now(),
        solicitante: document.getElementById("compra-solicitante").value.trim(),
        setor: document.getElementById("compra-setor").value.trim(),
        produto: document.getElementById("compra-produto").value.trim(),
        quantidade: Number(document.getElementById("compra-quantidade").value),
        valor: Number(document.getElementById("compra-valor").value),
        prioridade: document.getElementById("compra-prioridade").value,
        data: document.getElementById("compra-data").value,
        justificativa: document.getElementById("compra-justificativa").value.trim(),
        status: "Pendente",
        criadoEm: new Date().toISOString()
    };

    if (
        !compra.solicitante ||
        !compra.setor ||
        !compra.produto ||
        compra.quantidade <= 0 ||
        compra.valor <= 0 ||
        !compra.data
    ) {
        alert("Confira os campos obrigatórios.");
        return;
    }

    solicitacoes.unshift(compra);
    salvarCompras();

    document.getElementById("form-compra").reset();

    atualizarCompras();
    alert("Solicitação registrada com sucesso!");
}

function atualizarCompras() {
    const tabela = document.getElementById("tabela-compras");
    if (!tabela) return;

    const pesquisa = document.getElementById("pesquisar-compra")
        .value.toLowerCase();

    const filtradas = solicitacoes.filter(compra =>
        compra.produto.toLowerCase().includes(pesquisa) ||
        compra.solicitante.toLowerCase().includes(pesquisa) ||
        compra.setor.toLowerCase().includes(pesquisa) ||
        String(compra.id).includes(pesquisa)
    );

    document.getElementById("compras-total").textContent =
        solicitacoes.length;

    document.getElementById("compras-pendentes").textContent =
        solicitacoes.filter(c => c.status === "Pendente").length;

    document.getElementById("compras-aprovadas").textContent =
        solicitacoes.filter(c => c.status === "Aprovada").length;

    document.getElementById("compras-valor").textContent =
        dinheiro(solicitacoes.reduce((total, c) => total + c.valor, 0));

    if (filtradas.length === 0) {
        tabela.innerHTML = `
            <tr>
                <td colspan="9">Nenhuma solicitação encontrada.</td>
            </tr>
        `;
        return;
    }

    tabela.innerHTML = filtradas.map(c => `
        <tr>
            <td>#${c.id.toString().slice(-6)}</td>
            <td>${escaparCompra(c.produto)}</td>
            <td>${escaparCompra(c.solicitante)}</td>
            <td>${escaparCompra(c.setor)}</td>
            <td>${c.quantidade}</td>
            <td>${dinheiro(c.valor)}</td>
            <td>${escaparCompra(c.prioridade)}</td>
            <td>
                <span class="badge ${
                    c.status === "Aprovada" ? "success" :
                    c.status === "Reprovada" ? "pending" : ""
                }">
                    ${escaparCompra(c.status)}
                </span>
            </td>
            <td>
                ${
                    c.status === "Pendente" ? `
                        <button class="action-button edit"
                            data-acao="aprovar" data-id="${c.id}">
                            Aprovar
                        </button>
                        <button class="action-button delete"
                            data-acao="reprovar" data-id="${c.id}">
                            Reprovar
                        </button>
                    ` : ""
                }
                <button class="action-button delete"
                    data-acao="excluir" data-id="${c.id}">
                    Excluir
                </button>
            </td>
        </tr>
    `).join("");
}

function acaoCompra(event) {
    const botao = event.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const compra = solicitacoes.find(c => c.id === id);
    if (!compra) return;

    const acao = botao.dataset.acao;

    if (acao === "aprovar" || acao === "reprovar") {
        const novoStatus = acao === "aprovar" ? "Aprovada" : "Reprovada";

        if (!confirm(`Deseja ${novoStatus.toLowerCase()} esta solicitação?`)) {
            return;
        }

        compra.status = novoStatus;
    }

    if (acao === "excluir") {
        if (!confirm("Deseja excluir esta solicitação?")) return;

        solicitacoes = solicitacoes.filter(c => c.id !== id);
    }

    salvarCompras();
    atualizarCompras();
}
