import Server from "./classes/server";
import userRoutes from "./routes/usuario";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import PostRoutes from "./routes/post";
import fileRoutes from "./routes/file";
import fileUpload from 'express-fileupload';
import cors from 'cors';
import path from 'path';
import express from 'express';


const server = new Server();

//Construyendo cors
server.app.use( cors({ origin:true, credentials:true}));
//Body parser
server.app.use( bodyParser.urlencoded({extended:true}));
server.app.use( bodyParser.json() );
//FileUpload
server.app.use( fileUpload({ useTempFiles:true}));

//  MUY IMPORTANTE: Hacer accesible la carpeta de descargas vía URL
// Ejemplo: http://localhost:3000/uploads/nombre-del-archivo.jpg
server.app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


//Rutas de mi app
server.app.use('/user', userRoutes);
server.app.use('/post', PostRoutes);
server.app.use('/file', fileRoutes);

//conectar DB, y recibe error en caso de que hubiera 
mongoose.connect('mongodb://127.0.0.1:27017/dbapp',).then(() => 
  console.log('Conectado a MongoDB con éxito'))
  .catch((error) => console.error('Error de conexión:', error));
  
server.app.get('/', (req, res) => {
    res.json({ ok: true, mensaje: 'Backend funcionando correctamente' });
});

//levantar express
server.start( () =>{
console.log( `Servidor corriendo en el puerto ${ server.port }` );

});