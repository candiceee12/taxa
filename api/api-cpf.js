const https = require('https');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');

  const cpf = (req.query.cpf || '').replace(/\D/g, '');

  if (!cpf) {
    return res.status(400).json({ error: 'CPF não informado' });
  }

  return new Promise((resolve) => {
    const url = `https://api.cpf-brasil.org/cpf/${cpf}`;

    const options = {
      headers: {
        'X-API-Key': '0f5609379febc57cfa41707100964838bed9bf31df8c13ce85a8e04524ca5638'
      }
    };

    https.get(url, options, (apiRes) => {
      let data = '';

      apiRes.on('data', (chunk) => {
        data += chunk;
      });

      apiRes.on('end', () => {
        try {
          const responseData = JSON.parse(data);

          if (responseData && responseData.data) {
            const mappedData = {
              success: true,
              nome: responseData.data.NOME || '',
              NOME: responseData.data.NOME || '',
              cpf: cpf,
              CPF: cpf,
              nascimento: responseData.data.NASC || null,
              NASCIMENTO: responseData.data.NASC || null,
              mae: responseData.data.NOME_MAE || null,
              MAE: responseData.data.NOME_MAE || null,
              nome_mae: responseData.data.NOME_MAE || null,
              sexo: responseData.data.SEXO || null,
              SEXO: responseData.data.SEXO || null,
            };
            res.status(200).json(mappedData);
          } else {
            res.status(200).json(responseData);
          }
          resolve();
        } catch (error) {
          res.status(200).json({ error: 'Erro ao processar resposta', details: data });
          resolve();
        }
      });
    }).on('error', (error) => {
      res.status(500).json({ success: false, error: 'Erro na requisição: ' + error.message });
      resolve();
    });
  });
};
