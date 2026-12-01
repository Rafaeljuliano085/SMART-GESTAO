
// ==========================================
// SMART GESTÃO - MÓDULO DE FORNECEDORES
// ==========================================

const CHAVE_FORNECEDORES = "smart_gestao_fornecedores";

let fornecedores = JSON.parse(
    localStorage.getItem(CHAVE_FORNECEDORES) || "[]"
);

let fornecedorEditando = null;

function salvarDados() {
    localStorage.setItem(
        CHAVE_FORNECEDORES,
        JSON.stringify(fornecedores)
    );
}

function escaparHTML(valor) {
    return String(valor || "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

window.renderFornecedores = function () {
    const area = document.getElementById("module-content");

    area.innerHTML = `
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

        <div class="panel supplier-form">
            <div class="panel-header">
                <div>
                    <h3 id="titulo-formulario">Cadastrar fornecedor</h3>
                    <p>Preencha os dados do parceiro comercial.</p>
                </div>
            </div>

            <form id="form-fornecedor">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Nome / Razão social *</label>
                        <input id="fornecedor-nome" required
                            placeholder="Nome da empresa">
                    </div>

                    <div class="form-group">
                        <label>CNPJ *</label>
                        <input id="fornecedor-cnpj" required
                            placeholder="00.000.000/0000-00">
                    </div>

                    <div class="form-group">
                        <label>Telefone</label>
                        <input id="fornecedor-telefone"
                            placeholder="(00) 00000-0000">
                    </div>

                    <div class="form-group">
                        <label>E-mail</label>
                        <input id="fornecedor-email" type="email"
                            placeholder="empresa@email.com">
                    </div>

                    <div class="form-group">
                        <label>Categoria</label>
                        <select id="fornecedor-categoria">
                            <option value="">Selecione</option>
                            <option>Materiais</option>
                            <option>Serviços</option>
                            <option>Equipamentos</option>
                            <option>Transporte</option>
                            <option>Outros</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Cidade</label>
                        <input id="fornecedor-cidade"
                            placeholder="Cidade">
                    </div>

                    <div class="form-group">
                        <label>Estado</label>
                        <input id="fornecedor-estado" maxlength="2"
                            placeholder="UF">
                    </div>

                    <div class="form-group">
                        <label>Status</label>
                        <select id="fornecedor-status">
                            <option value="Ativo">Ativo</option>
                            <option value="Inativo">Inativo</option>
                        </select>
                    </div>

                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-button">
                        Salvar fornecedor
                    </button>

                    <button type="button" class="secondary-button"
                        id="cancelar-edicao">
                        Limpar formulário
                    </button>
                </div>
            </form>
        </div>

        <div class="panel">
            <div class="panel-header supplier-header">
                <div>
                    <h3>Fornecedores cadastrados</h3>
                    <p>Consulte e gerencie seus parceiros.</p>
                </div>

                <input class="search-input" id="pesquisar-fornecedor"
                    placeholder="Pesquisar fornecedor...">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Fornecedor</th>
                            <th>CNPJ</th>
                            <th>Telefone</th>
                            <th>Categoria</th>
                            <th>Cidade</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="tabela-fornecedores"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("form-fornecedor")
        .addEventListener("submit", cadastrarFornecedor);

    document.getElementById("cancelar-edicao")
        .addEventListener("click", limparFormulario);

    document.getElementById("pesquisar-fornecedor")
        .addEventListener("input", atualizarTabela);

    document.getElementById("tabela-fornecedores")
        .addEventListener("click", tratarAcoes);

    atualizarTabela();
};

function cadastrarFornecedor(event) {
    event.preventDefault();

    const nome = document.getElementById("fornecedor-nome").value.trim();
    const cnpj = document.getElementById("fornecedor-cnpj").value.trim();

    if (!nome || !cnpj) {
        alert("Preencha o nome e o CNPJ.");
        return;
    }

    const duplicado = fornecedores.some((f, index) =>
        f.cnpj === cnpj && index !== fornecedorEditando
    );

    if (duplicado) {
        alert("Já existe um fornecedor cadastrado com esse CNPJ.");
        return;
    }

    const fornecedor = {
        nome,
        cnpj,
        telefone: document.getElementById("fornecedor-telefone").value.trim(),
        email: document.getElementById("fornecedor-email").value.trim(),
        categoria: document.getElementById("fornecedor-categoria").value,
        cidade: document.getElementById("fornecedor-cidade").value.trim(),
        estado: document.getElementById("fornecedor-estado").value.trim().toUpperCase(),
        status: document.getElementById("fornecedor-status").value
    };

    if (fornecedorEditando !== null) {
        fornecedores[fornecedorEditando] = fornecedor;
        alert("Fornecedor atualizado com sucesso!");
    } else {
        fornecedores.push(fornecedor);
        alert("Fornecedor cadastrado com sucesso!");
    }

    salvarDados();
    limparFormulario();
    atualizarTabela();
}

function atualizarTabela() {
    const tabela = document.getElementById("tabela-fornecedores");
    if (!tabela) return;

    const pesquisa = document.getElementById("pesquisar-fornecedor")
        .value.toLowerCase();

    const filtrados = fornecedores
        .map((fornecedor, index) => ({ ...fornecedor, index }))
        .filter(f => 
            f.nome.toLowerCase().includes(pesquisa) ||
            f.cnpj.toLowerCase().includes(pesquisa) ||
            f.cidade.toLowerCase().includes(pesquisa)
        );

    document.getElementById("total-fornecedores").textContent =
        fornecedores.length;

    document.getElementById("ativos-fornecedores").textContent =
        fornecedores.filter(f => f.status === "Ativo").length;

    document.getElementById("inativos-fornecedores").textContent =
        fornecedores.filter(f => f.status === "Inativo").length;

    if (filtrados.length === 0) {
        tabela.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Nenhum fornecedor encontrado.
                </td>
            </tr>
        `;
        return;
    }

    tabela.innerHTML = filtrados.map(f => `
        <tr>
            <td>${escaparHTML(f.nome)}</td>
            <td>${escaparHTML(f.cnpj)}</td>
            <td>${escaparHTML(f.telefone)}</td>
            <td>${escaparHTML(f.categoria)}</td>
            <td>${escaparHTML(f.cidade)} - ${escaparHTML(f.estado)}</td>
            <td>
                <span class="badge ${f.status === "Ativo" ? "success" : "pending"}">
                    ${escaparHTML(f.status)}
                </span>
            </td>
            <td>
                <button class="action-button edit"
                    data-acao="editar" data-index="${f.index}">
                    Editar
                </button>

                <button class="action-button delete"
                    data-acao="excluir" data-index="${f.index}">
                    Excluir
                </button>
            </td>
        </tr>
    `).join("");
}

function tratarAcoes(event) {
    const botao = event.target.closest("button[data-acao]");
    if (!botao) return;

    const index = Number(botao.dataset.index);

    if (botao.dataset.acao === "editar") {
        editarFornecedor(index);
    }

    if (botao.dataset.acao === "excluir") {
        excluirFornecedor(index);
    }
}

function editarFornecedor(index) {
    const f = fornecedores[index];
    if (!f) return;

    fornecedorEditando = index;

    document.getElementById("fornecedor-nome").value = f.nome;
    document.getElementById("fornecedor-cnpj").value = f.cnpj;
    document.getElementById("fornecedor-telefone").value = f.telefone;
    document.getElementById("fornecedor-email").value = f.email;
    document.getElementById("fornecedor-categoria").value = f.categoria;
    document.getElementById("fornecedor-cidade").value = f.cidade;
    document.getElementById("fornecedor-estado").value = f.estado;
    document.getElementById("fornecedor-status").value = f.status;

    document.getElementById("titulo-formulario").textContent =
        "Editar fornecedor";

    document.getElementById("fornecedor-nome").focus();
}

function excluirFornecedor(index) {
    const f = fornecedores[index];
    if (!f) return;

    if (!confirm(`Deseja realmente excluir ${f.nome}?`)) return;

    fornecedores.splice(index, 1);

    if (fornecedorEditando === index) {
        limparFormulario();
    } else if (fornecedorEditando !== null && fornecedorEditando > index) {
        fornecedorEditando--;
    }

    salvarDados();
    atualizarTabela();
}

function limparFormulario() {
    const formulario = document.getElementById("form-fornecedor");
    if (!formulario) return;

    formulario.reset();
    fornecedorEditando = null;

    document.getElementById("titulo-formulario").textContent =
        "Cadastrar fornecedor";
}

window.novoFornecedor = function () {
    limparFormulario();

    document.getElementById("fornecedor-nome")?.focus();

    document.getElementById("form-fornecedor")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
};
