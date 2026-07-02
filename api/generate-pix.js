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
  const productHash = 'prod_0d2ba51f3018db4a3';
  const accountId = 5279;

  const customerName = (req.query.customer_name || req.body?.customer_name || '').trim();
  const customerCpf = (req.query.customer_cpf || req.body?.customer_cpf || '').replace(/\D/g, '');
  const customerEmail = req.query.customer_email || req.body?.customer_email || 'cliente@example.com';
  const customerPhone = (req.query.customer_phone || req.body?.customer_phone || '11999999999').replace(/\D/g, '');
  const amount = parseInt(req.query.amount || req.body?.amount || '16932');

  if (!customerName) {
    return res.status(400).json({ success: false, error: 'Nome do cliente é obrigatório' });
  }

  if (!customerCpf) {
    return res.status(400).json({ success: false, error: 'CPF é obrigatório' });
  }

  // Referência única para a transação
  const reference = `ACC${accountId}-REF-${Math.random().toString(36).substring(2, 14).toUpperCase()}`;

  // Payload Paradise Pags
  const payload = {
    amount: amount,
    description: customerName,
    reference: reference,
    source: 'api_externa',
    product_hash: productHash,
    product_id: productHash,
    customer: {
      name: customerName,
      email: customerEmail,
      phone: customerPhone,
      document: customerCpf
    }
  };

  return new Promise((resolve) => {
    const url = `${apiBaseUrl}/transaction.php`;
    const postData = JSON.stringify(payload);

    const options = {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      method: 'POST'
    };

    const request = https.request(url, options, (apiRes) => {
      let data = '';

      apiRes.on('data', (chunk) => {
        data += chunk;
      });

      apiRes.on('end', () => {
        try {
          const responseData = JSON.parse(data);

          if (apiRes.statusCode >= 200 && apiRes.statusCode < 300 && responseData.status === 'success') {
            const pixCode =
              responseData.qr_code ||
              responseData.pix_code ||
              responseData.copy_paste ||
              responseData.pix_copy_paste ||
              responseData.emv ||
              responseData.br_code ||
              responseData.qrcode ||
              responseData.pix?.qr_code ||
              responseData.pix?.copy_paste ||
              responseData.pix?.emv ||
              responseData.payment?.qr_code ||
              responseData.payment?.copy_paste ||
              responseData.transaction?.qr_code ||
              responseData.transaction?.copy_paste ||
              '';

            const qrBase64 =
              responseData.qr_code_base64 ||
              responseData.pix?.qr_code_base64 ||
              responseData.payment?.qr_code_base64 ||
              responseData.transaction?.qr_code_base64 ||
              '';

            res.status(200).json({
              success: true,
              pixCode: pixCode,
              pix_code: pixCode,
              transaction_id: responseData.transaction_id || reference,
              transactionId: responseData.transaction_id || reference,
              order_id: responseData.id || reference,
              orderId: responseData.id || reference,
              amount: amount / 100,
              status: 'pending',
              gateway: 'paradise',
              qr_code_base64: qrBase64,
              _raw: responseData
            });
            resolve();
          } else {
            const msg = responseData.message || responseData.error || 'Erro ao gerar PIX na Paradise Pags';
            res.status(apiRes.statusCode || 400).json({
              success: false,
              error: msg,
              response: responseData,
              payload: payload
            });
            resolve();
          }
        } catch (error) {
          res.status(500).json({
            success: false,
            error: 'Erro ao processar resposta',
            details: data
          });
          resolve();
        }
      });
    });

    request.on('error', (error) => {
      res.status(500).json({
        success: false,
        error: 'Erro na requisição: ' + error.message
      });
      resolve();
    });

    request.write(postData);
    request.end();
  });
};
