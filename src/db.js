const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const caminhoBanco = path.join(__dirname, '..', 'data', 'orders.db');
const banco = new sqlite3.Database(caminhoBanco);

function inicializarBancoDados() {
  return new Promise((resolve, reject) => {
    banco.serialize(() => {
      banco.run(
        `CREATE TABLE IF NOT EXISTS "Order" (
          orderId TEXT PRIMARY KEY,
          value REAL NOT NULL,
          creationDate TEXT NOT NULL
        )`,
        (erroPedido) => {
          if (erroPedido) {
            reject(erroPedido);
            return;
          }

          banco.run(
            `CREATE TABLE IF NOT EXISTS Items (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              orderId TEXT NOT NULL,
              productId INTEGER NOT NULL,
              quantity INTEGER NOT NULL,
              price REAL NOT NULL,
              FOREIGN KEY(orderId) REFERENCES "Order"(orderId) ON DELETE CASCADE
            )`,
            (erroItens) => {
              if (erroItens) {
                reject(erroItens);
                return;
              }

              resolve();
            }
          );
        }
      );
    });
  });
}

function executar(query, params = []) {
  return new Promise((resolve, reject) => {
    banco.run(query, params, function aoExecutar(erro) {
      if (erro) {
        reject(erro);
        return;
      }

      resolve({ changes: this.changes, lastID: this.lastID });
    });
  });
}

function obter(query, params = []) {
  return new Promise((resolve, reject) => {
    banco.get(query, params, (erro, linha) => {
      if (erro) {
        reject(erro);
        return;
      }

      resolve(linha || null);
    });
  });
}

function obterTodos(query, params = []) {
  return new Promise((resolve, reject) => {
    banco.all(query, params, (erro, linhas) => {
      if (erro) {
        reject(erro);
        return;
      }

      resolve(linhas);
    });
  });
}

module.exports = {
  inicializarBancoDados,
  executar,
  obter,
  obterTodos
};
