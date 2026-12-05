
// ==========================================
// SMART GESTÃO - MÓDULO FINANCEIRO
// ==========================================

const CHAVE_FINANCEIRO = "smart_gestao_financeiro";

let lancamentos = JSON.parse(
    localStorage.getItem(CHAVE_FINANCEIRO) || "[]"
);

function salvarFinanceiro() {
    localStorage.setItem(
        CHAVE_FINANCEIRO,
        JSON.stringify(lancamentos)
    );
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparFinanceiro(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function dataAtualISO() {
    const agora = new Date();
    const local = new Date(
        agora.getTime() - agora.getTimezoneOffset() * 60000
    );
    return local.toISOString().slice(0, 10);
}

window.renderFinanceiro = function () {
    const area = document.getElementById("module-content");
    if (!area) return;

    area.innerHTML = `
        <div class="supplier-stats">
            <div class="stat-card">
                <div class="stat-top">Saldo realizado</div>
                <h2 id="fin-saldo">R$ 0,00</h2>
            </div>

            <div class="stat-card">
                <div class="stat-top">A receber</div>
                <h2 id="fin-receber">R$ 0,00</h2>
            </div>

            <div class="stat-card">
                <div class="stat-top">A pagar</div>
                <h2 id="fin-pagar">R$ 0,00</h2>
            </div>

            <div class="stat-card">
                <div class="stat-top">Lançamentos em aberto</div>
                <h2 id="fin-pendentes">0</h2>
            </div>
        </div>

        <div class="panel supplier-form">
            <div class="panel-header">
                <div>
                    <h3>Novo lançamento financeiro</h3>
                    <p>Registre receitas e despesas da empresa.</p>
                </div>
            </div>

            <form id="form-financeiro">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Tipo de lançamento *</label>
                        <select id="fin-tipo" required>
                            <option value="Receber">Conta a receber</option>
                            <option value="Pagar">Conta a pagar</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Descrição *</label>
                        <input id="fin-descricao" required
                            placeholder="Ex.: Pagamento de fornecedor">
                    </div>

                    <div class="form-group">
                        <label>Categoria *</label>
                        <select id="fin-categoria" required>
                            <option value="">Selecione</option>
                            <option>Vendas</option>
                            <option>Serviços</option>
                            <option>Fornecedores</option>
                            <option>Salários</option>
                            <option>Aluguel</option>
                            <option>Impostos</option>
                            <option>Transporte</option>
                            <option>Materiais</option>
                            <option>Administrativo</option>
                            <option>Outros</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Valor (R$) *</label>
                        <input id="fin-valor" type="number"
                            min="0.01" step="0.01" required
                            placeholder="Ex.: 1500.00">
                    </div>

                    <div class="form-group">
                        <label>Data de vencimento *</label>
                        <input id="fin-vencimento" type="date" required>
                    </div>

                    <div class="form-group">
                        <label>Forma de pagamento</label>
                        <select id="fin-forma">
                            <option value="Não definida">Não definida</option>
                            <option>Pix</option>
                            <option>Dinheiro</option>
                            <option>Transferência</option>
                            <option>Boleto</option>
                            <option>Cartão</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Responsável</label>
                        <input id="fin-responsavel"
                            placeholder="Nome do responsável">
                    </div>

                    <div class="form-group">
                        <label>Observações</label>
                        <input id="fin-observacao"
                            placeholder="Informações adicionais">
                    </div>
                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Registrar lançamento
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
                    <h3>Movimentações financeiras</h3>
                    <p>Consulte, filtre e atualize os lançamentos.</p>
                </div>

                <input class="search-input" id="fin-pesquisa"
                    placeholder="Pesquisar lançamento...">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Descrição</th>
                            <th>Tipo</th>
                            <th>Categoria</th>
                            <th>Vencimento</th>
                            <th>Valor</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="fin-tabela"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("form-financeiro")
        .addEventListener("submit", registrarLancamento);

    document.getElementById("fin-pesquisa")
        .addEventListener("input", atualizarFinanceiro);

    document.getElementById("fin-tabela")
        .addEventListener("click", tratarAcaoFinanceira);

    atualizarFinanceiro();
};

function registrarLancamento(event) {
    event.preventDefault();

    const lancamento = {
        id: Date.now(),
        tipo: document.getElementById("fin-tipo").value,
        descricao: document.getElementById("fin-descricao").value.trim(),
        categoria: document.getElementById("fin-categoria").value,
        valor: Number(document.getElementById("fin-valor").value),
        vencimento: document.getElementById("fin-vencimento").value,
        forma: document.getElementById("fin-forma").value,
        responsavel: document.getElementById("fin-responsavel").value.trim(),
        observacao: document.getElementById("fin-observacao").value.trim(),
        status: "Pendente",
        criadoEm: new Date().toISOString()
    };

    if (
        !lancamento.descricao ||
        !lancamento.categoria ||
        !lancamento.vencimento ||
        !Number.isFinite(lancamento.valor) ||
        lancamento.valor <= 0
    ) {
        alert("Confira os campos obrigatórios e o valor.");
        return;
    }

    lancamentos.unshift(lancamento);
    salvarFinanceiro();

    document.getElementById("form-financeiro").reset();

    atualizarFinanceiro();
    alert("Lançamento registrado com sucesso!");
}

function atualizarFinanceiro() {
    const tabela = document.getElementById("fin-tabela");
    if (!tabela) return;

    const hoje = dataAtualISO();

    const receber = lancamentos
        .filter(l => l.tipo === "Receber" && l.status === "Pendente")
        .reduce((soma, l) => soma + l.valor, 0);

    const pagar = lancamentos
        .filter(l => l.tipo === "Pagar" && l.status === "Pendente")
        .reduce((soma, l) => soma + l.valor, 0);

    const entradasRealizadas = lancamentos
        .filter(l => l.tipo === "Receber" && l.status === "Concluído")
        .reduce((soma, l) => soma + l.valor, 0);

    const saidasRealizadas = lancamentos
        .filter(l => l.tipo === "Pagar" && l.status === "Concluído")
        .reduce((soma, l) => soma + l.valor, 0);

    document.getElementById("fin-saldo").textContent =
        formatarMoeda(entradasRealizadas - saidasRealizadas);

    document.getElementById("fin-receber").textContent =
        formatarMoeda(receber);

    document.getElementById("fin-pagar").textContent =
        formatarMoeda(pagar);

    document.getElementById("fin-pendentes").textContent =
        lancamentos.filter(l => l.status === "Pendente").length;

    const pesquisa = document.getElementById("fin-pesquisa")
        .value.toLowerCase();

    const filtrados = lancamentos.filter(l =>
        l.descricao.toLowerCase().includes(pesquisa) ||
        l.categoria.toLowerCase().includes(pesquisa) ||
        l.tipo.toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {
        tabela.innerHTML = `
            <tr>
                <td colspan="7">Nenhum lançamento encontrado.</td>
            </tr>
        `;
        return;
    }

    tabela.innerHTML = filtrados.map(l => {
        const vencido =
            l.status === "Pendente" && l.vencimento < hoje;

        const status = vencido ? "Atrasado" : l.status;

        return `
            <tr>
                <td>${escaparFinanceiro(l.descricao)}</td>
                <td>${l.tipo === "Receber" ? "Receita" : "Despesa"}</td>
                <td>${escaparFinanceiro(l.categoria)}</td>
                <td>${l.vencimento.split("-").reverse().join("/")}</td>
                <td>${formatarMoeda(l.valor)}</td>
                <td>
                    <span class="badge ${
                        status === "Concluído" ? "success" :
                        status === "Atrasado" ? "pending" : ""
                    }">
                        ${status}
                    </span>
                </td>
                <td>
                    ${
                        l.status === "Pendente" ? `
                            <button class="action-button edit"
                                data-acao="concluir" data-id="${l.id}">
                                ${l.tipo === "Pagar" ? "Pagar" : "Receber"}
                            </button>
                        ` : ""
                    }
                    <button class="action-button delete"
                        data-acao="excluir" data-id="${l.id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function tratarAcaoFinanceira(event) {
    const botao = event.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const lancamento = lancamentos.find(l => l.id === id);
    if (!lancamento) return;

    if (botao.dataset.acao === "concluir") {
        const acao = lancamento.tipo === "Pagar" ? "confirmar o pagamento" : "confirmar o recebimento";

        if (!confirm(`Deseja ${acao} deste lançamento?`)) return;

        lancamento.status = "Concluído";
        lancamento.concluidoEm = new Date().toISOString();
    }

    if (botao.dataset.acao === "excluir") {
        if (!confirm("Deseja excluir este lançamento?")) return;

        lancamentos = lancamentos.filter(l => l.id !== id);
    }

    salvarFinanceiro();
    atualizarFinanceiro();
}
