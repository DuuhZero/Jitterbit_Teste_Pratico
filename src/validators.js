function validarPayloadCriacaoPedido(corpo) {
  if (!corpo || typeof corpo !== 'object') {
    return 'Body da requisição inválido.';
  }

  const { numeroPedido, valorTotal, dataCriacao, items } = corpo;

  if (!numeroPedido || typeof numeroPedido !== 'string') {
    return 'O campo numeroPedido é obrigatório e deve ser texto.';
  }

  if (valorTotal === undefined || Number.isNaN(Number(valorTotal))) {
    return 'O campo valorTotal é obrigatório e deve ser numérico.';
  }

  if (!dataCriacao || Number.isNaN(new Date(dataCriacao).getTime())) {
    return 'O campo dataCriacao é obrigatório e deve ser uma data válida.';
  }

  if (!Array.isArray(items) || items.length === 0) {
    return 'O campo items é obrigatório e deve conter pelo menos um item.';
  }

  for (const item of items) {
    if (!item.idItem || Number.isNaN(Number(item.idItem))) {
      return 'Cada item deve possuir idItem numérico.';
    }

    if (item.quantidadeItem === undefined || Number.isNaN(Number(item.quantidadeItem))) {
      return 'Cada item deve possuir quantidadeItem numérico.';
    }

    if (item.valorItem === undefined || Number.isNaN(Number(item.valorItem))) {
      return 'Cada item deve possuir valorItem numérico.';
    }
  }

  return null;
}

module.exports = {
  validarPayloadCriacaoPedido
};
