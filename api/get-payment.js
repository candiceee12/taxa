const https = require('https');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Configurações Paradise Pags
  const apiBaseUrl = 'https://multi.paradisepags.com/api/v1';
  const apiKey = 'sk_c5e7f172726e1eed9913b459159dcb3fe47d2231ca4485398bd4fa5393e2e1dc';

  const transactionId = req.query.transactionId || req.body?.transactionId;

  if (!transactionId) {
    return res.status(400).json({
      success: false,
      error: 'Transaction ID é obrigatório'
    });
  }

  return new Promise((resolve) => {
    const url = `${apiBaseUrl}/query.php?action=get_transaction&id=${encodeURIComponent(transactionId)}`;

    const options = {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'Accept': 'application/json'
      },
      method: 'GET'
    };

    const request = https.request(url, options, (apiRes) => {
      let data = '';

      apiRes.on('data', (chunk) => {
        data += chunk;
      });

      apiRes.on('end', () => {
        try {
          const responseData = JSON.parse(data);

          // Verificar se a transação foi paga
          const isPaid =
            responseData.status === 'approved' ||
            responseData.status === 'paid' ||
            responseData.status === 'success';

          res.status(200).json({
            success: true,
            paid: isPaid,
            status: responseData.status || 'pending',
            transaction_id: responseData.transaction_id || responseData.id || transactionId,
            amount: responseData.amount || null,
            created_at: responseData.created_at || null,
            paid_at: responseData.paid_at || null,
            _raw: responseData
          });
          resolve();
        } catch (error) {
          res.status(200).json({
            success: false,
            paid: false,
            status: 'error',
            error: 'Erro ao processar resposta',
            details: data
          });
          resolve();
        }
      });
    });

    request.on('error', (error) => {
      res.status(200).json({
        success: false,
        paid: false,
        status: 'error',
        error: 'Erro na requisição: ' + error.message
      });
      resolve();
    });

    request.end();
  });
};
