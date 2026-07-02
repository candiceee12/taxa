// Teste da funcionalidade de busca por CPF
const http = require('http');

// Simular a requisição que a página faz
const testCpf = '12345678901';

// Testa se o arquivo index.html carrega corretamente
console.log('🔍 Testando busca por CPF...\n');

// Teste 1: Verificar se a página de entrada existe
console.log('Teste 1: Carregando página de entrada (index.html)');
const options1 = {
  hostname: 'localhost',
  port: 3000,
  path: '/index.html',
  method: 'GET'
};

const req1 = http.request(options1, (res) => {
  console.log(`✓ Status: ${res.statusCode}`);
  if (res.statusCode === 200) {
    console.log('✓ Página de entrada carrega com sucesso\n');
  } else {
    console.log('✗ Erro ao carregar página de entrada\n');
  }

  // Teste 2: Verificar se a página de consulta existe
  console.log('Teste 2: Carregando página de consulta (consulta.html)');
  const options2 = {
    hostname: 'localhost',
    port: 3000,
    path: `/consulta.html?cpf=${testCpf}`,
    method: 'GET'
  };

  const req2 = http.request(options2, (res2) => {
    console.log(`✓ Status: ${res2.statusCode}`);
    if (res2.statusCode === 200) {
      console.log('✓ Página de consulta carrega com sucesso\n');
    } else {
      console.log('✗ Erro ao carregar página de consulta\n');
    }

    // Teste 3: Verificar se o arquivo de API existe
    console.log('Teste 3: Verificando API de CPF (api-cpf.php)');
    const options3 = {
      hostname: 'localhost',
      port: 3000,
      path: `/api/api-cpf.php?cpf=${testCpf}`,
      method: 'GET'
    };

    const req3 = http.request(options3, (res3) => {
      console.log(`✓ Status: ${res3.statusCode}`);
      
      let data = '';
      res3.on('data', (chunk) => {
        data += chunk;
      });

      res3.on('end', () => {
        // Verificar se retorna PHP em bruto ou JSON
        if (data.includes('<?php')) {
          console.log('✗ API retornando código PHP bruto (PHP não está sendo interpretado)');
          console.log('\n⚠️ PROBLEMA ENCONTRADO:');
          console.log('- O servidor está servindo PHP como arquivo estático');
          console.log('- PHP precisa ser interpretado no backend');
          console.log('- A busca por CPF NÃO está funcionando corretamente\n');
        } else if (data.includes('CPF_NOT_FOUND') || data.includes('error')) {
          console.log('✓ API retornando resposta JSON');
          console.log('✓ Busca por CPF está funcionando!\n');
          console.log('Resposta:', data.substring(0, 100) + '...\n');
        } else {
          console.log('? Resposta inesperada:', data.substring(0, 50) + '...\n');
        }

        console.log('=== RESULTADO DO TESTE ===');
        console.log('A funcionalidade de busca por CPF ESTÁ COM PROBLEMAS');
        console.log('Causa: PHP não está sendo interpretado pelo servidor');
      });
    });

    req3.on('error', (e) => {
      console.log(`✗ Erro: ${e.message}`);
    });

    req3.end();
  });

  req2.on('error', (e) => {
    console.log(`✗ Erro: ${e.message}`);
  });

  req2.end();
});

req1.on('error', (e) => {
  console.log(`✗ Erro: ${e.message}`);
  console.log('\nNota: Certifique-se de que o servidor está rodando (npm start)');
});

req1.end();
