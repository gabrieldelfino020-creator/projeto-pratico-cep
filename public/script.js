const campoCep = document.getElementById("cep");
const botao = document.getElementById("botao");
const mensagem = document.getElementById("mensagem");
const resultado = document.getElementById("resultado");

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo || "";
}

async function consultarCep() {
  const cep = campoCep.value.trim();

  resultado.hidden = true;

  if (cep === "") {
    mostrarMensagem("Digite um CEP para consultar.", "erro");
    return;
  }

  mostrarMensagem("Carregando...", "carregando");
  botao.disabled = true;

  try {
    const resposta = await fetch(`/api/cep/${encodeURIComponent(cep)}`);
    const dados = await resposta.json();

    if (!resposta.ok) {
      // Mostra a mensagem de erro enviada pelo backend
      mostrarMensagem(dados.erro, "erro");
      return;
    }

    document.getElementById("r-cep").textContent = dados.cep;
    document.getElementById("r-logradouro").textContent = dados.logradouro || "-";
    document.getElementById("r-bairro").textContent = dados.bairro || "-";
    document.getElementById("r-cidade").textContent = dados.cidade;
    document.getElementById("r-estado").textContent = dados.estado;

    resultado.hidden = false;
    mostrarMensagem("");
  } catch (erro) {
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  } finally {
    botao.disabled = false;
  }
}

botao.addEventListener("click", consultarCep);

campoCep.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    consultarCep();
  }
});