"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const server_1 = __importDefault(require("./classes/server"));
const usuario_1 = __importDefault(require("./routes/usuario"));
const mongoose_1 = __importDefault(require("mongoose"));
const body_parser_1 = __importDefault(require("body-parser"));
const post_1 = __importDefault(require("./routes/post"));
const file_1 = __importDefault(require("./routes/file"));
const express_fileupload_1 = __importDefault(require("express-fileupload"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const server = new server_1.default();
//Construyendo cors
server.app.use((0, cors_1.default)({ origin: true, credentials: true }));
//Body parser
server.app.use(body_parser_1.default.urlencoded({ extended: true }));
server.app.use(body_parser_1.default.json());
//FileUpload
server.app.use((0, express_fileupload_1.default)({ useTempFiles: true }));
//  MUY IMPORTANTE: Hacer accesible la carpeta de descargas vía URL
// Ejemplo: http://localhost:3000/uploads/nombre-del-archivo.jpg
server.app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, 'uploads')));
//Rutas de mi app
server.app.use('/user', usuario_1.default);
server.app.use('/post', post_1.default);
server.app.use('/file', file_1.default);
//conectar DB, y recibe error en caso de que hubiera 
mongoose_1.default.connect('mongodb://127.0.0.1:27017/dbapp').then(() => console.log('Conectado a MongoDB con éxito'))
    .catch((error) => console.error('Error de conexión:', error));
server.app.get('/', (req, res) => {
    res.json({ ok: true, mensaje: 'Backend funcionando correctamente' });
});
//levantar express
server.start(() => {
    console.log(`Servidor corriendo en el puerto ${server.port}`);
});
