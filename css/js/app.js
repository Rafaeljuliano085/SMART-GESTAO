
// ==========================================
// SMART GESTÃO - APP.JS
// VERSÃO CORRIGIDA
// ==========================================

document.addEventListener("DOMContentLoaded", iniciarSistema);

function iniciarSistema() {

    console.log("SMART GESTÃO: inicializando...");

    // DATA ATUAL
    const dateElement = document.getElementById("current-date");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    // MÓDULOS
    const modules = {
        compras: {
            title: "Gestão de Compras",
            description: "Controle solicitações, cotações e pedidos de compra."
        },
        fornecedores: {
            title: "Fornecedores",
            description: "Gerencie os parceiros comerciais da empresa."
        },
        financeiro: {
            title: "Gestão Financeira",
            description: "Controle receitas, despesas e fluxo de caixa."
        },
        investimentos: {
            title: "Investimentos",
            description: "Acompanhe aplicações e rentabilidade."
        },
        economia: {
            title: "Economia",
            description: "Monitore custos e oportunidades de economia."
        },
        contratos: {
            title: "Gestão de Contratos",
            description: "Organize documentos, valores e vencimentos."
        },
        usuarios: {
            title: "Usuários",
            description: "Gerencie os acessos ao sistema."
        },
        relatorios: {
            title: "Relatórios",
            description: "Consulte indicadores da empresa."
        },
        configuracoes: {
            title: "Configurações",
            description: "Personalize o sistema empresarial."
        }
    };

    const menuItems = document.querySelectorAll(".menu-item");
    const dashboard = document.getElementById("dashboard");
    const modulePage = document.getElementById("module-page");
    const moduleContent = document.getElementById("module-content");

    // NAVEGAÇÃO
    function abrirPagina(page) {

        menuItems.forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.page === page
            );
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

        document.getElementById("page-title").textContent = modulo.title;

        document.getElementById("page-description").textContent =
            modulo.description;

        document.getElementById("module-heading").textContent =
            modulo.title;

        document.getElementById("module-description").textContent =
            modulo.description;

        // CARREGAR FORNECEDORES
        if (page === "fornecedores") {

            if (typeof window.renderFornecedores === "function") {
                window.renderFornecedores();
            } else {
                moduleContent.innerHTML = `
                    <div class="panel">
                        <h3>Módulo indisponível</h3>
                        <p>Verifique o carregamento de fornecedores.js.</p>
                    </div>
                `;
            }

            return;
        }

        // DEMAIS MÓDULOS
        moduleContent.innerHTML = `
            <div class="panel module-placeholder">
                <div class="placeholder-icon">▦</div>
                <h2>${modulo.title}</h2>
                <p>${modulo.description}</p>
                <small>Este módulo será implementado nas próximas etapas.</small>
            </div>
        `;
    }

    // EVENTOS DO MENU
    menuItems.forEach(item => {

        item.addEventListener("click", function(event) {

            event.preventDefault();

            const page = this.dataset.page;

            try {
                abrirPagina(page);
            } catch (error) {
                console.error("Erro ao abrir módulo:", error);
                alert("Não foi possível abrir este módulo. Verifique o Console.");
            }

        });

    });

    // GRÁFICO FINANCEIRO
    if (typeof Chart !== "undefined") {

        const financeCanvas = document.getElementById("financeChart");

        if (financeCanvas) {

            new Chart(financeCanvas, {
                type: "line",
                data: {
                    labels: [
                        "Jan", "Fev", "Mar", "Abr",
                        "Mai", "Jun", "Jul", "Ago",
                        "Set", "Out", "Nov", "Dez"
                    ],
                    datasets: [
                        {
                            label: "Receitas",
                            data: [
                                35000, 42000, 39000, 52000,
                                48000, 60000, 55000, 65000,
                                62000, 70000, 75000, 82000
                            ],
                            borderColor: "#38bdf8",
                            backgroundColor: "rgba(56,189,248,0.10)",
                            fill: true,
                            tension: 0.4
                        },
                        {
                            label: "Despesas",
                            data: [
                                22000, 25000, 28000, 30000,
                                27000, 35000, 32000, 38000,
                                35000, 42000, 40000, 45000
                            ],
                            borderColor: "#22c55e",
                            backgroundColor: "rgba(34,197,94,0.05)",
                            fill: true,
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                color: "#a5b4c8",
                                usePointStyle: true
                            }
                        }
                    },
                    scales: {
                        x: {
                            ticks: { color: "#8b9bb3" },
                            grid: { display: false }
                        },
                        y: {
                            ticks: {
                                color: "#8b9bb3",
                                callback: value => "R$ " + value / 1000 + " mil"
                            },
                            grid: { color: "#25334a" }
                        }
                    }
                }
            });
        }

        // GRÁFICO DE DESPESAS
        const expenseCanvas = document.getElementById("expenseChart");

        if (expenseCanvas) {

            new Chart(expenseCanvas, {
                type: "doughnut",
                data: {
                    labels: [
                        "Compras",
                        "Operacional",
                        "Pessoal",
                        "Administrativo",
                        "Outros"
                    ],
                    datasets: [{
                        data: [35, 25, 20, 12, 8],
                        backgroundColor: [
                            "#38bdf8",
                            "#818cf8",
                            "#22c55e",
                            "#f59e0b",
                            "#ec4899"
                        ],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: {
                                color: "#a5b4c8",
                                padding: 15,
                                usePointStyle: true
                            }
                        }
                    }
                }
            });
        }

    } else {
        console.warn("Chart.js não foi carregado.");
    }

    // INICIAR NO DASHBOARD
    abrirPagina("dashboard");

    console.log("SMART GESTÃO iniciado com sucesso!");
}

