
document.addEventListener("DOMContentLoaded", () => {
    const dashboard = document.getElementById("dashboard");
    const modulePage = document.getElementById("module-page");
    const moduleContent = document.getElementById("module-content");
    const menuItems = document.querySelectorAll(".menu-item");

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

    function abrirPagina(page) {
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

        if (page === "fornecedores" &&
            typeof window.renderFornecedores === "function") {
            window.renderFornecedores();
            return;
        }

        if (page === "compras" &&
            typeof window.renderCompras === "function") {
            window.renderCompras();
            return;
        }

        if (page === "financeiro" &&
            typeof window.renderFinanceiro === "function") {
            window.renderFinanceiro();
            return;
        }
        if (page === "financeiro") {
            if (typeof window.renderFinanceiro === "function") {
                window.renderFinanceiro();
            } else {
                moduleContent.innerHTML = `
                    <div class="panel">
                        <h3>Módulo financeiro não carregado.</h3>
                        <p>Confira o arquivo js/financeiro.js.</p>
                    </div>
                `;
            }
            return;
        }
        if (page === "investimentos") {
    if (typeof window.renderInvestimentos === "function") {
        window.renderInvestimentos();
    } else {
        moduleContent.innerHTML = `
            <div class="panel">
                <h3>Módulo de investimentos não carregado.</h3>
                <p>Confira o arquivo js/investimentos.js.</p>
            </div>
        `;
    }
    return;
}
        if (page === "economia") {
    if (typeof window.renderEconomia === "function") {
        window.renderEconomia();
    } else {
        moduleContent.innerHTML = `
            <div class="panel">
                <h3>Módulo de economia não carregado.</h3>
                <p>Confira o arquivo js/economia.js.</p>
            </div>
        `;
    }
    return;
}
        if (page === "contratos") {
    if (typeof window.renderContratos === "function") {
        window.renderContratos();
    } else {
        moduleContent.innerHTML = `
            <div class="panel">
                <h3>Módulo de contratos não carregado.</h3>
                <p>Confira o arquivo js/contratos.js.</p>
            </div>
        `;
    }
    return;
}
        moduleContent.innerHTML = `
            <div class="panel module-placeholder">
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

