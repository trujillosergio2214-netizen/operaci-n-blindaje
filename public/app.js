const $ = (id) => document.getElementById(id);
let yo = null;

// Habla con el servidor (fetch) y devuelve los datos ya convertidos desde JSON.
async function api(ruta, opciones = {}) {
  const r = await fetch(ruta, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });
  const datos = await r.json();
  if (!r.ok) throw new Error(datos.error || 'Error');
  return datos;
}

function mostrarMensaje(texto) { $('mensaje').textContent = texto; }

function pintarAvisos(avisos) {
  const ul = $('lista-avisos');
  ul.innerHTML = '';
  for (const a of avisos) {
    const li = document.createElement('li');
    // F2: textContent muestra todo como texto, no ejecuta nada
    const autor = document.createElement('b');
    autor.textContent = a.autor;
    li.append(autor, ': ' + a.texto);
    ul.appendChild(li);
  }
}

async function cargarAvisos() { pintarAvisos(await api('/api/avisos')); }

async function cargarNotas() {
  const notas = await api('/api/notas/' + yo.id);
  const ul = $('lista-notas');
  ul.innerHTML = '';
  for (const n of notas) {
    const li = document.createElement('li');
    li.textContent = n.materia + ': ' + n.nota; // F2: texto, no HTML
    ul.appendChild(li);
  }
  if (notas.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Sin notas';
    ul.appendChild(li);
  }
}

async function entrar(persona) {
  yo = persona;
  $('acceso').hidden = true;
  $('panel').hidden = false;
  $('saludo').textContent = 'Hola, ' + yo.usuario;
  await cargarAvisos();
  await cargarNotas();
}

$('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const usuario = $('login-usuario').value;
  const clave = $('login-clave').value;
  try {
    const persona = await api('/api/login', { method: 'POST', body: { usuario, clave } });
    await entrar(persona);
  } catch (err) { mostrarMensaje(err.message); }
});

$('form-registro').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('/api/registro', { method: 'POST', body: {
      usuario: $('reg-usuario').value, clave: $('reg-clave').value, edad: $('reg-edad').value } });
    mostrarMensaje('Cuenta creada. Ya puedes ingresar.');
  } catch (err) { mostrarMensaje(err.message); }
});

$('form-aviso').addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/avisos', { method: 'POST', body: { texto: $('texto-aviso').value } });
  $('texto-aviso').value = '';
  cargarAvisos();
});

$('salir').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); location.reload(); });
