// Importamos la librería Express para crear el servidor
const express = require('express');


const app = express();


const PUERTO = 3000;


app.use(express.json());


app.get('/', (req, res) => {
  res.json({ mensaje: 'API de registro e inicio de sesión funcionando' });
});

app.listen(PUERTO, () => {
  console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
});