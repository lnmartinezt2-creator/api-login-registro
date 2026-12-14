// Importamos la librería Express para crear el servidor
const express = require('express');

// NUEVO: fs permite leer y escribir archivos (viene incluido en Node)
const fs = require('fs');

// NUEVO: bcryptjs sirve para cifrar las contraseñas
const bcrypt = require('bcryptjs');

// Creamos la aplicación
const app = express();

// Puerto donde va a funcionar el servidor
const PUERTO = 3000;

// NUEVO: archivo donde se guardarán los usuarios registrados
const ARCHIVO_USUARIOS = './usuarios.json';

// Permite que el servidor entienda datos en formato JSON
app.use(express.json());

// NUEVO: función que lee los usuarios guardados en el archivo
function leerUsuarios() {
  // Si el archivo todavía no existe, devolvemos una lista vacía
  if (!fs.existsSync(ARCHIVO_USUARIOS)) {
    return [];
  }
  const datos = fs.readFileSync(ARCHIVO_USUARIOS, 'utf-8');
  return JSON.parse(datos);
}

// NUEVO: función que guarda la lista de usuarios en el archivo
function guardarUsuarios(usuarios) {
  fs.writeFileSync(ARCHIVO_USUARIOS, JSON.stringify(usuarios, null, 2));
}

// Ruta de prueba para comprobar que el servidor funciona
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de registro e inicio de sesión funcionando' });
});

// NUEVO: servicio de REGISTRO
// Recibe un usuario y una contraseña y los guarda
app.post('/registro', async (req, res) => {
  // Tomamos los datos que envía el cliente
  const { usuario, contrasena } = req.body;

  // Leemos los usuarios que ya existen
  const usuarios = leerUsuarios();

  // Ciframos la contraseña antes de guardarla
  const contrasenaCifrada = await bcrypt.hash(contrasena, 10);

  // Agregamos el nuevo usuario a la lista y la guardamos
  usuarios.push({ usuario: usuario, contrasena: contrasenaCifrada });
  guardarUsuarios(usuarios);

  // Respondemos que todo salió bien (201 = creado)
  res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
});
// Servicio de INICIO DE SESIÓN
// Recibe un usuario y una contraseña y verifica si son correctos
app.post('/login', async (req, res) => {
  // Tomamos los datos que envía el cliente
  const { usuario, contrasena } = req.body;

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

// Encendemos el servidor
app.listen(PUERTO, () => {
  console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
});

