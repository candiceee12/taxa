<?php
function gerarPixParadise($customerName, $customerCpf, $customerEmail = 'cliente@example.com', $customerPhone = '11999999999', $amount = '16932') {
    $apiBaseUrl = 'https://multi.paradisepags.com/api/v1';
    $apiKey = 'sk_c5e7f172726e1eed9913b459159dcb3fe47d2231ca4485398bd4fa5393e2e1dc';
    $productHash = 'prod_0d2ba51f3018db4a3';
    $accountId = 5279;

    if (!trim($customerName)) {
        return ['success' => false, 'error' => 'Nome do cliente é obrigatório'];
    }
    if (!$customerCpf) {
        return ['success' => false, 'error' => 'CPF é obrigatório'];
    }

    $customerCpf = preg_replace('/\D/', '', $customerCpf);
    $customerPhone = preg_replace('/\D/', '', $customerPhone);

    $reference = 'ACC' . $accountId . '-REF-' . strtoupper(substr(md5($customerCpf . time()), 0, 12));

    $payload = [
        'amount' => (int)$amount,
        'description' => trim($customerName),
        'reference' => $reference,
        'source' => 'api_externa',
        'product_hash' => $productHash,
        'product_id' => $productHash,
        'customer' => [
            'name' => trim($customerName),
            'email' => $customerEmail,
            'phone' => $customerPhone,
            'document' => $customerCpf
        ]
    ];

    $url = $apiBaseUrl . '/transaction.php';
    $ch = curl_init($url);

    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'X-API-Key: ' . $apiKey,
            'Accept: application/json'
        ],
        CURLOPT_TIMEOUT => 30,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_SSL_VERIFYPEER => false
    ]);

    $resp = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);

    if ($err) {
        return ['success' => false, 'error' => 'Erro na comunicação com a Paradise Pags', 'message' => $err];
    }

    $dat = json_decode($resp, true);

    if ($code >= 200 && $code < 300 && isset($dat['status']) && $dat['status'] === 'success') {
        $pixCode = $dat['qr_code'] ?? '';
        return [
            'success' => true,
            'pixCode' => $pixCode,
            'pix_code' => $pixCode,
            'pix_qrcode_url' => 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=' . urlencode($pixCode),
            'transaction_id' => $dat['transaction_id'] ?? $reference,
            'transactionId' => $dat['transaction_id'] ?? $reference,
            'order_id' => $dat['id'] ?? $reference,
            'orderId' => $dat['id'] ?? $reference,
            'amount' => ((int)$amount) / 100,
            'status' => 'pending',
            'gateway' => 'paradise',
            'qr_code_base64' => $dat['qr_code_base64'] ?? ''
        ];
    }

    $msg = $dat['message'] ?? ($dat['error'] ?? 'Erro ao gerar PIX na Paradise Pags');
    return ['success' => false, 'error' => $msg, 'response' => $dat, 'payload' => $payload];
}
?>
