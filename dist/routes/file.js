"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const file_system_1 = __importDefault(require("../classes/file-system"));
const autentication_1 = require("../middlewares/autentication");
const file_model_1 = require("../Models/file.model");
const usuario_model_1 = require("../Models/usuario.model");
const fs_1 = __importDefault(require("fs"));
const fileRoutes = (0, express_1.Router)();
const fileSystem = new file_system_1.default(); // Instancia de tu clase
// ==========================================
// Subir / Actualizar PDF
// ==========================================
fileRoutes.post('/upload', [autentication_1.verificaToken], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.files || !req.files.archivo) {
        return res.status(400).json({ ok: false, mensaje: 'No se subió ningún archivo' });
    }
    const { tipoDocumento } = req.body;
    if (!tipoDocumento) {
        return res.status(400).json({ ok: false, mensaje: 'Debe especificar el tipo de documento' });
    }
    const file = req.files.archivo;
    if (!file.mimetype.includes('pdf')) {
        return res.status(400).json({ ok: false, mensaje: 'Formato no permitido. Solo PDFs' });
    }
    const userId = req.usuario._id.toString();
    try {
        // 1. Buscar si ya existía un documento previo
        const archivoExistente = yield file_model_1.File.findOne({ usuario: userId, tipoDocumento });
        // 2. Si existía, borrar el archivo físico viejo usando FileSystem
        if (archivoExistente && archivoExistente.filename) {
            fileSystem.eliminarArchivo(userId, archivoExistente.filename);
        }
        // 3. Guardar el nuevo archivo en .../uploads/<userId>/files/
        const nombreArchivo = yield fileSystem.guardarArchivoDirecto(file, userId, tipoDocumento);
        const rutaRelativa = `/uploads/${userId}/files/${nombreArchivo}`;
        // 4. Actualizar o crear en MongoDB
        const fileUpdated = yield file_model_1.File.findOneAndUpdate({ usuario: userId, tipoDocumento }, {
            filename: nombreArchivo,
            path: rutaRelativa,
            status: 'en_revision',
            comentario: ''
        }, { new: true, upsert: true });
        return res.status(200).json({
            ok: true,
            mensaje: archivoExistente ? 'Archivo actualizado con éxito' : 'Archivo subido con éxito',
            file: fileUpdated
        });
    }
    catch (error) {
        return res.status(500).json({ ok: false, err: error });
    }
}));
// ==========================================
// Mostrar PDF por URL (Usando getArchivoUrl)
// ==========================================
fileRoutes.get('/ver/:userId/:nombreArchivo', (req, res) => {
    const { userId, nombreArchivo } = req.params;
    const pathArchivo = fileSystem.getArchivoUrl(userId, nombreArchivo);
    // Ojo: en tu getArchivoUrl, si no existe retorna __dirname (que es una carpeta, no un archivo)
    if (fs_1.default.existsSync(pathArchivo) && fs_1.default.lstatSync(pathArchivo).isFile()) {
        res.removeHeader('X-Frame-Options');
        res.setHeader('Content-Security-Policy', "frame-ancestors *");
        return res.sendFile(pathArchivo);
    }
    else {
        return res.status(404).json({ ok: false, mensaje: 'El archivo solicitado no existe' });
    }
});
//===========================================
// Obtener estados de documentos del usuario
//===========================================
fileRoutes.get('/mis-documentos', [autentication_1.verificaToken], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Buscamos todos los archivos que pertenecen al usuario autenticado
        const archivosSubidos = yield file_model_1.File.find({ usuario: req.usuario._id });
        // Lista de los 5 documentos obligatorios que exige tu app
        const documentosRequeridos = ['Curp', 'Nacimiento', 'Comprobante', 'Estudios', 'Medico'];
        // Armamos la respuesta final cruzando los requeridos con los que ya existen en la BD
        const respuestaUnificada = documentosRequeridos.map(tipo => {
            const archivoEncontrado = archivosSubidos.find(f => f.tipoDocumento === tipo);
            if (archivoEncontrado) {
                return archivoEncontrado; // Si ya lo subió, retornamos el objeto completo de la BD (con su status 'en_revision', 'correcto', etc.)
            }
            else {
                // Si no existe en la BD, simulamos el estado 'sin subir' en tiempo real
                return {
                    tipoDocumento: tipo,
                    status: 'sin subir',
                    comentario: ''
                };
            }
        });
        res.json({
            ok: true,
            documentos: respuestaUnificada
        });
    }
    catch (error) {
        return res.status(500).json({ ok: false, err: error });
    }
}));
//===========================================
// 2. Listar Archivos (Para visualización)
//===========================================
fileRoutes.get('/', [autentication_1.verificaToken], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Trae todos los archivos e incluye la info del usuario
        const files = yield file_model_1.File.find().populate('usuario', 'nombre email status');
        res.json({
            ok: true,
            files
        });
    }
    catch (error) {
        res.status(500).json({ ok: false, error });
    }
}));
//===========================================
//  Listar Usuarios con sus Archivos (Para el Admin)
//===========================================
fileRoutes.get('/usuarios-documentos', [autentication_1.verificaToken], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Buscamos los usuarios
        const usuarios = yield usuario_model_1.Usuario.find({}, 'nombre email status');
        // Buscaremos los archivos de cada usuario para estructurar la respuesta
        const listaCompleta = yield Promise.all(usuarios.map((user) => __awaiter(void 0, void 0, void 0, function* () {
            const archivos = yield file_model_1.File.find({ usuario: user.id }).sort({ created: -1 }); // o { _id: -1 }
            return {
                usuario: user,
                archivos: archivos // Aquí vendrán los (0 a 5) archivos que tenga subidos
            };
        })));
        // ORDENAR: Primero los que tienen archivos, luego los que no
        listaCompleta.sort((a, b) => b.archivos.length - a.archivos.length);
        listaCompleta.sort((a, b) => {
            // Si uno tiene archivos y el otro no, va primero el que tiene
            if (a.archivos.length === 0)
                return 1;
            if (b.archivos.length === 0)
                return -1;
            // Comparamos la fecha (o timestamp del _id) del archivo más reciente (posición 0)
            const fechaA = new Date(a.archivos[0].created || a.archivos[0]._id.getTimestamp()).getTime();
            const fechaB = new Date(b.archivos[0].created || b.archivos[0]._id.getTimestamp()).getTime();
            return fechaB - fechaA; // Orden descendente (más reciente primero)
        });
        res.json({
            ok: true,
            data: listaCompleta
        });
    }
    catch (error) {
        res.status(500).json({ ok: false, error });
    }
}));
//===========================================
// Aprobar o Rechazar Archivo de forma dinámica
//===========================================
fileRoutes.put('/verify-file/:fileId', [autentication_1.verificaToken], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { fileId } = req.params;
    const { nuevoEstado, comentario } = req.body; // Recibe 'correcto' o 'rechazado y opcionalmente el comentario'
    // Validar que el estado sea uno de los permitidos en el Schema
    const estadosValidos = ['correcto', 'rechazado'];
    if (!estadosValidos.includes(nuevoEstado)) {
        return res.status(400).json({ ok: false, mensaje: 'Estado no válido. Use correcto o incorrecto' });
    }
    try {
        // Actualizamos tanto el status como el comentario (si viene vacío, se guarda vacío)
        const archivoActualizado = yield file_model_1.File.findByIdAndUpdate(fileId, { status: nuevoEstado,
            comentario: nuevoEstado === 'rechazado' ? (comentario || 'Archivo rechazado por el administrador') : ''
        }, { new: true });
        if (!archivoActualizado) {
            return res.status(404).json({ ok: false, mensaje: 'Archivo no encontrado' });
        }
        // Contamos cuántos archivos "correctos" tiene en total este usuario específico
        const tiposDocumentosCorrectos = yield file_model_1.File.distinct('tipoDocumento', {
            usuario: archivoActualizado.usuario,
            status: 'correcto'
        });
        let usuarioActualizado = null;
        // Validamos si la cantidad de tipos de documentos únicos aprobados llegó a 5
        if (tiposDocumentosCorrectos.length === 5) {
            usuarioActualizado = yield usuario_model_1.Usuario.findByIdAndUpdate(archivoActualizado.usuario, { status: 'verificado' }, { new: true });
        }
        else {
            // Si rechaza uno, podrías devolver al usuario a estado 'pendiente' o 'incompleto'
            usuarioActualizado = yield usuario_model_1.Usuario.findByIdAndUpdate(archivoActualizado.usuario, { status: 'en_revision' }, { new: true });
        }
        res.json({
            ok: true,
            mensaje: `Archivo actualizado a ${nuevoEstado} con éxito`,
            file: archivoActualizado,
            user: usuarioActualizado
        });
    }
    catch (error) {
        res.status(500).json({ ok: false, error });
    }
}));
fileRoutes.post('/dowland', (req, res) => {
});
//****************************************
// Obtener archivo 
// ***************************************
fileRoutes.get('/mostrar', (req, res) => {
    const archivos = fileSystem.obtenerarchivosFile(req.usuario._id);
    res.json({
        ok: true,
        file: archivos
    });
});
exports.default = fileRoutes;
