const mysql = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'u136811349_box',
    password: 'Piu103202*',
    database: 'u136811349_xbox',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log('--- STATUS X-BOX: BANCO DE DADOS CONECTADO ---');

module.exports = db.promise(); // Usando promise para facilitar o código