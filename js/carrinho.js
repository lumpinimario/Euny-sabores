const WHATSAPP = "244972675207"; // 244 = indicativo de Angola
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const kz = (v) => v.toLocaleString("pt-PT") + "kz";

let carrinho = [];
try { carrinho = JSON.parse(localStorage.getItem("euny-carrinho")) || []; } catch (e) { }

function desenhar() {
  const lista = $("#itens");
  lista.innerHTML = "";
  carrinho.forEach((item, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<div><b></b><small></small></div>
      <span><button type="button" data-i="${i}" data-q="-1" aria-label="Diminuir">−</button>
      ${item.qtd}
      <button type="button" data-i="${i}" data-q="1" aria-label="Aumentar">+</button></span>`;
    li.querySelector("b").textContent = item.nome;
    li.querySelector("small").textContent = `${item.detalhe} · ${kz(item.preco * item.qtd)}`;
    lista.append(li);
  });
  if (!carrinho.length) lista.innerHTML = "<li>O carrinho está vazio. Escolha um produto.</li>";

  const total = carrinho.reduce((s, i) => s + i.preco * i.qtd, 0);
  const quantos = carrinho.reduce((s, i) => s + i.qtd, 0);
  $("#total").textContent = kz(total);
  $$(".contador").forEach((c) => { c.textContent = quantos; c.hidden = !quantos; });
  try { localStorage.setItem("euny-carrinho", JSON.stringify(carrinho)); } catch (e) { }
  return total;
}

function avisar(texto) {
  const a = $("#aviso");
  a.textContent = texto;
  a.classList.add("visivel");
  clearTimeout(a.t);
  a.t = setTimeout(() => a.classList.remove("visivel"), 2000);
}

// Botões de adicionar: lê nome, detalhe e preço do próprio cartão
$$(".prec-content button").forEach((botao) => {
  botao.setAttribute("aria-label", "Adicionar ao carrinho");
  botao.addEventListener("click", () => {
    const cartao = botao.closest(".products, .card-potes");
    const nome = cartao.querySelector("h5").textContent.trim();
    const detalhe = cartao.querySelector(".qt").textContent.trim();
    const preco = parseInt(cartao.querySelector(".prec").textContent, 10);
    const igual = carrinho.find((i) => i.nome === nome && i.detalhe === detalhe && i.preco === preco);
    if (igual) igual.qtd++;
    else carrinho.push({ nome, detalhe, preco, qtd: 1 });
    desenhar();
    avisar(nome + " adicionado ao carrinho");
  });
});

$("#itens").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  const i = Number(b.dataset.i);
  carrinho[i].qtd += Number(b.dataset.q);
  if (carrinho[i].qtd < 1) carrinho.splice(i, 1);
  desenhar();
});

// Abrir e fechar as janelas
$$("#cart-buttom, .chop-icons").forEach((b) => {
  b.insertAdjacentHTML("beforeend", '<span class="contador" hidden></span>');
  b.addEventListener("click", () => $("#carrinho").showModal());
});
$$("[data-personalizar]").forEach((el) => el.addEventListener("click", (e) => {
  e.preventDefault();
  $("#personalizar").showModal();
}));
$$("[data-fechar]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));

// WhatsApp
const hoje = new Date();
const minimo = new Date(hoje - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$$('input[type="date"]').forEach((d) => (d.min = minimo));
const dataPt = (d) => d.split("-").reverse().join("/");

function enviar(linhas) {
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join("\n"))}`;
  window.open(url, "_blank") || (location.href = url);
}

$("#encomenda").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!carrinho.length) return avisar("Adicione um produto antes de enviar");
  const d = Object.fromEntries(new FormData(e.target));
  if (d.modo === "Entrega" && !d.endereco.trim()) return alert("Escreva o endereço de entrega.");
  enviar([
    "Olá, Euny Sabores! Quero fazer uma encomenda:", "",
    ...carrinho.map((i) => `• ${i.qtd} x ${i.nome} (${i.detalhe}): ${kz(i.preco * i.qtd)}`),
    "", `*Total: ${kz(desenhar())}*`, "",
    `Nome: ${d.nome}`, `Receber: ${d.modo}`,
    ...(d.modo === "Entrega" ? [`Endereço: ${d.endereco}`] : []),
    `Data: ${dataPt(d.data)}`,
    ...(d.obs ? [`Observações: ${d.obs}`] : []),
  ]);
});

$("#pedido-especial").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  enviar([
    "Olá, Euny Sabores! Quero um pedido personalizado:", "",
    `Nome: ${d.nome}`, `Produto: ${d.produto}`, `Ocasião: ${d.ocasiao}`,
    `Quantidade/tamanho: ${d.quantidade}`, `Data: ${dataPt(d.data)}`, `Detalhes: ${d.detalhes}`,
  ]);
});

// Navegação e menu no telemóvel
$$("[data-ir]").forEach((el) => {
  const ir = () => $(el.dataset.ir).scrollIntoView({ behavior: "smooth" });
  el.addEventListener("click", ir);
  el.addEventListener("keydown", (e) => e.key === "Enter" && ir());
});
const menu = $(".links ul");
$(".menu-icons").addEventListener("click", () => menu.classList.toggle("aberto"));
menu.addEventListener("click", () => menu.classList.remove("aberto"));

$("#ano").textContent = hoje.getFullYear();
desenhar();
