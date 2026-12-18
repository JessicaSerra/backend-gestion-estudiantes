

import { Router, Response } from "express";
import FileSystem from '../classes/file-system';
import { FileUpload } from "../interfaces/file-upload";
import { verificaToken } from "../middlewares/autentication";
import { File } from "../Models/file.model";
import { Usuario } from '../Models/usuario.model';
import path from 'path';
import fs from 'fs';


const fileRoutes = Router();    
const fileSystem = new FileSystem(); // Instancia de tu clase

// ==========================================
// Subir / Actualizar PDF
// ==========================================
fileRoutes.post('/upload', [verificaToken], async (req: any, res: Response) => {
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
        const archivoExistente = await File.findOne({ usuario: userId, tipoDocumento });

        // 2. Si existía, borrar el archivo físico viejo usando FileSystem
        if (archivoExistente && archivoExistente.filename) {
            fileSystem.eliminarArchivo(userId, archivoExistente.filename);
        }

        // 3. Guardar el nuevo archivo en .../uploads/<userId>/files/
        const nombreArchivo = await fileSystem.guardarArchivoDirecto(file, userId, tipoDocumento);
        const rutaRelativa = `/uploads/${userId}/files/${nombreArchivo}`;

        // 4. Actualizar o crear en MongoDB
        const fileUpdated = await File.findOneAndUpdate(
            { usuario: userId, tipoDocumento },
            {
                filename: nombreArchivo,
                path: rutaRelativa,
                status: 'en_revision',
                comentario: ''
            },
            { new: true, upsert: true }
        );

        return res.status(200).json({
            ok: true,
            mensaje: archivoExistente ? 'Archivo actualizado con éxito' : 'Archivo subido con éxito',
            file: fileUpdated
        });

    } catch (error) {
        return res.status(500).json({ ok: false, err: error });
    }
});

// ==========================================
// Mostrar PDF por URL (Usando getArchivoUrl)
// ==========================================
fileRoutes.get('/ver/:userId/:nombreArchivo', (req: any, res: Response) => {
    const { userId, nombreArchivo } = req.params;

    const pathArchivo = fileSystem.getArchivoUrl(userId, nombreArchivo);

    // Ojo: en tu getArchivoUrl, si no existe retorna __dirname (que es una carpeta, no un archivo)
    if (fs.existsSync(pathArchivo) && fs.lstatSync(pathArchivo).isFile()) {
        res.removeHeader('X-Frame-Options');
        res.setHeader('Content-Security-Policy', "frame-ancestors *");
        return res.sendFile(pathArchivo);
    } else {
        return res.status(404).json({ ok: false, mensaje: 'El archivo solicitado no existe' });
    }
});


//===========================================
// Obtener estados de documentos del usuario
//===========================================
fileRoutes.get('/mis-documentos', [verificaToken], async (req: any, res: Response) => {
    try {
        // Buscamos todos los archivos que pertenecen al usuario autenticado
        const archivosSubidos = await File.find({ usuario: req.usuario._id });
        
        // Lista de los 5 documentos obligatorios que exige tu app
        const documentosRequeridos = ['Curp', 'Nacimiento', 'Comprobante', 'Estudios', 'Medico'];
        
        
        // Armamos la respuesta final cruzando los requeridos con los que ya existen en la BD
        const respuestaUnificada = documentosRequeridos.map(tipo => {
            const archivoEncontrado = archivosSubidos.find(f => f.tipoDocumento === tipo);
            
            if (archivoEncontrado) {
                return archivoEncontrado; // Si ya lo subió, retornamos el objeto completo de la BD (con su status 'en_revision', 'correcto', etc.)
            } else {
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

    } catch (error) {
        return res.status(500).json({ ok: false, err: error });
    }
});


//===========================================
// 2. Listar Archivos (Para visualización)
//===========================================
fileRoutes.get('/', [verificaToken], async (req: any, res: Response) => {
    try {
        // Trae todos los archivos e incluye la info del usuario
        const files = await File.find().populate('usuario', 'nombre email status');
        
        res.json({
            ok: true,
            files
        });
    } catch (error) {
        res.status(500).json({ ok: false, error });
    }
});

//===========================================
//  Listar Usuarios con sus Archivos (Para el Admin)
//===========================================
fileRoutes.get('/usuarios-documentos', [verificaToken], async (req: any, res: Response) => {
    try {
        // Buscamos los usuarios
        const usuarios = await Usuario.find({}, 'nombre email status');
        
        // Buscaremos los archivos de cada usuario para estructurar la respuesta
        const listaCompleta = await Promise.all(usuarios.map(async (user) => {
            const archivos = await File.find({ usuario: user.id }).sort({ created: -1 }); // o { _id: -1 }
            return {
                usuario: user,
                archivos: archivos // Aquí vendrán los (0 a 5) archivos que tenga subidos
            };
        }));

        // ORDENAR: Primero los que tienen archivos, luego los que no
        listaCompleta.sort((a, b) => b.archivos.length - a.archivos.length);
        listaCompleta.sort((a, b) => {
            // Si uno tiene archivos y el otro no, va primero el que tiene
            if (a.archivos.length === 0) return 1;
            if (b.archivos.length === 0) return -1;

            // Comparamos la fecha (o timestamp del _id) del archivo más reciente (posición 0)
            const fechaA = new Date(a.archivos[0].created || a.archivos[0]._id.getTimestamp()).getTime();
            const fechaB = new Date(b.archivos[0].created || b.archivos[0]._id.getTimestamp()).getTime();

            return fechaB - fechaA; // Orden descendente (más reciente primero)
        });

        res.json({ 
            ok: true, 
            data: listaCompleta });

    } catch (error) {
        res.status(500).json({ ok: false, error });
    }
}); 

//===========================================
// Aprobar o Rechazar Archivo de forma dinámica
//===========================================
fileRoutes.put('/verify-file/:fileId', [verificaToken], async (req: any, res: Response) => {
    const { fileId } = req.params;
    const { nuevoEstado, comentario } = req.body; // Recibe 'correcto' o 'rechazado y opcionalmente el comentario'

    // Validar que el estado sea uno de los permitidos en el Schema
    const estadosValidos = ['correcto', 'rechazado'];
    if (!estadosValidos.includes(nuevoEstado)) {
        return res.status(400).json({ ok: false, mensaje: 'Estado no válido. Use correcto o incorrecto' });
    }


    try {

         // Actualizamos tanto el status como el comentario (si viene vacío, se guarda vacío)
        const archivoActualizado = await File.findByIdAndUpdate(
            fileId,
            { status: nuevoEstado, 
              comentario: nuevoEstado === 'rechazado' ? (comentario || 'Archivo rechazado por el administrador') : ''
            },
            { new: true }
        );

        if (!archivoActualizado) {
            return res.status(404).json({ ok: false, mensaje: 'Archivo no encontrado' });
        }

         // Contamos cuántos archivos "correctos" tiene en total este usuario específico
        const tiposDocumentosCorrectos = await File.distinct('tipoDocumento', {
            usuario: archivoActualizado.usuario,
            status: 'correcto'
        });

        let usuarioActualizado = null;

        // Validamos si la cantidad de tipos de documentos únicos aprobados llegó a 5
        if (tiposDocumentosCorrectos.length === 5) {
            usuarioActualizado = await Usuario.findByIdAndUpdate(
                archivoActualizado.usuario,
                { status: 'verificado' },
                { new: true }
        );
        } else {
            // Si rechaza uno, podrías devolver al usuario a estado 'pendiente' o 'incompleto'
            usuarioActualizado = await Usuario.findByIdAndUpdate(
                archivoActualizado.usuario,
                { status: 'en_revision' },
                { new: true }
            );
        }

        res.json({ 
            ok: true, 
            mensaje: `Archivo actualizado a ${nuevoEstado} con éxito`,
            file: archivoActualizado, 
            user: usuarioActualizado });
    } catch (error) {
        res.status(500).json({ ok: false, error });
    }
});



fileRoutes.post('/dowland',  ( req:any, res:Response) =>{


});

//****************************************
// Obtener archivo 
// ***************************************
fileRoutes.get('/mostrar', ( req:any, res:Response) =>{

    const archivos = fileSystem.obtenerarchivosFile( req.usuario._id);

    res.json({
        ok: true,
        file:archivos
    });


});



export default fileRoutes;

