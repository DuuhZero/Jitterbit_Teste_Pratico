# API de Pedidos

API REST em Node.js e JavaScript para gerenciar pedidos com persistência em SQLite.

## Requisitos

- Node.js
- npm
- sqlite3

## Instalação

```bash
npm install
```

## Execução

```bash
npm start
```

Servidor em `http://localhost:3000`.

## Documentação (Postman)

A documentação da API está disponível em arquivos do Postman:

- Coleção: `docs/postman/API de Pedidos.postman_collection.json`
- Ambiente local: `docs/postman/local.postman_environment.json`

### Para improtar o arquivo:

1. Abra o Postman.
2. Clique em **Import**.
3. Importe os dois arquivos acima.
4. Selecione o ambiente **API Pedidos - Local**.
5. Execute as requisições da coleção **API de Pedidos**.

### Variáveis usadas

- `baseUrl`: por padrão `http://localhost:3000`
- `orderId`: usado nas rotas com parâmetro (`GET`, `PUT`, `DELETE`)

## Endpoints

### Criar pedido 

- Método: `POST`
- URL: `http://localhost:3000/order`

Ex de entrada:

```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}
```

Persistência no banco (mapeamento):

```json
{
  "orderId": "v10089015vdb-01",
  "value": 10000,
  "creationDate": "2023-07-19T12:24:11.529Z",
  "items": [
    {
      "productId": 2434,
      "quantity": 1,
      "price": 1000
    }
  ]
}
```

### Obter pedido por número 

- Método: `GET`
- URL: `http://localhost:3000/order/:orderId`
- Exemplo: `http://localhost:3000/order/v10089016vdb`

### Listar pedidos 

- Método: `GET`
- URL: `http://localhost:3000/order/list`

### Atualizar pedido 

- Método: `PUT`
- URL: `http://localhost:3000/order/:orderId`
- Exemplo: `http://localhost:3000/order/v10089016vdb`

### Deletar pedido 

- Método: `DELETE`
- URL: `http://localhost:3000/order/:orderId`
- Exemplo: `http://localhost:3000/order/v10089016vdb`

## Estrutura SQL

- Tabela `Order`
  - `orderId`
  - `value`
  - `creationDate`
- Tabela `Items`
  - `orderId`
  - `productId`
  - `quantity`
  - `price`

## Respostas HTTP

- `201` criação com sucesso
- `200` consulta/listagem/atualização com sucesso
- `204` exclusão com sucesso
- `400` payload inválido
- `404` pedido não encontrado
- `409` conflito de chave (pedido já existe)
- `500` erro interno
