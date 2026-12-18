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
const usuario_model_1 = require("../Models/usuario.model");
const bcrypt_1 = __importDefault(require("bcrypt"));
const autentication_1 = require("../middlewares/autentication");
const token_1 = __importDefault(require("../classes/token"));
const file_model_1 = require("../Models/file.model");
const userRoutes = (0, express_1.Router)();
// ==========================================
// Login de Usuario
// ==========================================
userRoutes.post('/login', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    try {
        // Buscamos el usuario esperando la promesa (await) 
        const userDB = yield usuario_model_1.Usuario.findOne({ email: body.email });
        // Si el usuario no existe 
        if (!userDB) {
            return res.json({ ok: false, mesaje: 'El usuario no existe' });
        }
        // Si la contraseña coincide 
        if (userDB.compararPassword(body.password)) {
            const tokenUser = token_1.default.getJwtToken({
                _id: userDB._id,
                nombre: userDB.nombre,
                apellidop: userDB.apellidop,
                apellidom: userDB.apellidom,
                role: userDB.role,
                email: userDB.email,
                curp: userDB.curp,
                especialidad: userDB.especialidad,
                telefono: userDB.telefono,
                discapacidad: userDB.discapacidad,
                sexo: userDB.sexo,
                status: userDB.status,
                estatus: userDB.estatus,
                password: userDB.password,
            });
            // userDB.password = ':)'; 
            res.json({ ok: true, token: tokenUser, user: userDB });
        }
        else {
            return res.json({ ok: false, mesaje: 'Usuario/contraseña no son correctos***' });
        }
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
    }
}));
// ==========================================
// Crear Usuario
// ==========================================
userRoutes.post('/create', (req, res) => {
    const user = {
        nombre: req.body.nombre,
        apellidop: req.body.apellidop,
        apellidom: req.body.apellidom,
        role: req.body.role,
        email: req.body.email,
        password: bcrypt_1.default.hashSync(req.body.password, 10),
        curp: req.body.curp,
        especialidad: req.body.especialidad,
        telefono: req.body.telefono,
        discapacidad: req.body.discapacidad,
        sexo: req.body.sexo,
        status: req.body.status,
        estatus: req.body.estatus,
    };
    usuario_model_1.Usuario.create(user).then(userDB => {
        const tokenUser = token_1.default.getJwtToken({
            _id: userDB._id,
            nombre: userDB.nombre,
            apellidop: userDB.apellidop,
            apellidom: userDB.apellidom,
            role: userDB.role,
            email: userDB.email,
            curp: userDB.curp,
            especialidad: userDB.especialidad,
            telefono: userDB.telefono,
            discapacidad: userDB.discapacidad,
            sexo: userDB.sexo,
            status: userDB.status,
            estatus: userDB.estatus,
        });
        //userDB.password = ':)'; 
        res.json({ ok: true, token: tokenUser, user: userDB });
    }).catch(err => {
        res.json({ ok: false, err });
    });
});
// ==========================================
// Actualizar Usuario
// ==========================================
userRoutes.post('/update', autentication_1.verificaToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // 1. Evaluamos la contraseña primero para construir el objeto limpiamente
    let passwordFinal = req.usuario.password;
    if (req.body.password) {
        const salt = bcrypt_1.default.genSaltSync(10);
        passwordFinal = bcrypt_1.default.hashSync(req.body.password, salt);
    }
    // 2. Creamos el objeto final con tipos dinámicos permitidos en la actualización
    const userUpdate = {
        nombre: req.body.nombre || req.usuario.nombre,
        apellidop: req.body.apellidop || req.usuario.apellidop,
        apellidom: req.body.apellidom || req.usuario.apellidom,
        email: req.body.email || req.usuario.email,
        curp: req.body.curp || req.usuario.curp,
        especialidad: req.body.especialidad || req.usuario.especialidad,
        telefono: req.body.telefono || req.usuario.telefono,
        discapacidad: req.body.discapacidad || req.usuario.discapacidad,
        sexo: req.body.sexo || req.usuario.sexo,
        status: req.body.status || req.usuario.status,
        estatus: req.body.estatus || req.usuario.estatus,
    };
    if (req.body.password && req.body.password.trim() !== '' && !req.body.password.startsWith('$2')) {
        const salt = bcrypt_1.default.genSaltSync(10);
        userUpdate.password = bcrypt_1.default.hashSync(req.body.password, salt);
    }
    try {
        // 3. Actualizamos en la base de datos
        const userDB = yield usuario_model_1.Usuario.findByIdAndUpdate(req.usuario._id, userUpdate, { new: true });
        if (!userDB) {
            return res.json({ ok: false, mensaje: 'No existe un usuario con ese ID' });
        }
        // 4. Generamos el nuevo JWT con los datos actualizados de la BD
        const tokenUser = token_1.default.getJwtToken({
            _id: userDB._id,
            nombre: userDB.nombre,
            apellidop: userDB.apellidop,
            apellidom: userDB.apellidom,
            email: userDB.email,
            curp: userDB.curp,
            especialidad: userDB.especialidad,
            telefono: userDB.telefono,
            discapacidad: userDB.discapacidad,
            sexo: userDB.sexo,
            status: userDB.status,
            estatus: userDB.estatus,
        });
        res.json({ ok: true, token: tokenUser });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, mensaje: 'Ocurrió un error en el servidor', err });
    }
}));
// ==========================================
// Obtener usuario por token 
// ==========================================
userRoutes.get('/', [autentication_1.verificaToken], (req, res) => {
    const usuario = req.usuario;
    res.json({
        ok: true,
        usuario
    });
});
// ==========================================
// Mostrar Usuarios con Paginación
// ==========================================
userRoutes.get('/list', autentication_1.verificaToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Obtener el número de página de los Query Params (ej: /user/list?pagina=2)
    // Si no se envía, por defecto será la página 1
    let pagina = Number(req.query.pagina) || 1;
    let porPagina = 10; // Cantidad de usuarios por vista
    let saltar = (pagina - 1) * porPagina;
    try {
        // Ejecutamos la búsqueda filtrando usuarios activos y aplicando la paginación
        //   const usuarios = await Usuario.find({ estatus: 'ACTIVO' }) // O el filtro que uses para activos
        const usuarios = yield usuario_model_1.Usuario.find({ role: 'USER' })
            //.sport({_id: -1})  
            .skip(saltar)
            .limit(porPagina)
            .sort({ nombre: 1 }) // Ordenados alfabéticamente
            .exec();
        // Contamos el total de usuarios en la BD para que el frontend sepa cuántas páginas existen
        const totalUsuarios = yield usuario_model_1.Usuario.countDocuments({ role: 'USER' });
        res.json({
            ok: true,
            pagina,
            totalPaginas: Math.ceil(totalUsuarios / porPagina),
            totalUsuarios,
            usuarios
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, mensaje: 'Error al obtener usuarios', err });
    }
}));
// ==========================================
// Eliminar Usuario 
// ==========================================
userRoutes.delete('/delete/:id', autentication_1.verificaToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.id;
    try {
        yield file_model_1.File.deleteMany({ usuario: id });
        const userDeleted = yield usuario_model_1.Usuario.findByIdAndDelete(id);
        if (!userDeleted) {
            return res.status(400).json({
                ok: false,
                mensaje: 'No se encontró ningún usuario con ese ID'
            });
        }
        res.json({
            ok: true,
            mensaje: 'Usuario eleminado correctamente',
            usuario: userDeleted
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            ok: false,
            mensaje: 'Error al eliminar el usuario',
            err
        });
    }
}));
//Mostar usuarios 
//Eliminar usuario
exports.default = userRoutes;
