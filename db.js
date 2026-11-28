// Base de datos en memoria: se reinicia cada vez que arrancas el servidor.
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
const db = new DatabaseSync(':memory:');

db.exec(`
  CREATE TABLE usuarios (
    id INTEGER PRIMARY KEY,
    usuario TEXT UNIQUE,
    clave_hash TEXT,
    rol TEXT,
    edad INTEGER
  );
  CREATE TABLE avisos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    autor_id INTEGER,
    texto TEXT
  );
  CREATE TABLE notas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER,
    materia TEXT,
    nota REAL
  );
`);

const addUsuario = db.prepare('INSERT INTO usuarios (id, usuario, clave_hash, rol, edad) VALUES (?, ?, ?, ?, ?)');
// F4 CORREGIDO: se guarda el hash bcrypt (con sal), nunca la clave.
// Claves de ejemplo: profe-clave-123 | ana-clave-larga | luis-clave-2008
addUsuario.run(2, 'profe', bcrypt.hashSync('profe-clave-123', 10), 'profesor', 35);
addUsuario.run(101, 'ana', bcrypt.hashSync('ana-clave-larga', 10), 'estudiante', 15);
addUsuario.run(102, 'luis', bcrypt.hashSync('luis-clave-2008', 10), 'estudiante', 16);

const addAviso = db.prepare('INSERT INTO avisos (autor_id, texto) VALUES (?, ?)');
addAviso.run(2, 'Mañana hay izada de bandera a las 7:00 a. m.');
addAviso.run(2, 'Recuerden traer el trabajo de ciencias.');
addAviso.run(2, 'La feria de la ciencia es el viernes en el patio.');

const addNota = db.prepare('INSERT INTO notas (usuario_id, materia, nota) VALUES (?, ?, ?)');
addNota.run(101, 'Matemáticas', 4.2);
addNota.run(101, 'Ciencias', 3.8);
addNota.run(102, 'Matemáticas', 2.9);
addNota.run(102, 'Ciencias', 3.5);

module.exports = db;
