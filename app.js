const express = require('express');
const { inicializarBancoDados, executar, obter, obterTodos } = require('./src/db');
const { mapearEntradaParaEntidadePedido } = require('./src/orderMapper');
const { validarPayloadCriacaoPedido } = require('./src/validators');

const app = express();
const PORT = 3000;

app.use(express.json());

async function obterPedidoComItens(orderId) {
  const pedido = await obter('SELECT orderId, value, creationDate FROM "Order" WHERE orderId = ?', [orderId]);

  if (!pedido) {
    return null;
  }

  const itens = await obterTodos(
    'SELECT productId, quantity, price FROM Items WHERE orderId = ? ORDER BY id ASC',
    [orderId]
  );

  return {
    orderId: pedido.orderId,
    value: pedido.value,
    creationDate: pedido.creationDate,
    items: itens
  };
}

app.post('/order', async (req, res) => {
  try {
    const erroValidacao = validarPayloadCriacaoPedido(req.body);

    if (erroValidacao) {
      return res.status(400).json({ erro: erroValidacao });
    }

    const pedidoMapeado = mapearEntradaParaEntidadePedido(req.body);

    await executar('BEGIN TRANSACTION');

    try {
      await executar(
        'INSERT INTO "Order" (orderId, value, creationDate) VALUES (?, ?, ?)',
        [pedidoMapeado.orderId, pedidoMapeado.value, pedidoMapeado.creationDate]
      );

      for (const item of pedidoMapeado.items) {
        await executar(
          'INSERT INTO Items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)',
          [pedidoMapeado.orderId, item.productId, item.quantity, item.price]
        );
      }

      await executar('COMMIT');
    } catch (erroTransacao) {
      await executar('ROLLBACK');
      throw erroTransacao;
    }

    return res.status(201).json(pedidoMapeado);
  } catch (erro) {
    if (erro && erro.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ erro: 'Já existe um pedido com esse orderId.' });
    }

    return res.status(500).json({ erro: 'Erro interno ao criar pedido.' });
  }
});

app.get('/order/list', async (req, res) => {
  try {
    const pedidos = await obterTodos('SELECT orderId FROM "Order" ORDER BY creationDate DESC');
    const resultado = [];

    for (const pedido of pedidos) {
      const pedidoCompleto = await obterPedidoComItens(pedido.orderId);
      if (pedidoCompleto) {
        resultado.push(pedidoCompleto);
      }
    }

    return res.status(200).json(resultado);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno ao listar pedidos.' });
  }
});

app.get('/order/:orderId', async (req, res) => {
  try {
    const pedido = await obterPedidoComItens(req.params.orderId);

    if (!pedido) {
      return res.status(404).json({ erro: 'Pedido não encontrado.' });
    }

    return res.status(200).json(pedido);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno ao buscar pedido.' });
  }
});

app.put('/order/:orderId', async (req, res) => {
  try {
    const erroValidacao = validarPayloadCriacaoPedido(req.body);

    if (erroValidacao) {
      return res.status(400).json({ erro: erroValidacao });
    }

    const pedidoExistente = await obter('SELECT orderId FROM "Order" WHERE orderId = ?', [req.params.orderId]);

    if (!pedidoExistente) {
      return res.status(404).json({ erro: 'Pedido não encontrado.' });
    }

    const pedidoMapeado = mapearEntradaParaEntidadePedido(req.body);

    if (pedidoMapeado.orderId !== req.params.orderId) {
      return res.status(400).json({ erro: 'numeroPedido deve ser igual ao parâmetro da URL para atualização.' });
    }

    await executar('BEGIN TRANSACTION');

    try {
      await executar('UPDATE "Order" SET value = ?, creationDate = ? WHERE orderId = ?', [
        pedidoMapeado.value,
        pedidoMapeado.creationDate,
        req.params.orderId
      ]);

      await executar('DELETE FROM Items WHERE orderId = ?', [req.params.orderId]);

      for (const item of pedidoMapeado.items) {
        await executar(
          'INSERT INTO Items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)',
          [pedidoMapeado.orderId, item.productId, item.quantity, item.price]
        );
      }

      await executar('COMMIT');
    } catch (erroTransacao) {
      await executar('ROLLBACK');
      throw erroTransacao;
    }

    return res.status(200).json(pedidoMapeado);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno ao atualizar pedido.' });
  }
});

app.delete('/order/:orderId', async (req, res) => {
  try {
    const pedidoExistente = await obter('SELECT orderId FROM "Order" WHERE orderId = ?', [req.params.orderId]);

    if (!pedidoExistente) {
      return res.status(404).json({ erro: 'Pedido não encontrado.' });
    }

    await executar('BEGIN TRANSACTION');

    try {
      await executar('DELETE FROM Items WHERE orderId = ?', [req.params.orderId]);
      await executar('DELETE FROM "Order" WHERE orderId = ?', [req.params.orderId]);
      await executar('COMMIT');
    } catch (erroTransacao) {
      await executar('ROLLBACK');
      throw erroTransacao;
    }

    return res.status(204).send();
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno ao deletar pedido.' });
  }
});

app.use((req, res) => {
  return res.status(404).json({ erro: 'Rota não encontrada.' });
});

inicializarBancoDados()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API rodando em http://localhost:${PORT}`);
    });
  })
  .catch(() => {
    console.error('Falha ao inicializar banco de dados.');
    process.exit(1);
  });
