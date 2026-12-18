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
const autentication_1 = require("../middlewares/autentication");
const post_model_1 = require("../Models/post.model");
const file_system_1 = __importDefault(require("../classes/file-system"));
const PostRoutes = (0, express_1.Router)();
const fileSystem = new file_system_1.default();
// ==========================================
// Obtener post paginados
// ==========================================
PostRoutes.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let pagina = Number(req.query.pagina) || 1;
    let skip = (pagina - 1) * 10;
    const posts = yield post_model_1.Post.find()
        .sort({ _id: -1 }) //obtiene la ultima publicacion 
        .skip(skip)
        .limit(10)
        .populate('usuario', '-password')
        .exec();
    res.json({
        ok: true,
        pagina,
        posts
    });
}));
// ==========================================
// Crear posts
// ==========================================
PostRoutes.post('/', [autentication_1.verificaToken], (req, res) => {
    const body = req.body;
    body.usuario = req.usuario._id;
    const imagenes = fileSystem.imagenesDeTempHaciaPost(req.usuario._id);
    body.imgs = imagenes;
    post_model_1.Post.create(body).then((postDB) => __awaiter(void 0, void 0, void 0, function* () {
        yield postDB.populate('usuario', '-password');
        res.json({
            ok: true,
            post: postDB
        });
    })).catch(err => {
        res.json(err);
    });
});
//===========================================
// Servicio para subir archivos 
//===========================================
PostRoutes.post('/upload', [autentication_1.verificaToken], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.files) {
        return res.status(400).json({
            ok: false,
            mensaje: ' Nose subio ningun archivo'
        });
    }
    const file = req.files.image;
    if (!file) {
        return res.status(400).json({
            ok: false,
            mensaje: 'No se subio ningun archivo -image'
        });
    }
    if (!file.mimetype.includes('image')) {
        return res.status(400).json({
            ok: false,
            mensaje: 'lo que subio no es una imagen'
        });
    }
    yield fileSystem.guardarImagenTemporal(file, req.usuario._id);
    res.json({
        ok: true,
        file: file.mimetype
    });
}));
//==================================
//Mostrar foto por url
//==================================
PostRoutes.get('/imagen/:userid/:img', (req, res) => {
    const userId = req.params.userid;
    const img = req.params.img;
    const pathFoto = fileSystem.getFotoUrl(userId, img);
    res.sendFile(pathFoto);
});
//==================================
//Eliminar Post
//==================================
PostRoutes.delete('/delete/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.id;
    try {
        const postDB = yield post_model_1.Post.findByIdAndDelete(id);
        if (!postDB) {
            return res.status(400).json({
                ok: false,
                err: {
                    mensaje: 'Post no encintrado'
                }
            });
        }
        res.json({
            ok: true,
            mensaje: 'Post Eliminado',
            postDB
        });
    }
    catch (error) {
        return res.status(400).json({
            ok: false,
            error
        });
    }
}));
//==================================
//Actualizar Post
//==================================
PostRoutes.put('/:id', [autentication_1.verificaToken], (req, res) => {
    const id = req.params.id;
    const { titulo, mensaje } = req.body;
    const dataActualizar = {};
    if (titulo !== undefined)
        dataActualizar.titulo = titulo;
    if (mensaje !== undefined)
        dataActualizar.mensaje = mensaje;
    post_model_1.Post.findOneAndUpdate({ _id: id, usuario: req.usuario._id }, dataActualizar, { new: true } // Devuelve el post ya actualizado
    )
        .populate('usuario', '-password')
        .then(postDB => {
        if (!postDB) {
            return res.status(404).json({
                ok: false,
                mensaje: 'No existe el post o no tienes permisos para editarlo'
            });
        }
        res.json({
            ok: true,
            post: postDB
        });
    })
        .catch(err => {
        res.status(500).json({
            ok: false,
            err
        });
    });
});
exports.default = PostRoutes;
