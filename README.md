# API de Registro e Inicio de Sesión

Evidencia GA7-220501096-AA5-EV01 - SENA
Autora: Lizzy Martínez

## Tecnologías
- Node.js
- Express
- bcryptjs (cifrado de contraseñas)

## Cómo ejecutar
1. npm install
2. node index.js
3. El servidor queda en http://localhost:3000

## Servicios (endpoints)
| Método | Ruta      | Descripción              |
|--------|-----------|--------------------------|
| POST   | /registro | Registra un usuario      |
| POST   | /login    | Inicia sesión            |

Ejemplo de datos a enviar:
{ "usuario": "lizzy", "contrasena": "123456" }

## Validaciones
- Usuario y contraseña obligatorios
- Usuario de mínimo 3 caracteres
- Contraseña de mínimo 6 caracteres
- No se permiten usuarios repetidos
- Contraseñas guardadas cifradas