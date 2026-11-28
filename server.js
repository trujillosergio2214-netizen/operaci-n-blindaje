// Cartelera del Colegio Mirador — VERSIÓN CORREGIDA (F1–F7).
const express = require('express');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// ---------- Sesiones ----------
const sesiones = {}; // token -> { id, usuario, rol, vence }

function leerCookie(req, nombre) {
  const partes = (req.headers.cookie || '').split(';');
  for (const p of partes) {
    const [k, v] = p.trim().split('=');
    if (k === nombre) return v;
  }
  return null;
}

// F5: la sesión vence a los 15 minutos
function usuarioActual(req) {
  const token = leerCookie(req, 'sesion');
  const s = sesiones[token];
  if (!s) return null;
  if (s.vence < Date.now()) { delete sesiones[token]; return null; }
  return s;
}

// ---------- Registro e ingreso ----------
// F1: el servidor revisa cada dato antes de guardarlo
function validarRegistro({ usuario, clave, edad }) {
  if (typeof usuario !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(usuario)) {
    return 'Usuario: 3 a 20 letras, números o guion bajo';
  }
  if (typeof clave !== 'string' || clave.length < 10) {
    return 'La clave debe tener al menos 10 caracteres';
  }
  const e = Number(edad);
  if (!Number.isInteger(e) || e < 10 || e > 100) {
    return 'La edad debe estar entre 10 y 100';
  }
  return null; // null significa: todo bien
}

app.post('/api/registro', (req, res) => {
  const problema = validarRegistro(req.body || {});
  if (problema) return res.status(400).json({ error: problema });
  const { usuario, clave, edad } = req.body;
  try {
    // F4: se guarda el hash, nunca la clave
    db.prepare('INSERT INTO usuarios (usuario, clave_hash, rol, edad) VALUES (?, ?, ?, ?)')
      .run(usuario, bcrypt.hashSync(clave, 10), 'estudiante', Number(edad));
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: 'No se pudo crear la cuenta' });
  }
});

app.post('/api/login', (req, res) => {
  const { usuario, clave } = req.body || {};
  if (typeof usuario !== 'string' || typeof clave !== 'string') {
    return res.status(400).json({ error: 'Datos inválidos' });
  }
  // F3: consulta con parámetro (?), el valor viaja aparte
  const fila = db.prepare('SELECT * FROM usuarios WHERE usuario = ?').get(usuario);
  // F4: se compara con el hash; mismo mensaje para usuario malo y clave mala
  if (!fila || !bcrypt.compareSync(clave, fila.clave_hash)) {
    return res.status(401).json({ error: 'Usuario o clave incorrectos' });
  }

  // F5: token largo, vencimiento y cookie con banderas
  const token = crypto.randomBytes(32).toString('hex');
  sesiones[token] = { id: fila.id, usuario: fila.usuario, rol: fila.rol,
    vence: Date.now() + 15 * 60 * 1000 }; // 15 minutos
  res.setHeader('Set-Cookie',
    'sesion=' + token + '; Path=/; Max-Age=900; HttpOnly; SameSite=Lax');
  res.json({ id: fila.id, usuario: fila.usuario, rol: fila.rol });
});

app.post('/api/logout', (req, res) => {
  delete sesiones[leerCookie(req, 'sesion')];
  res.json({ ok: true });
});

// ---------- Cartelera ----------
app.get('/api/avisos', (req, res) => {
  const filas = db.prepare(
    'SELECT avisos.id, avisos.texto, usuarios.usuario AS autor FROM avisos JOIN usuarios ON usuarios.id = avisos.autor_id ORDER BY avisos.id DESC'
  ).all();
  res.json(filas);
});

app.post('/api/avisos', (req, res) => {
  const u = usuarioActual(req);
  if (!u) return res.status(401).json({ error: 'Ingresa primero' });
  db.prepare('INSERT INTO avisos (autor_id, texto) VALUES (?, ?)').run(u.id, req.body.texto);
  res.json({ ok: true });
});

// ---------- Notas ----------
app.get('/api/notas/:id', (req, res) => {
  const u = usuarioActual(req);
  if (!u) return res.status(401).json({ error: 'Ingresa primero' });
  // F6: solo puedes ver tus propias notas
  const id = Number(req.params.id); // en la dirección llega como TEXTO
  if (id !== u.id) return res.status(403).json({ error: 'No tienes permiso' });
  const filas = db.prepare('SELECT materia, nota FROM notas WHERE usuario_id = ?').all(id);
  res.json(filas);
});

const PUERTO = process.env.PORT || 3000;
app.listen(PUERTO, () => console.log('Cartelera en http://localhost:' + PUERTO));
