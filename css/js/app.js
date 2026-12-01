
// ======================================
// SMART GESTÃO - APLICAÇÃO PRINCIPAL
// ======================================

const modules = {
    compras: {
        title: "Gestão de Compras",
        description: "Controle solicitações, cotações e pedidos de compra.",
        empty: "Módulo de Compras",
        detail: "Gerencie solicitações, aprovações e ordens de compra."
    },
    fornecedores: {
        title: "Fornecedores",
        description: "Gerencie os parceiros comerciais da empresa.",
        empty: "Cadastro de Fornecedores",
        detail: "Cadastre, consulte e acompanhe seus fornecedores."
    },
    financeiro: {
        title: "Gestão Financeira",
        description: "Controle receitas, despesas e fluxo de caixa.",
        empty: "Módulo Financeiro",
        detail: "Acompanhe contas a pagar, receber e movimentações."
    },
    investimentos: {
        title: "Investimentos",
        description: "Acompanhe aplicações e rentabilidade.",
        empty: "Gestão de Investimentos",
        detail: "Controle aplicações e evolução do patrimônio."
    },
    economia: {
        title: "Economia",
        description: "Monitore custos e oportunidades de economia.",
        empty: "Controle de Economia",
        detail: "Compare orçamentos e acompanhe a redução de custos."
    },
    contratos: {
        title: "Gestão de Contratos",
        description: "Organize documentos, valores e vencimentos.",
        empty: "Módulo de Contratos",
        detail: "Gerencie contratos, vigências e renovações."
    },
    usuarios: {
        title: "Usuários",
        description: "Gerencie os acessos ao sistema.",
        empty: "Gerenciamento de Usuários",
        detail: "Cadastre usuários e organize níveis de permissão."
    },
    relatorios: {
        title: "Relatórios",
        description: "Consulte os indicadores da empresa.",
        empty: "Central de Relatórios",
        detail: "Gere relatórios financeiros e administrativos."
    },
    configuracoes: {
        title: "Configurações",
        description: "Personalize o sistema empresarial.",
        empty: "Configurações do Sistema",
        detail: "Configure preferências e parâmetros do sistema."
    }
};

// DATA ATUAL

const dateElement = document.getElementById("current-date");

dateElement.textContent = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
});

// NAVEGAÇÃO DO MENU

const menuItems = document.querySelectorAll(".menu-item");

const dashboard = document.getElementById("dashboard");
const modulePage = document.getElementById("module-page");

menuItems.forEach(item => {

    item.addEventListener("click", function(event) {

        event.preventDefault();

        const page = this.dataset.page;

        menuItems.forEach(menu => menu.classList.remove("active"));

        this.classList.add("active");

        if (page === "dashboard") {

            dashboard.hidden = false;
            modulePage.hidden = true;

            document.getElementById("page-title").textContent = "Dashboard";

            document.getElementById("page-description").textContent =
                "Visão geral da gestão empresarial";

            return;
        }

        const selectedModule = modules[page];

        if (!selectedModule) return;

        dashboard.hidden = true;
        modulePage.hidden = false;

        document.getElementById("page-title").textContent =
            selectedModule.title;

        document.getElementById("page-description").textContent =
            selectedModule.description;

        document.getElementById("module-heading").textContent =
            selectedModule.title;

        document.getElementById("module-description").textContent =
            selectedModule.description;

        document.getElementById("module-empty-title").textContent =
            selectedModule.empty;

        document.getElementById("module-empty-description").textContent =
    selectedModule.detail;

// Abre o módulo funcional de fornecedores
if (page === "fornecedores" && window.renderFornecedores) {
    window.renderFornecedores();
}
    });

});

// GRÁFICO FINANCEIRO

const financeCanvas = document.getElementById("financeChart");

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
                data: [35000, 42000, 39000, 52000, 48000, 60000,
                    55000, 65000, 62000, 70000, 75000, 82000],

                borderColor: "#38bdf8",
                backgroundColor: "rgba(56,189,248,0.10)",
                fill: true,
                tension: 0.4,
                borderWidth: 2
            },

            {
                label: "Despesas",
                data: [22000, 25000, 28000, 30000, 27000, 35000,
                    32000, 38000, 35000, 42000, 40000, 45000],

                borderColor: "#22c55e",
                backgroundColor: "rgba(34,197,94,0.05)",
                fill: true,
                tension: 0.4,
                borderWidth: 2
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

// GRÁFICO DE DESPESAS

const expenseCanvas = document.getElementById("expenseChart");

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

            borderWidth: 0,
            hoverOffset: 8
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

// BOTÃO DE CADASTRO

document.getElementById("module-action").addEventListener("click", () => {
    alert("O formulário deste módulo será implementado na próxima etapa.");
});

console.log("SMART GESTÃO iniciado com sucesso!");
