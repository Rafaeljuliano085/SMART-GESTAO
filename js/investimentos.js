
const CHAVE_INVESTIMENTOS = "smart_gestao_investimentos";

let investimentos = JSON.parse(
    localStorage.getItem(CHAVE_INVESTIMENTOS) || "[]"
);

function salvarInvestimentos() {
    localStorage.setItem(
        CHAVE_INVESTIMENTOS,
        JSON.stringify(investimentos)
    );
}

function moedaInvestimento(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparInvestimento(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

window.renderInvestimentos = function () {
    const area = document.getElementById("module-content");

    if (!area) return;

    const ativos = investimentos.filter(i => i.status === "Ativo");

    const totalAplicado = ativos.reduce(
        (total, i) => total + Number(i.valorAplicado), 0
    );

    const valorAtual = ativos.reduce(
        (total, i) => total + Number(i.valorAtual), 0
    );

    const rendimento = valorAtual - totalAplicado;

    area.innerHTML = `
        <div class="supplier-stats">
            <div class="stat-card">
                <span>Total aplicado</span>
                <h2>${moedaInvestimento(totalAplicado)}</h2>
            </div>

            <div class="stat-card">
                <span>Valor atual</span>
                <h2>${moedaInvestimento(valorAtual)}</h2>
            </div>

            <div class="stat-card">
                <span>Rendimento</span>
                <h2>${moedaInvestimento(rendimento)}</h2>
            </div>

            <div class="stat-card">
                <span>Investimentos ativos</span>
                <h2>${ativos.length}</h2>
            </div>
        </div>

        <div class="panel">
            <h3>Novo investimento</h3>

            <form id="form-investimento" class="supplier-form">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Nome do investimento</label>
                        <input name="nome" required
                            placeholder="Ex.: Reserva financeira">
                    </div>

                    <div class="form-group">
                        <label>Instituição financeira</label>
                        <input name="instituicao" required
                            placeholder="Ex.: Banco">
                    </div>

                    <div class="form-group">
                        <label>Tipo de investimento</label>
                        <select name="tipo" required>
                            <option value="">Selecione</option>
                            <option>Renda fixa</option>
                            <option>Renda variável</option>
                            <option>CDB</option>
                            <option>Tesouro Direto</option>
                            <option>Fundos de investimento</option>
                            <option>Poupança</option>
                            <option>Outro</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Valor aplicado (R$)</label>
                        <input name="valorAplicado" type="number"
                            min="0.01" step="0.01" required>
                    </div>

                    <div class="form-group">
                        <label>Valor atual (R$)</label>
                        <input name="valorAtual" type="number"
                            min="0" step="0.01" required>
                    </div>

                    <div class="form-group">
                        <label>Data da aplicação</label>
                        <input name="dataAplicacao" type="date" required>
                    </div>

                    <div class="form-group">
                        <label>Vencimento (opcional)</label>
                        <input name="vencimento" type="date">
                    </div>

                    <div class="form-group">
                        <label>Responsável</label>
                        <input name="responsavel" required
                            placeholder="Nome do responsável">
                    </div>

                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Registrar investimento
                    </button>
                </div>
            </form>
        </div>

        <div class="panel">
            <div class="panel-header">
                <div>
                    <h3>Investimentos cadastrados</h3>
                    <p>Acompanhe suas aplicações financeiras</p>
                </div>
            </div>

            <input id="pesquisa-investimento"
                class="search-input"
                placeholder="Pesquisar investimento...">

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Investimento</th>
                            <th>Instituição</th>
                            <th>Tipo</th>
                            <th>Aplicado</th>
                            <th>Valor atual</th>
                            <th>Rendimento</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="lista-investimentos"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("form-investimento")
        .addEventListener("submit", cadastrarInvestimento);

    document.getElementById("pesquisa-investimento")
        .addEventListener("input", listarInvestimentos);

    listarInvestimentos();
};

function cadastrarInvestimento(event) {
    event.preventDefault();

    const formulario = event.target;
    const dados = new FormData(formulario);

    const valorAplicado = Number(dados.get("valorAplicado"));
    const valorAtual = Number(dados.get("valorAtual"));

    if (valorAplicado <= 0 || valorAtual < 0) {
        alert("Informe valores válidos.");
        return;
    }

    investimentos.push({
        id: Date.now(),
        nome: dados.get("nome").trim(),
        instituicao: dados.get("instituicao").trim(),
        tipo: dados.get("tipo"),
        valorAplicado,
        valorAtual,
        dataAplicacao: dados.get("dataAplicacao"),
        vencimento: dados.get("vencimento"),
        responsavel: dados.get("responsavel").trim(),
        status: "Ativo"
    });

    salvarInvestimentos();
    window.renderInvestimentos();

    alert("Investimento cadastrado com sucesso!");
}

function listarInvestimentos() {
    const corpo = document.getElementById("lista-investimentos");

    if (!corpo) return;

    const pesquisa = (
        document.getElementById("pesquisa-investimento")?.value || ""
    ).toLowerCase();

    const filtrados = investimentos.filter(i =>
        `${i.nome} ${i.instituicao} ${i.tipo}`
            .toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {
        corpo.innerHTML = `
            <tr>
                <td colspan="8">Nenhum investimento encontrado.</td>
            </tr>
        `;
        return;
    }

    corpo.innerHTML = filtrados.map(i => {
        const rendimento = Number(i.valorAtual) -
            Number(i.valorAplicado);

        return `
            <tr>
                <td>${escaparInvestimento(i.nome)}</td>
                <td>${escaparInvestimento(i.instituicao)}</td>
                <td>${escaparInvestimento(i.tipo)}</td>
                <td>${moedaInvestimento(i.valorAplicado)}</td>
                <td>${moedaInvestimento(i.valorAtual)}</td>
                <td>${moedaInvestimento(rendimento)}</td>
                <td>${i.status}</td>
                <td>
                    ${i.status === "Ativo" ? `
                        <button class="action-button"
                            data-acao="encerrar" data-id="${i.id}">
                            Encerrar
                        </button>
                    ` : ""}
                    <button class="action-button"
                        data-acao="excluir" data-id="${i.id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    corpo.querySelectorAll("button[data-acao]").forEach(botao => {
        botao.addEventListener("click", () => {
            executarAcaoInvestimento(
                Number(botao.dataset.id),
                botao.dataset.acao
            );
        });
    });
}

function executarAcaoInvestimento(id, acao) {
    const investimento = investimentos.find(i => i.id === id);

    if (!investimento) return;

    if (acao === "encerrar") {
        if (!confirm("Deseja encerrar este investimento?")) return;
        investimento.status = "Encerrado";
    }

    if (acao === "excluir") {
        if (!confirm("Deseja excluir este investimento?")) return;

        investimentos = investimentos.filter(i => i.id !== id);
    }

    salvarInvestimentos();
    window.renderInvestimentos();
}
