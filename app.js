// HelpDesk Pro — gestão de chamados com persistência em localStorage
const CHAVE = "helpdesk-pro-chamados";

const exemplos = [
  { id: 1, titulo: "Computador da recepção não liga", solicitante: "Ana Souza", categoria: "Hardware", prioridade: "Alta", status: "Aberto" },
  { id: 2, titulo: "Sem acesso à rede Wi-Fi do 2º andar", solicitante: "Carlos Lima", categoria: "Rede", prioridade: "Média", status: "Em andamento" },
  { id: 3, titulo: "Reset de senha do e-mail corporativo", solicitante: "Maria Clara", categoria: "Acesso e senhas", prioridade: "Baixa", status: "Resolvido" },
];

let chamados = JSON.parse(localStorage.getItem(CHAVE)) || exemplos;

const $ = (id) => document.getElementById(id);
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(chamados));
const escapar = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function badgePrioridade(p) {
  const classe = p === "Alta" ? "danger" : p === "Média" ? "warn" : "info";
  return `<span class="badge ${classe}">${p}</span>`;
}

function renderizar() {
  $("stat-total").textContent = chamados.length;
  $("stat-abertos").textContent = chamados.filter((c) => c.status === "Aberto").length;
  $("stat-andamento").textContent = chamados.filter((c) => c.status === "Em andamento").length;
  $("stat-resolvidos").textContent = chamados.filter((c) => c.status === "Resolvido").length;

  const termo = $("busca").value.toLowerCase();
  const status = $("filtro-status").value;
  const visiveis = chamados.filter((c) =>
    (!status || c.status === status) &&
    (c.titulo.toLowerCase().includes(termo) || c.solicitante.toLowerCase().includes(termo))
  );

  $("lista").innerHTML = visiveis.map((c) => `
    <tr>
      <td>${c.id}</td>
      <td><strong>${escapar(c.titulo)}</strong><br><small>${escapar(c.categoria)}</small></td>
      <td>${escapar(c.solicitante)}</td>
      <td>${badgePrioridade(c.prioridade)}</td>
      <td>
        <select data-status="${c.id}">
          ${["Aberto", "Em andamento", "Resolvido"].map((s) =>
            `<option ${s === c.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
      <td><button class="icon-btn" data-excluir="${c.id}" title="Excluir">✕</button></td>
    </tr>`).join("");
  $("vazio").hidden = visiveis.length > 0;
}

$("form-chamado").addEventListener("submit", (e) => {
  e.preventDefault();
  chamados.unshift({
    id: Math.max(0, ...chamados.map((c) => c.id)) + 1,
    titulo: $("titulo").value.trim(),
    solicitante: $("solicitante").value.trim(),
    categoria: $("categoria").value,
    prioridade: $("prioridade").value,
    status: "Aberto",
  });
  salvar(); renderizar(); e.target.reset();
});

$("lista").addEventListener("change", (e) => {
  const id = Number(e.target.dataset.status);
  if (!id) return;
  chamados.find((c) => c.id === id).status = e.target.value;
  salvar(); renderizar();
});

$("lista").addEventListener("click", (e) => {
  const id = Number(e.target.dataset.excluir);
  if (!id) return;
  chamados = chamados.filter((c) => c.id !== id);
  salvar(); renderizar();
});

$("busca").addEventListener("input", renderizar);
$("filtro-status").addEventListener("change", renderizar);
renderizar();
