# Cartelera del Colegio Mirador — versión corregida (Operación Blindaje)

App de práctica de seguridad web con los 7 fallos (F1–F7) corregidos.
Solo para usar en `localhost`.

## Cómo correrla

Requiere Node.js 22.5 o superior (`node -v`).

```
npm install
npm start
```

Abrir http://localhost:3000

## Usuarios de prueba

| Usuario | Clave | Rol |
|---|---|---|
| ana | ana-clave-larga | estudiante (id 101) |
| luis | luis-clave-2008 | estudiante (id 102) |
| profe | profe-clave-123 | profesor |

## Correcciones aplicadas

| Fallo | Corrección | Archivo |
|---|---|---|
| F1 | Validación del registro en el servidor | server.js |
| F2 | `textContent` en vez de `innerHTML` | public/app.js |
| F3 | Consulta SQL con parámetros (`?`) | server.js |
| F4 | Claves con hash bcrypt | db.js, server.js |
| F5 | Cookie con HttpOnly, SameSite=Lax y vencimiento de 15 min | server.js |
| F6 | Control de acceso: solo ves tus notas (403) | server.js |
| F7 | Sin claves en LocalStorage | public/app.js, public/index.html |
