function mapearEntradaParaEntidadePedido(entrada) {
  const itensMapeados = entrada.items.map((item) => ({
    productId: Number(item.idItem),
    quantity: Number(item.quantidadeItem),
    price: Number(item.valorItem)
  }));

  return {
    orderId: entrada.numeroPedido,
    value: Number(entrada.valorTotal),
    creationDate: new Date(entrada.dataCriacao).toISOString(),
    items: itensMapeados
  };
}

module.exports = {
  mapearEntradaParaEntidadePedido
};
