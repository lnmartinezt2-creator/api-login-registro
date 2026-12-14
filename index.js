// Importamos la librería Express para crear el servidor
const express = require('express');

// fs permite leer y escribir archivos (viene incluido en Node)
const fs = require('fs');

// bcryptjs sirve para cifrar las contraseñas
const bcrypt = require('bcryptjs');

// Creamos la aplicación
const app = express();

// Puerto donde va a funcionar el servidor
const PUERTO = 3000;

// Archivo donde se guardan los usuarios registrados
const ARCHIVO_USUARIOS = './usuarios.json';

// Permite que el servidor entienda datos en formato JSON
app.use(express.json());

// -----------------------------------------------
// FUNCIONES DE APOYO
// -----------------------------------------------

// Lee los usuarios guardados en el archivo
function leerUsuarios() {
  // Si el archivo todavía no existe, devolvemos una lista vacía
  if (!fs.existsSync(ARCHIVO_USUARIOS)) {
    return [];
  }
  const datos = fs.readFileSync(ARCHIVO_USUARIOS, 'utf-8');
  return JSON.parse(datos);
}

// Guarda la lista de usuarios en el archivo
function guardarUsuarios(usuarios) {
  fs.writeFileSync(ARCHIVO_USUARIOS, JSON.stringify(usuarios, null, 2));
}

// -----------------------------------------------
// RUTA DE PRUEBA
// -----------------------------------------------

// Comprueba que el servidor está funcionando
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de registro e inicio de sesión funcionando' });
});

// -----------------------------------------------
// SERVICIO DE REGISTRO
// Recibe un usuario y una contraseña, los valida y los guarda
// -----------------------------------------------
app.post('/registro', async (req, res) => {
  // Tomamos los datos que envía el cliente
  const { usuario, contrasena } = req.body;

  // VALIDACIÓN 1: los dos campos son obligatorios
  if (!usuario || !contrasena) {
    return res.status(400).json({ mensaje: 'El usuario y la contraseña son obligatorios' });
  }

  // VALIDACIÓN 2: el usuario debe tener al menos 3 caracteres
  if (usuario.trim().length < 3) {
    return res.status(400).json({ mensaje: 'El usuario debe tener mínimo 3 caracteres' });
  }

  // VALIDACIÓN 3: la contraseña debe tener al menos 6 caracteres
  if (contrasena.length < 6) {
    return res.status(400).json({ mensaje: 'La contraseña debe tener mínimo 6 caracteres' });
  }

  // Leemos los usuarios que ya existen
  const usuarios = leerUsuarios();

  // VALIDACIÓN 4: el usuario no puede estar repetido (409 = conflicto)
  const yaExiste = usuarios.find(u => u.usuario === usuario);
  if (yaExiste) {
    return res.status(409).json({ mensaje: 'El usuario ya está registrado' });
  }

  // Ciframos la contraseña antes de guardarla
  const contrasenaCifrada = await bcrypt.hash(contrasena, 10);

  // Agregamos el nuevo usuario a la lista y la guardamos
  usuarios.push({ usuario: usuario, contrasena: contrasenaCifrada });
  guardarUsuarios(usuarios);

  // Respondemos que todo salió bien (201 = creado)
  res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
});

// -----------------------------------------------
// SERVICIO DE INICIO DE SESIÓN
// Recibe un usuario y una contraseña y verifica si son correctos
// -----------------------------------------------
app.post('/login', async (req, res) => {
  // Tomamos los datos que envía el cliente
  const { usuario, contrasena } = req.body;

  // VALIDACIÓN: los dos campos son obligatorios
  if (!usuario || !contrasena) {
    return res.status(400).json({ mensaje: 'El usuario y la contraseña son obligatorios' });
  }

  // Leemos los usuarios registrados
  const usuarios = leerUsuarios();

  // Buscamos si existe un usuario con ese nombre
  const usuarioEncontrado = usuarios.find(u => u.usuario === usuario);

  // Si no existe, la autenticación falla (401 = no autorizado)
  if (!usuarioEncontrado) {
    return res.status(401).json({ mensaje: 'Error en la autenticación' });
  }

  // Comparamos la contraseña escrita con la contraseña cifrada guardada
  const contrasenaCorrecta = await bcrypt.compare(contrasena, usuarioEncontrado.contrasena);

  // Si la contraseña no coincide, la autenticación falla
  if (!contrasenaCorrecta) {
    return res.status(401).json({ mensaje: 'Error en la autenticación' });
  }

  // Si todo coincide, la autenticación es correcta
  res.json({ mensaje: 'Autenticación satisfactoria' });
});

// -----------------------------------------------
// ENCENDEMOS EL SERVIDOR
// -----------------------------------------------
app.listen(PUERTO, () => {
  console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
});