

document.addEventListener("DOMContentLoaded", () => {
    const dashboard = document.getElementById("dashboard");
    const modulePage = document.getElementById("module-page");
    const moduleContent = document.getElementById("module-content");
    const menuItems = document.querySelectorAll(".menu-item");
    const actionButton = document.getElementById("module-action");

    const modules = {
        compras: ["Gestão de Compras", "Controle solicitações e pedidos de compra."],
        fornecedores: ["Fornecedores", "Gerencie os parceiros comerciais."],
        financeiro: ["Financeiro", "Controle receitas, despesas e fluxo de caixa."],
        investimentos: ["Investimentos", "Acompanhe aplicações e rentabilidade."],
        economia: ["Economia", "Monitore custos e oportunidades de economia."],
        contratos: ["Contratos", "Gerencie contratos e vencimentos."],
        usuarios: ["Usuários", "Gerencie os acessos ao sistema."],
        relatorios: ["Relatórios", "Consulte indicadores empresariais."],
        configuracoes: ["Configurações", "Personalize o sistema."]
    };

    let paginaAtual = "dashboard";

    function abrirPagina(page) {
        paginaAtual = page;

        menuItems.forEach(item => {
            item.classList.toggle("active", item.dataset.page === page);
        });

        if (page === "dashboard") {
            dashboard.hidden = false;
            modulePage.hidden = true;
            document.getElementById("page-title").textContent = "Dashboard";
            document.getElementById("page-description").textContent =
                "Visão geral da gestão empresarial";
            return;
        }

        const modulo = modules[page];
        if (!modulo) return;

        dashboard.hidden = true;
        modulePage.hidden = false;

        document.getElementById("page-title").textContent = modulo[0];
        document.getElementById("page-description").textContent = modulo[1];
        document.getElementById("module-heading").textContent = modulo[0];
        document.getElementById("module-description").textContent = modulo[1];

        if (actionButton) {
            actionButton.hidden = page !== "fornecedores";
        }

        if (page === "fornecedores") {
            if (typeof window.renderFornecedores === "function") {
                window.renderFornecedores();
            } else {
                moduleContent.innerHTML =
                    "<div class='panel'><h3>Carregando módulo...</h3></div>";
            }
            return;
        }
if (page === "compras") {
    if (typeof window.renderCompras === "function") {
        window.renderCompras();
    } else {
        moduleContent.innerHTML = `
            <div class="panel">
                <h3>Módulo de compras não carregado.</h3>
                <p>Confira o arquivo js/compras.js.</p>
            </div>
        `;
    }
    return;
}
        moduleContent.innerHTML = `
            <div class="panel module-placeholder">
                <div class="placeholder-icon">▦</div>
                <h2>${modulo[0]}</h2>
                <p>${modulo[1]}</p>
                <small>Este módulo será desenvolvido nas próximas etapas.</small>
            </div>
        `;
    }

    menuItems.forEach(item => {
        item.addEventListener("click", event => {
            event.preventDefault();
            abrirPagina(item.dataset.page);
        });
    });

    if (actionButton) {
        actionButton.addEventListener("click", () => {
            if (paginaAtual === "fornecedores" &&
                typeof window.novoFornecedor === "function") {
                window.novoFornecedor();
            }
        });
    }

    const date = document.getElementById("current-date");
    if (date) {
        date.textContent = new Date().toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    abrirPagina("dashboard");
    console.log("SMART GESTÃO iniciado!");
});
