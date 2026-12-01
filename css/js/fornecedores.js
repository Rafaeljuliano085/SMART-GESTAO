
// ===========================================
// SMART GESTÃO - MÓDULO DE FORNECEDORES
// ===========================================

const CHAVE_FORNECEDORES = "smart_gestao_fornecedores";

let fornecedores = JSON.parse(
    localStorage.getItem(CHAVE_FORNECEDORES) || "[]"
);

let fornecedorEditando = null;

// SALVAR DADOS

function salvarFornecedores() {
    localStorage.setItem(
        CHAVE_FORNECEDORES,
        JSON.stringify(fornecedores)
    );
}

// PROTEGER TEXTOS EXIBIDOS NA TELA

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

// ABRIR MÓDULO

window.renderFornecedores = function() {
    fornecedorEditando = null;

    document.getElementById("module-content").innerHTML = `
        <div class="supplier-stats">

            <div class="stat-card">
                <div class="stat-top">Total de fornecedores</div>
                <h2 id="total-fornecedores">0</h2>
            </div>

            <div class="stat-card">
                <div class="stat-top">Fornecedores ativos</div>
                <h2 id="ativos-fornecedores">0</h2>
            </div>

            <div class="stat-card">
                <div class="stat-top">Fornecedores inativos</div>
                <h2 id="inativos-fornecedores">0</h2>
            </div>

        </div>

        <div class="panel">

            <div class="panel-header">
                <div>
                    <h3>Cadastro de fornecedores</h3>
                    <p>Gerencie os parceiros comerciais da empresa.</p>
                </div>
            </div>

            <form id="form-fornecedor" class="supplier-form">

                <div class="form-grid">

                    <div class="form-group full">
                        <label>Nome / Razão social *</label>
                        <input id="nome-fornecedor" required
                            maxlength="150"
                            placeholder="Digite o nome do fornecedor">
                    </div>

                    <div class="form-group">
                        <label>CNPJ *</label>
                        <input id="cnpj-fornecedor" required
                            maxlength="18"
                            placeholder="00.000.000/0000-00">
                    </div>

                    <div class="form-group">
                        <label>Telefone</label>
                        <input id="telefone-fornecedor"
                            maxlength="20"
                            placeholder="(00) 00000-0000">
                    </div>

                    <div class="form-group">
                        <label>E-mail</label>
                        <input id="email-fornecedor" type="email"
                            maxlength="150"
                            placeholder="fornecedor@email.com">
                    </div>

                    <div class="form-group">
                        <label>Categoria</label>
                        <select id="categoria-fornecedor">
                            <option value="">Selecione</option>
                            <option>Materiais</option>
                            <option>Serviços</option>
                            <option>Equipamentos</option>
                            <option>Tecnologia</option>
                            <option>Transporte</option>
                            <option>Outros</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Cidade</label>
                        <input id="cidade-fornecedor"
                            maxlength="100"
                            placeholder="Cidade">
                    </div>

                    <div class="form-group">
                        <label>Estado</label>
                        <select id="estado-fornecedor">
                            <option value="">Selecione</option>
                            <option>AC</option><option>AL</option>
                            <option>AP</option><option>AM</option>
                            <option>BA</option><option>CE</option>
                            <option>DF</option><option>ES</option>
                            <option>GO</option><option>MA</option>
                            <option>MT</option><option>MS</option>
                            <option>MG</option><option>PA</option>
                            <option>PB</option><option>PR</option>
                            <option>PE</option><option>PI</option>
                            <option>RJ</option><option>RN</option>
                            <option>RS</option><option>RO</option>
                            <option>RR</option><option>SC</option>
                            <option>SP</option><option>SE</option>
                            <option>TO</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Status</label>
                        <select id="status-fornecedor">
                            <option value="Ativo">Ativo</option>
                            <option value="Inativo">Inativo</option>
                        </select>
                    </div>

                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Salvar fornecedor
                    </button>

                    <button type="button" id="cancelar-edicao"
                        class="secondary-button">
                        Limpar
                    </button>
                </div>

            </form>

        </div>

        <div class="panel">

            <div class="panel-header supplier-header">
                <div>
                    <h3>Fornecedores cadastrados</h3>
                    <p>Consulte e gerencie seus fornecedores.</p>
                </div>

                <input type="search" id="pesquisa-fornecedor"
                    class="search-input"
                    placeholder="Pesquisar fornecedor...">
            </div>

            <div class="table-wrapper">

                <table>
                    <thead>
                        <tr>
                            <th>Fornecedor</th>
                            <th>CNPJ</th>
                            <th>Categoria</th>
                            <th>Telefone</th>
                            <th>Cidade</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>

                    <tbody id="lista-fornecedores"></tbody>
                </table>

                <p id="sem-fornecedores" class="empty-message"
                    hidden>Nenhum fornecedor cadastrado.</p>

            </div>
        </div>
    `;

    document.getElementById("form-fornecedor")
        .addEventListener("submit", cadastrarFornecedor);

    document.getElementById("cancelar-edicao")
        .addEventListener("click", limparFormulario);

    document.getElementById("pesquisa-fornecedor")
        .addEventListener("input", atualizarTabela);

    document.getElementById("lista-fornecedores")
        .addEventListener("click", tratarAcoes);

    atualizarTabela();
};

// CADASTRAR E EDITAR

function cadastrarFornecedor(event) {
    event.preventDefault();

    const cnpj = document.getElementById("cnpj-fornecedor")
        .value.trim();

    const cnpjLimpo = cnpj.replace(/\D/g, "");

    if (cnpjLimpo.length !== 14) {
        alert("Informe um CNPJ com 14 números.");
        return;
    }

    const fornecedor = {
        id: fornecedorEditando || crypto.randomUUID(),

        nome: document.getElementById("nome-fornecedor")
            .value.trim(),

        cnpj: cnpjLimpo,

        telefone: document.getElementById("telefone-fornecedor")
            .value.trim(),

        email: document.getElementById("email-fornecedor")
            .value.trim(),

        categoria: document.getElementById("categoria-fornecedor")
            .value,

        cidade: document.getElementById("cidade-fornecedor")
            .value.trim(),

        estado: document.getElementById("estado-fornecedor")
            .value,

        status: document.getElementById("status-fornecedor")
            .value
    };

    const duplicado = fornecedores.some(item =>
        item.cnpj === fornecedor.cnpj &&
        item.id !== fornecedorEditando
    );

    if (duplicado) {
        alert("Este CNPJ já está cadastrado.");
        return;
    }

    if (fornecedorEditando) {
        fornecedores = fornecedores.map(item =>
            item.id === fornecedorEditando ? fornecedor : item
        );

        alert("Fornecedor atualizado com sucesso!");

    } else {

        fornecedores.push(fornecedor);

        alert("Fornecedor cadastrado com sucesso!");
    }

    salvarFornecedores();
    limparFormulario();
    atualizarTabela();
}

// ATUALIZAR TABELA E INDICADORES

function atualizarTabela() {

    const pesquisa = document.getElementById("pesquisa-fornecedor")
        ?.value.toLowerCase() || "";

    const tbody = document.getElementById("lista-fornecedores");

    if (!tbody) return;

    const filtrados = fornecedores.filter(item =>
        item.nome.toLowerCase().includes(pesquisa) ||
        item.cnpj.includes(pesquisa.replace(/\D/g, ""))
    );

    document.getElementById("total-fornecedores").textContent =
        fornecedores.length;

    document.getElementById("ativos-fornecedores").textContent =
        fornecedores.filter(item => item.status === "Ativo").length;

    document.getElementById("inativos-fornecedores").textContent =
        fornecedores.filter(item => item.status === "Inativo").length;

    document.getElementById("sem-fornecedores").hidden =
        filtrados.length > 0;

    tbody.innerHTML = filtrados.map(item => `

        <tr>
            <td>${escaparHTML(item.nome)}</td>

            <td>${escaparHTML(formatarCNPJ(item.cnpj))}</td>

            <td>${escaparHTML(item.categoria || "-")}</td>

            <td>${escaparHTML(item.telefone || "-")}</td>

            <td>${escaparHTML(
                [item.cidade, item.estado].filter(Boolean).join(" / ") || "-"
            )}</td>

            <td>
                <span class="badge ${
                    item.status === "Ativo" ? "success" : "pending"
                }">
                    ${escaparHTML(item.status)}
                </span>
            </td>

            <td>
                <button class="action-button edit"
                    data-action="editar" data-id="${escaparHTML(item.id)}">
                    Editar
                </button>

                <button class="action-button delete"
                    data-action="excluir" data-id="${escaparHTML(item.id)}">
                    Excluir
                </button>
            </td>
        </tr>

    `).join("");
}

// FORMATAR CNPJ

function formatarCNPJ(cnpj) {
    return cnpj.replace(
        /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
        "$1.$2.$3/$4-$5"
    );
}

// AÇÕES DA TABELA

function tratarAcoes(event) {

    const botao = event.target.closest("button[data-action]");

    if (!botao) return;

    const id = botao.dataset.id;
    const acao = botao.dataset.action;

    if (acao === "editar") {
        editarFornecedor(id);
    }

    if (acao === "excluir") {
        excluirFornecedor(id);
    }
}

// EDITAR

function editarFornecedor(id) {

    const item = fornecedores.find(f => f.id === id);

    if (!item) return;

    fornecedorEditando = id;

    document.getElementById("nome-fornecedor").value = item.nome;
    document.getElementById("cnpj-fornecedor").value = formatarCNPJ(item.cnpj);
    document.getElementById("telefone-fornecedor").value = item.telefone;
    document.getElementById("email-fornecedor").value = item.email;
    document.getElementById("categoria-fornecedor").value = item.categoria;
    document.getElementById("cidade-fornecedor").value = item.cidade;
    document.getElementById("estado-fornecedor").value = item.estado;
    document.getElementById("status-fornecedor").value = item.status;

    document.querySelector("#form-fornecedor button[type=submit]")
        .textContent = "Atualizar fornecedor";

    document.getElementById("form-fornecedor")
        .scrollIntoView({ behavior: "smooth" });
}

// EXCLUIR

function excluirFornecedor(id) {

    const item = fornecedores.find(f => f.id === id);

    if (!item) return;

    if (!confirm(`Deseja excluir o fornecedor ${item.nome}?`)) {
        return;
    }

    fornecedores = fornecedores.filter(f => f.id !== id);

    salvarFornecedores();
    atualizarTabela();

    alert("Fornecedor excluído com sucesso!");
}

// LIMPAR FORMULÁRIO

function limparFormulario() {

    fornecedorEditando = null;

    document.getElementById("form-fornecedor").reset();

    document.querySelector("#form-fornecedor button[type=submit]")
        .textContent = "Salvar fornecedor";
}
