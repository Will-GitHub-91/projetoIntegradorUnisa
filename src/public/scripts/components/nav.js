import { dom } from "../utils/ui.utils.js";

const categories = [
  {
    name: "Pessoais",
    links: [
      "caixa_de_entrada",
      "ideias",
      "executar_hoje",
      "agendadas",
      "delegadas",
      "diarias",
      "domingo",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
      "mensais",
      "compras",
    ],
  },
  {
    name: "Trabalho",
    links: [
      "caixa_de_entrada",
      "ideias",
      "executar_hoje",
      "agendadas",
      "delegadas",
      "diarias",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "mensais",
      "interrupçoes",
    ],
  },
  {
    name: "Estudos",
    links: [
      "caixa_de_entrada",
      "ideias",
      "executar_hoje",
      "agendadas",
      "delegadas",
      "diarias",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
      "domingo",
      "mensais",
    ],
  },
  {
    name: "Programação",
    links: ["caixa_de_entrada", "ideias", "executar_hoje", "agendadas", "delegadas", "diarias", "mensais"],
  },
  {
    name: "Treino",
    links: ["diarias", "domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sabado", "mensais"],
  },

  { name: "Leitura", links: ["caixa_de_entrada", "ideias", "executar_hoje", "diarias"] },

  {
    name: "Estoicismo",
    links: [
      "caixa_de_entrada",
      "ideias",
      "executar_hoje",
      "diarias",
      "domingo",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
      "mensais",
    ],
  },

  { name: "Entretenimento", links: ["caixa_de_entrada", "ideias", "executar_hoje", "diarias", "mensais"] },

  {
    name: "Gerenciamento",
    links: ["pessoas", "fluxos"],
  },
];

function fillInNav(categories) {
  const nav = document.querySelector("nav");
  nav.innerHTML = "";

  categories.forEach((category) => {
    const catName = category.name.toLowerCase();

    const details = document.createElement("details");
    details.name = "nav-group";
    nav.appendChild(details);

    const summary = document.createElement("summary");
    summary.classList.add("nav-category");

    if (catName === "gerenciamento") summary.classList.add("nav-management-category");

    summary.innerHTML = `
      <span class="category-title">${dom.removeUnderscore(category.name)}</span>
      <span id="badge-${catName}" class="badge badge-cat hidden">0</span>
    `;
    details.appendChild(summary);

    const ul = document.createElement("ul");
    details.appendChild(ul);

    category.links.forEach((link) => {
      const li = document.createElement("li");
      const sub = link.toLowerCase();

      const a = document.createElement("a");
      a.id = `link-${catName}-${sub}`;
      a.dataset.category = catName;
      a.dataset.subcategory = sub;
      a.classList.add("link");

      a.innerHTML = `
        <span class="sub-title">${dom.removeUnderscore(sub)}</span>
        <span id="badge-${catName}-${sub}" class="badge badge-sub hidden">0</span>
      `;

      li.appendChild(a);
      ul.appendChild(li);
    });
  });
}

fillInNav(categories);
