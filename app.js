// HelpDesk Pro — gestão de chamados de suporte com SLA e histórico
// Persistência em localStorage (modo demonstração, sem servidor).
"use strict";

const CHAVE = "helpdesk-pro-chamados-v2";

// Prazo de atendimento (SLA) em horas, por prioridade
const SLA_HORAS = { "Urgente": 4, "Alta": 8, "Média": 24, "Baixa": 48 };
const PESO_PRIORIDADE = { "Urgente": 4, "Alta": 3, "Média": 2, "Baixa": 1 };
const STATUS = ["Aberto", "Em atendimento", "Resolvido"];
const HORA = 60 * 60 * 1000;

const $ = (id) => document.getElementById(id);
const escapar = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const semAcento = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function formatarDataHora(ts) {
  return new Date(ts).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ---------- SLA ----------
function prazoDoChamado(c) {
  return c.criadoEm + (SLA_HORAS[c.prioridade] || 24) * HORA;
}

// Retorna { estado: "resolvido" | "vencido" | "vencendo" | "ok", restanteMs }
function situacaoSla(c, agora = Date.now()) {
  if (c.status === "Resolvido") return { estado: "resolvido", restanteMs: 0 };
  const restanteMs = prazoDoChamado(c) - agora;
  if (restanteMs <= 0) return { estado: "vencido", restanteMs };
  // "Vencendo" = falta menos de 25% do prazo total
  if (restanteMs <= (SLA_HORAS[c.prioridade] || 24) * HORA * 0.25) return { estado: "vencendo", restanteMs };
  return { estado: "ok", restanteMs };
}

function textoSla(c) {
  const s = situacaoSla(c);
  if (s.estado === "resolvido") return { texto: "✔ Resolvido", classe: "ok" };
  const abs = Math.abs(s.restanteMs);
  const horas = Math.floor(abs / HORA);
  const minutos = Math.floor((abs % HORA) / 60000);
  const duracao = horas >= 24
    ? `${Math.floor(horas / 24)}d ${horas % 24}h`
    : horas > 0 ? `${horas}h ${String(minutos).padStart(2, "0")}min` : `${minutos}min`;
  if (s.estado === "vencido") return { texto: `⏰ SLA vencido há ${duracao}`, classe: "vencido" };
  if (s.estado === "vencendo") return { texto: `⏳ SLA vence em ${duracao}`, classe: "vencendo" };
  return { texto: `SLA: faltam ${duracao}`, classe: "ok" };
}

// ---------- Dados de exemplo ----------
function exemplos() {
  const agora = Date.now();
  const base = [
    { titulo: "Servidor de arquivos fora do ar", solicitante: "Ana Souza", setor: "Administrativo", categoria: "Rede", prioridade: "Urgente", status: "Em atendimento", responsavel: "Equipe de TI", horasAtras: 5,
      descricao: "Ninguém do setor consegue acessar a pasta compartilhada desde o início da manhã. Aparece erro de caminho de rede não encontrado." },
    { titulo: "Computador da recepção não liga", solicitante: "Carlos Lima", setor: "Recepção", categoria: "Hardware", prioridade: "Alta", status: "Aberto", responsavel: "", horasAtras: 6,
      descricao: "A máquina não dá nenhum sinal ao apertar o botão de ligar. Já testei outra tomada." },
    { titulo: "Sem acesso à rede Wi-Fi do 2º andar", solicitante: "Maria Clara", setor: "Comercial", categoria: "Rede", prioridade: "Média", status: "Em atendimento", responsavel: "Equipe de TI", horasAtras: 20,
      descricao: "O Wi-Fi aparece na lista, mas não conecta. Nos outros andares funciona normalmente." },
    { titulo: "Impressora do financeiro travando papel", solicitante: "João Pedro", setor: "Financeiro", categoria: "Impressora", prioridade: "Média", status: "Aberto", responsavel: "", horasAtras: 3,
      descricao: "A cada 5 folhas impressas, uma trava no meio do caminho. Precisamos imprimir os boletos do mês." },
    { titulo: "Reset de senha do e-mail corporativo", solicitante: "Fernanda Alves", setor: "RH", categoria: "Acesso e senhas", prioridade: "Baixa", status: "Resolvido", responsavel: "Equipe de TI", horasAtras: 30,
      descricao: "Esqueci a senha do e-mail e não consigo acessar pelo celular." },
    { titulo: "Sistema de vendas fechando sozinho", solicitante: "Roberto Dias", setor: "Vendas", categoria: "Software", prioridade: "Alta", status: "Aberto", responsavel: "", horasAtras: 1,
      descricao: "O sistema fecha sem aviso ao finalizar uma venda. Aconteceu 3 vezes hoje." },
    { titulo: "Criar usuário para novo funcionário", solicitante: "Patrícia Gomes", setor: "RH", categoria: "Acesso e senhas", prioridade: "Baixa", status: "Aberto", responsavel: "", horasAtras: 10,
      descricao: "Novo funcionário começa na segunda-feira. Precisa de usuário de rede e e-mail corporativo." },
    { titulo: "Monitor com listras na tela", solicitante: "Lucas Ferreira", setor: "Estoque", categoria: "Hardware", prioridade: "Baixa", status: "Resolvido", responsavel: "Equipe de TI", horasAtras: 72,
      descricao: "Apareceram listras coloridas no monitor do computador do estoque." },
  ];
  return base.map((c, i) => {
    const criadoEm = agora - c.horasAtras * HORA;
    const historico = [{ quando: criadoEm, texto: `Chamado aberto por ${c.solicitante} (${c.setor}).` }];
    if (c.status === "Em atendimento") historico.push({ quando: criadoEm + 40 * 60000, texto: "Atendimento iniciado pela Equipe de TI." });
    if (c.status === "Resolvido") {
      historico.push({ quando: criadoEm + 2 * HORA, texto: "Atendimento iniciado pela Equipe de TI." });
      historico.push({ quando: criadoEm + 5 * HORA, texto: "Problema resolvido e chamado encerrado." });
    }
    const { horasAtras, ...resto } = c;
    return { id: i + 1, protocolo: protocoloDe(i + 1), criadoEm, historico, ...resto };
  });
}

function protocoloDe(id) {
  return "CH-" + String(id).padStart(4, "0");
}

// ---------- Estado ----------
function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(salvo) && salvo.length) return salvo;
  } catch (e) { /* dados corrompidos: volta aos exemplos */ }
  return exemplos();
}

let chamados = carregar();
let detalheId = null;

const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(chamados));
const porId = (id) => chamados.find((c) => c.id === id);

// ---------- Renderização ----------
function badgePrioridade(p) {
  const classe = { "Urgente": "urgente", "Alta": "alta", "Média": "media", "Baixa": "baixa" }[p] || "media";
  return `<span class="badge ${classe}">${escapar(p)}</span>`;
}

function badgeStatus(s) {
  const classe = { "Aberto": "status-aberto", "Em atendimento": "status-atendimento", "Resolvido": "status-resolvido" }[s] || "";
  return `<span class="badge ${classe}">${escapar(s)}</span>`;
}

function renderizarStats() {
  const ativos = chamados.filter((c) => c.status !== "Resolvido");
  $("stat-total").textContent = chamados.length;
  $("stat-abertos").textContent = chamados.filter((c) => c.status === "Aberto").length;
  $("stat-atendimento").textContent = chamados.filter((c) => c.status === "Em atendimento").length;
  $("stat-resolvidos").textContent = chamados.filter((c) => c.status === "Resolvido").length;
  $("stat-sla").textContent = ativos.filter((c) => ["vencendo", "vencido"].includes(situacaoSla(c).estado)).length;

  const maior = Math.max(1, ...Object.keys(SLA_HORAS).map((p) => ativos.filter((c) => c.prioridade === p).length));
  $("barras-prioridade").innerHTML = Object.keys(SLA_HORAS).map((p) => {
    const qtd = ativos.filter((c) => c.prioridade === p).length;
    const classe = { "Urgente": "urgente", "Alta": "alta", "Média": "media", "Baixa": "baixa" }[p];
    return `<div class="barra-linha">
      <span>${p}</span>
      <div class="barra-fundo"><div class="barra ${classe}" style="width:${(qtd / maior) * 100}%"></div></div>
      <strong>${qtd}</strong>
    </div>`;
  }).join("");
}

function filtrarEOrdenar() {
  const termo = semAcento($("busca").value.trim());
  const status = $("filtro-status").value;
  const prioridade = $("filtro-prioridade").value;
  const categoria = $("filtro-categoria").value;
  const ordenacao = $("ordenacao").value;

  const visiveis = chamados.filter((c) =>
    (!status || c.status === status) &&
    (!prioridade || c.prioridade === prioridade) &&
    (!categoria || c.categoria === categoria) &&
    (!termo || semAcento(`${c.titulo} ${c.solicitante} ${c.setor} ${c.protocolo}`).includes(termo))
  );

  const ordenadores = {
    recentes: (a, b) => b.criadoEm - a.criadoEm,
    antigos: (a, b) => a.criadoEm - b.criadoEm,
    prioridade: (a, b) => (PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade]) || (a.criadoEm - b.criadoEm),
    sla: (a, b) => prazoDoChamado(a) - prazoDoChamado(b),
  };
  return visiveis.sort(ordenadores[ordenacao] || ordenadores.recentes);
}

function renderizarLista() {
  const visiveis = filtrarEOrdenar();
  $("lista").innerHTML = visiveis.map((c) => {
    const sla = textoSla(c);
    const classe = c.status === "Resolvido" ? "resolvido" : situacaoSla(c).estado;
    return `<button type="button" class="chamado ${classe}" data-abrir="${c.id}">
      <div class="chamado-topo">
        <span class="chamado-titulo">${escapar(c.titulo)}</span>
        <span>${badgePrioridade(c.prioridade)} ${badgeStatus(c.status)}</span>
      </div>
      <div class="chamado-meta">
        <span class="protocolo">${escapar(c.protocolo)}</span>
        <span>👤 ${escapar(c.solicitante)}${c.setor ? " · " + escapar(c.setor) : ""}</span>
        <span>🏷️ ${escapar(c.categoria)}</span>
        <span>🕒 ${formatarDataHora(c.criadoEm)}</span>
        <span class="sla ${sla.classe}">${sla.texto}</span>
      </div>
    </button>`;
  }).join("");
  $("vazio").hidden = visiveis.length > 0;
}

function renderizar() {
  renderizarStats();
  renderizarLista();
}

// ---------- Detalhe ----------
function abrirDetalhe(id) {
  const c = porId(id);
  if (!c) return;
  detalheId = id;
  const sla = textoSla(c);
  $("detalhe-conteudo").innerHTML = `
    <span class="protocolo">${escapar(c.protocolo)}</span>
    <h2 id="detalhe-titulo" style="margin:6px 0 8px">${escapar(c.titulo)}</h2>
    <div>${badgePrioridade(c.prioridade)} ${badgeStatus(c.status)} <span class="sla ${sla.classe}">${sla.texto}</span></div>
    <div class="detalhe-grid">
      <div class="detalhe-item"><div class="rotulo">Solicitante</div><div class="valor">${escapar(c.solicitante)}</div></div>
      <div class="detalhe-item"><div class="rotulo">Setor</div><div class="valor">${escapar(c.setor || "—")}</div></div>
      <div class="detalhe-item"><div class="rotulo">Categoria</div><div class="valor">${escapar(c.categoria)}</div></div>
      <div class="detalhe-item"><div class="rotulo">Aberto em</div><div class="valor">${formatarDataHora(c.criadoEm)}</div></div>
      <div class="detalhe-item"><div class="rotulo">Prazo (SLA ${SLA_HORAS[c.prioridade]}h)</div><div class="valor">${formatarDataHora(prazoDoChamado(c))}</div></div>
    </div>
    ${c.descricao ? `<div class="descricao">${escapar(c.descricao)}</div>` : ""}
    <div class="detalhe-acoes">
      <label>Status
        <select id="detalhe-status">
          ${STATUS.map((s) => `<option ${s === c.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </label>
      <label>Responsável pelo atendimento
        <input id="detalhe-responsavel" value="${escapar(c.responsavel || "")}" placeholder="Ex.: Equipe de TI" maxlength="60">
      </label>
    </div>
    <div class="historico">
      <h3>🕘 Histórico do atendimento</h3>
      ${c.historico.map((h) => `<div class="evento">
        <div class="quando">${formatarDataHora(h.quando)}</div>
        <div class="texto">${escapar(h.texto)}</div>
      </div>`).join("")}
    </div>
    <form class="comentario-form" id="form-comentario">
      <textarea id="comentario" rows="2" maxlength="500" placeholder="Adicionar atualização ao atendimento..."></textarea>
      <button class="btn btn-primary btn-small" type="submit">Adicionar ao histórico</button>
    </form>
    <div class="detalhe-rodape">
      <button class="btn btn-danger btn-small" id="btn-excluir" type="button">🗑️ Excluir chamado</button>
      <button class="btn btn-ghost btn-small" id="btn-fechar-detalhe" type="button">Fechar</button>
    </div>`;

  $("modal-fundo").hidden = false;

  $("detalhe-status").addEventListener("change", (e) => {
    const novo = e.target.value;
    if (novo === c.status) return;
    c.status = novo;
    c.historico.push({ quando: Date.now(), texto: `Status alterado para "${novo}".` });
    salvar(); renderizar(); abrirDetalhe(id);
    toast(`Chamado ${c.protocolo}: status "${novo}".`);
  });

  $("detalhe-responsavel").addEventListener("change", (e) => {
    const novo = e.target.value.trim();
    if (novo === (c.responsavel || "")) return;
    c.responsavel = novo;
    c.historico.push({ quando: Date.now(), texto: novo ? `Responsável definido: ${novo}.` : "Responsável removido." });
    salvar(); renderizar();
  });

  $("form-comentario").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = $("comentario").value.trim();
    if (!texto) return;
    c.historico.push({ quando: Date.now(), texto });
    salvar(); abrirDetalhe(id);
  });

  $("btn-excluir").addEventListener("click", () => {
    if (!confirm(`Excluir o chamado ${c.protocolo} — "${c.titulo}"? Essa ação não pode ser desfeita.`)) return;
    chamados = chamados.filter((x) => x.id !== id);
    salvar(); fecharDetalhe(); renderizar();
    toast(`Chamado ${c.protocolo} excluído.`);
  });

  $("btn-fechar-detalhe").addEventListener("click", fecharDetalhe);
}

function fecharDetalhe() {
  detalheId = null;
  $("modal-fundo").hidden = true;
}

// ---------- Toast ----------
let toastTimer = null;
function toast(mensagem) {
  const el = $("toast");
  el.textContent = mensagem;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3600);
}

// ---------- Eventos ----------
function atualizarInfoSla() {
  const p = $("prioridade").value;
  $("sla-info").textContent = `⏱️ Prazo de atendimento (SLA) da prioridade ${p}: ${SLA_HORAS[p]} horas.`;
}

$("form-chamado").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = Math.max(0, ...chamados.map((c) => c.id)) + 1;
  const solicitante = $("solicitante").value.trim();
  const setor = $("setor").value.trim();
  const chamado = {
    id,
    protocolo: protocoloDe(id),
    titulo: $("titulo").value.trim(),
    solicitante,
    setor,
    categoria: $("categoria").value,
    prioridade: $("prioridade").value,
    descricao: $("descricao").value.trim(),
    status: "Aberto",
    responsavel: "",
    criadoEm: Date.now(),
    historico: [{ quando: Date.now(), texto: `Chamado aberto por ${solicitante}${setor ? " (" + setor + ")" : ""}.` }],
  };
  chamados.unshift(chamado);
  salvar(); renderizar(); e.target.reset(); atualizarInfoSla();
  toast(`✅ Chamado ${chamado.protocolo} aberto com sucesso!`);
});

$("lista").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-abrir]");
  if (btn) abrirDetalhe(Number(btn.dataset.abrir));
});

["busca"].forEach((id) => $(id).addEventListener("input", renderizarLista));
["filtro-status", "filtro-prioridade", "filtro-categoria", "ordenacao"].forEach((id) =>
  $(id).addEventListener("change", renderizarLista));
$("prioridade").addEventListener("change", atualizarInfoSla);

$("btn-restaurar").addEventListener("click", () => {
  if (!confirm("Restaurar os chamados de exemplo? Os chamados atuais serão substituídos.")) return;
  chamados = exemplos();
  salvar(); fecharDetalhe(); renderizar();
  toast("Chamados de exemplo restaurados.");
});

$("modal-fechar").addEventListener("click", fecharDetalhe);
$("modal-fundo").addEventListener("click", (e) => { if (e.target === $("modal-fundo")) fecharDetalhe(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharDetalhe(); });

// Atualiza os prazos de SLA a cada minuto
setInterval(renderizar, 60000);

atualizarInfoSla();
renderizar();
