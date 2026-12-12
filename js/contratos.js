
const CHAVE_CONTRATOS = "smart_gestao_contratos";

let contratos = JSON.parse(
    localStorage.getItem(CHAVE_CONTRATOS) || "[]"
);

function salvarContratos() {
    localStorage.setItem(
        CHAVE_CONTRATOS,
        JSON.stringify(contratos)
    );
}

function moedaContrato(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparContrato(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

function dataContrato(data) {
    if (!data) return "-";

    const partes = data.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function diasAteVencimento(data) {
    if (!data) return null;

    const [ano, mes, dia] = data.split("-").map(Number);
    const vencimento = new Date(ano, mes - 1, dia);
    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);

    return Math.ceil(
        (vencimento - hoje) / (1000 * 60 * 60 * 24)
    );
}

function statusContrato(contrato) {
    if (contrato.status === "Encerrado") return "Encerrado";

    const dias = diasAteVencimento(contrato.vencimento);

    if (dias !== null && dias < 0) return "Vencido";

    return "Ativo";
}

window.renderContratos = function () {
    const area = document.getElementById("module-content");

    if (!area) return;

    const ativos = contratos.filter(
        c => statusContrato(c) === "Ativo"
    );

    const vencidos = contratos.filter(
        c => statusContrato(c) === "Vencido"
    );

    const encerrados = contratos.filter(
        c => statusContrato(c) === "Encerrado"
    );

    const valorTotal = contratos
        .filter(c => statusContrato(c) !== "Encerrado")
        .reduce((total, c) => total + Number(c.valor), 0);

    const proximosVencimentos = contratos.filter(c => {
        const dias = diasAteVencimento(c.vencimento);

        return statusContrato(c) === "Ativo" &&
            dias !== null && dias >= 0 && dias <= 30;
    }).length;

    area.innerHTML = `
        <div class="supplier-stats">
            <div class="stat-card">
                <span>Valor dos contratos vigentes</span>
                <h2>${moedaContrato(valorTotal)}</h2>
            </div>

            <div class="stat-card">
                <span>Contratos ativos</span>
                <h2>${ativos.length}</h2>
            </div>

            <div class="stat-card">
                <span>Próximos do vencimento</span>
                <h2>${proximosVencimentos}</h2>
            </div>

            <div class="stat-card">
                <span>Contratos vencidos</span>
                <h2>${vencidos.length}</h2>
            </div>
        </div>

        <div class="panel">
            <h3>Cadastrar novo contrato</h3>

            <form id="form-contrato" class="supplier-form">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Número do contrato</label>
                        <input name="numero" required
                            placeholder="Ex.: CT-001/2026">
                    </div>

                    <div class="form-group">
                        <label>Objeto do contrato</label>
                        <input name="objeto" required
                            placeholder="Descrição do serviço ou fornecimento">
                    </div>

                    <div class="form-group">
                        <label>Fornecedor / Contratada</label>
                        <input name="fornecedor" required
                            placeholder="Nome da empresa">
                    </div>

                    <div class="form-group">
                        <label>Valor contratado (R$)</label>
                        <input name="valor" type="number"
                            min="0.01" step="0.01" required>
                    </div>

                    <div class="form-group">
                        <label>Data de início</label>
                        <input name="inicio" type="date" required>
                    </div>

                    <div class="form-group">
                        <label>Data de vencimento</label>
                        <input name="vencimento" type="date" required>
                    </div>

                    <div class="form-group">
                        <label>Responsável</label>
                        <input name="responsavel" required
                            placeholder="Responsável pelo contrato">
                    </div>

                    <div class="form-group">
                        <label>Setor</label>
                        <input name="setor" required
                            placeholder="Ex.: Administrativo">
                    </div>

                    <div class="form-group">
                        <label>Status inicial</label>
                        <select name="status" required>
                            <option value="Ativo">Ativo</option>
                            <option value="Encerrado">Encerrado</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Observações</label>
                        <input name="observacao"
                            placeholder="Informações adicionais">
                    </div>

                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Cadastrar contrato
                    </button>
                </div>
            </form>
        </div>

        <div class="panel">
            <div class="panel-header">
                <div>
                    <h3>Contratos cadastrados</h3>
                    <p>Controle de fornecedores, valores e vencimentos.</p>
                </div>
            </div>

            <input id="pesquisa-contrato"
                class="search-input"
                placeholder="Pesquisar contrato, fornecedor ou setor...">

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Número</th>
                            <th>Objeto</th>
                            <th>Fornecedor</th>
                            <th>Valor</th>
                            <th>Início</th>
                            <th>Vencimento</th>
                            <th>Responsável</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="lista-contratos"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("form-contrato")
        .addEventListener("submit", cadastrarContrato);

    document.getElementById("pesquisa-contrato")
        .addEventListener("input", listarContratos);

    listarContratos();
};

function cadastrarContrato(event) {
    event.preventDefault();

    const dados = new FormData(event.target);

    const inicio = dados.get("inicio");
    const vencimento = dados.get("vencimento");
    const valor = Number(dados.get("valor"));

    if (valor <= 0) {
        alert("Informe um valor válido para o contrato.");
        return;
    }

    if (vencimento < inicio) {
        alert("O vencimento não pode ser anterior à data de início.");
        return;
    }

    const numero = dados.get("numero").trim();

    if (contratos.some(c => c.numero.toLowerCase() === numero.toLowerCase())) {
        alert("Já existe um contrato cadastrado com esse número.");
        return;
    }

    contratos.push({
        id: Date.now(),
        numero,
        objeto: dados.get("objeto").trim(),
        fornecedor: dados.get("fornecedor").trim(),
        valor,
        inicio,
        vencimento,
        responsavel: dados.get("responsavel").trim(),
        setor: dados.get("setor").trim(),
        status: dados.get("status"),
        observacao: dados.get("observacao").trim()
    });

    salvarContratos();
    window.renderContratos();

    alert("Contrato cadastrado com sucesso!");
}

function listarContratos() {
    const corpo = document.getElementById("lista-contratos");

    if (!corpo) return;

    const pesquisa = (
        document.getElementById("pesquisa-contrato")?.value || ""
    ).toLowerCase();

    const filtrados = contratos.filter(c =>
        `${c.numero} ${c.objeto} ${c.fornecedor} ${c.setor} ${c.responsavel}`
            .toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {
        corpo.innerHTML = `
            <tr>
                <td colspan="9">Nenhum contrato encontrado.</td>
            </tr>
        `;
        return;
    }

    corpo.innerHTML = filtrados.map(c => {
        const status = statusContrato(c);
        const dias = diasAteVencimento(c.vencimento);

        let alerta = "";

        if (status === "Vencido") {
            alerta = " (Vencido)";
        } else if (status === "Ativo" && dias <= 30) {
            alerta = " (Vence em breve)";
        }

        return `
            <tr>
                <td>${escaparContrato(c.numero)}</td>
                <td>${escaparContrato(c.objeto)}</td>
                <td>${escaparContrato(c.fornecedor)}</td>
                <td>${moedaContrato(c.valor)}</td>
                <td>${dataContrato(c.inicio)}</td>
                <td>${dataContrato(c.vencimento)}${alerta}</td>
                <td>${escaparContrato(c.responsavel)}</td>
                <td>${status}</td>
                <td>
                    ${status !== "Encerrado" ? `
                        <button class="action-button"
                            data-acao="encerrar" data-id="${c.id}">
                            Encerrar
                        </button>
                    ` : ""}

                    <button class="action-button"
                        data-acao="excluir" data-id="${c.id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    corpo.querySelectorAll("button[data-acao]").forEach(botao => {
        botao.addEventListener("click", () => {
            executarAcaoContrato(
                Number(botao.dataset.id),
                botao.dataset.acao
            );
        });
    });
}

function executarAcaoContrato(id, acao) {
    const contrato = contratos.find(c => c.id === id);

    if (!contrato) return;

    if (acao === "encerrar") {
        if (!confirm("Deseja encerrar este contrato?")) return;

        contrato.status = "Encerrado";
    }

    if (acao === "excluir") {
        if (!confirm("Deseja excluir este contrato?")) return;

        contratos = contratos.filter(c => c.id !== id);
    }

    salvarContratos();
    window.renderContratos();
}
