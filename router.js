const express = require('express');
const router = express.Router();

router.get('/api/cep/:cep', async (req, res) => {
  // 1. Pega o CEP e remove o hífen
  const cep = req.params.cep.replace('-', '');

  // 2. Valida: precisa ter exatamente 8 dígitos (só números)
  if (!/^\d{8}$/.test(cep)) {
    return res.status(400).json({ erro: 'CEP inválido. Informe exatamente 8 dígitos numéricos.' });
  }

  try {
    // 3. Consulta o ViaCEP com limite de 5 segundos
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(5000)
    });

    // 4. Verifica o status HTTP da resposta
    if (!response.ok) {
      return res.status(502).json({ erro: 'Erro ao consultar o serviço de CEP.' });
    }

    // 5. Interpreta a resposta
    const dados = await response.json();

    // 6. O ViaCEP responde com "erro" quando o CEP não existe
    if (dados.erro) {
      return res.status(404).json({ erro: 'CEP não encontrado.' });
    }

    // 7. Retorna apenas as informações relevantes
    return res.json({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      estado: dados.uf
    });
  } catch (error) {
    // 8. Tratamento de erros
    if (error.name === 'TimeoutError') {
      return res.status(504).json({ erro: 'Tempo limite excedido ao consultar o ViaCEP.' });
    }
    return res.status(500).json({ erro: 'Falha na conexão com o serviço de CEP.' });
  }
});

module.exports = router;