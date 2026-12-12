
const CHAVE_ECONOMIA = "smart_gestao_economia";

let economias = JSON.parse(
    localStorage.getItem(CHAVE_ECONOMIA) || "[]"
);

function salvarEconomias() {
    localStorage.setItem(
        CHAVE_ECONOMIA,
        JSON.stringify(economias)
    );
}

function moedaEconomia(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparEconomia(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

window.renderEconomia = function () {
    const area = document.getElementById("module-content");

    if (!area) return;

    const custoAnterior = economias.reduce(
        (total, item) => total + Number(item.custoAnterior), 0
    );

    const custoAtual = economias.reduce(
        (total, item) => total + Number(item.custoAtual), 0
    );

    const economiaTotal = custoAnterior - custoAtual;

    const concluidas = economias.filter(
        item => item.status === "Concluída"
    ).length;

    area.innerHTML = `
        <div class="supplier-stats">
            <div class="stat-card">
                <span>Custo anterior total</span>
                <h2>${moedaEconomia(custoAnterior)}</h2>
            </div>

            <div class="stat-card">
                <span>Custo atual total</span>
                <h2>${moedaEconomia(custoAtual)}</h2>
            </div>

            <div class="stat-card">
                <span>Economia calculada</span>
                <h2>${moedaEconomia(economiaTotal)}</h2>
            </div>

            <div class="stat-card">
                <span>Iniciativas concluídas</span>
                <h2>${concluidas}</h2>
            </div>
        </div>

        <div class="panel">
            <h3>Registrar oportunidade de economia</h3>

            <form id="form-economia" class="supplier-form">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Descrição da oportunidade</label>
                        <input name="descricao" required
                            placeholder="Ex.: Redução de gastos com energia">
                    </div>

                    <div class="form-group">
                        <label>Categoria</label>
                        <select name="categoria" required>
                            <option value="">Selecione</option>
                            <option>Energia elétrica</option>
                            <option>Água</option>
                            <option>Materiais</option>
                            <option>Compras</option>
                            <option>Transporte</option>
                            <option>Fornecedores</option>
                            <option>Serviços</option>
                            <option>Outros</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Setor responsável</label>
                        <input name="setor" required
                            placeholder="Ex.: Administrativo">
                    </div>

                    <div class="form-group">
                        <label>Custo anterior (R$)</label>
                        <input name="custoAnterior" type="number"
                            min="0" step="0.01" required>
                    </div>

                    <div class="form-group">
                        <label>Custo atual ou previsto (R$)</label>
                        <input name="custoAtual" type="number"
                            min="0" step="0.01" required>
                    </div>

                    <div class="form-group">
                        <label>Data do registro</label>
                        <input name="data" type="date" required>
                    </div>

                    <div class="form-group">
                        <label>Responsável</label>
                        <input name="responsavel" required
                            placeholder="Nome do responsável">
                    </div>

                    <div class="form-group">
                        <label>Status</label>
                        <select name="status" required>
                            <option value="Em andamento">Em andamento</option>
                            <option value="Concluída">Concluída</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Observações</label>
                        <input name="observacao"
                            placeholder="Detalhes adicionais">
                    </div>

                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Registrar economia
                    </button>
                </div>
            </form>
        </div>

        <div class="panel">
            <div class="panel-header">
                <div>
                    <h3>Controle de economia</h3>
                    <p>Acompanhe os custos e as oportunidades registradas.</p>
                </div>
            </div>

            <input id="pesquisa-economia"
                class="search-input"
                placeholder="Pesquisar por descrição, setor ou categoria...">

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Descrição</th>
                            <th>Categoria</th>
                            <th>Setor</th>
                            <th>Custo anterior</th>
                            <th>Custo atual</th>
                            <th>Economia</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="lista-economia"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("form-economia")
        .addEventListener("submit", cadastrarEconomia);

    document.getElementById("pesquisa-economia")
        .addEventListener("input", listarEconomias);

    listarEconomias();
};

function cadastrarEconomia(event) {
    event.preventDefault();

    const dados = new FormData(event.target);

    const custoAnterior = Number(dados.get("custoAnterior"));
    const custoAtual = Number(dados.get("custoAtual"));

    if (custoAnterior < 0 || custoAtual < 0) {
        alert("Informe valores válidos.");
        return;
    }

    economias.push({
        id: Date.now(),
        descricao: dados.get("descricao").trim(),
        categoria: dados.get("categoria"),
        setor: dados.get("setor").trim(),
        custoAnterior,
        custoAtual,
        data: dados.get("data"),
        responsavel: dados.get("responsavel").trim(),
        status: dados.get("status"),
        observacao: dados.get("observacao").trim()
    });

    salvarEconomias();
    window.renderEconomia();

    alert("Registro de economia cadastrado com sucesso!");
}

function listarEconomias() {
    const corpo = document.getElementById("lista-economia");

    if (!corpo) return;

    const pesquisa = (
        document.getElementById("pesquisa-economia")?.value || ""
    ).toLowerCase();

    const filtrados = economias.filter(item =>
        `${item.descricao} ${item.categoria} ${item.setor} ${item.responsavel}`
            .toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {
        corpo.innerHTML = `
            <tr>
                <td colspan="8">Nenhuma oportunidade encontrada.</td>
            </tr>
        `;
        return;
    }

    corpo.innerHTML = filtrados.map(item => {
        const economia = Number(item.custoAnterior) -
            Number(item.custoAtual);

        return `
            <tr>
                <td>${escaparEconomia(item.descricao)}</td>
                <td>${escaparEconomia(item.categoria)}</td>
                <td>${escaparEconomia(item.setor)}</td>
                <td>${moedaEconomia(item.custoAnterior)}</td>
                <td>${moedaEconomia(item.custoAtual)}</td>
                <td>${moedaEconomia(economia)}</td>
                <td>${escaparEconomia(item.status)}</td>
                <td>
                    ${item.status === "Em andamento" ? `
                        <button class="action-button"
                            data-acao="concluir" data-id="${item.id}">
                            Concluir
                        </button>
                    ` : ""}

                    <button class="action-button"
                        data-acao="excluir" data-id="${item.id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    corpo.querySelectorAll("button[data-acao]").forEach(botao => {
        botao.addEventListener("click", () => {
            executarAcaoEconomia(
                Number(botao.dataset.id),
                botao.dataset.acao
            );
        });
    });
}

function executarAcaoEconomia(id, acao) {
    const item = economias.find(registro => registro.id === id);

    if (!item) return;

    if (acao === "concluir") {
        if (!confirm("Deseja marcar esta iniciativa como concluída?")) {
            return;
        }

        item.status = "Concluída";
    }

    if (acao === "excluir") {
        if (!confirm("Deseja excluir este registro?")) return;

        economias = economias.filter(registro => registro.id !== id);
    }

    salvarEconomias();
    window.renderEconomia();
}
