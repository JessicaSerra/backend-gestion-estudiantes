"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Usuario = void 0;
const mongoose_1 = require("mongoose");
const bcrypt_1 = __importDefault(require("bcrypt"));
const rolesValidos = {
    values: ["ADMIN", "USER"],
    message: '{VALUE}No es un role valido'
};
const usuarioSchema = new mongoose_1.Schema({
    created: {
        type: Date,
    },
    role: {
        type: String,
        default: 'USER',
        required: true,
        enum: rolesValidos
    },
    nombre: {
        type: String,
    },
    apellidop: {
        type: String,
    },
    apellidom: {
        type: String,
    },
    email: {
        type: String,
        //  unique: true,
        // required: [true, 'el correo es necesario']
    },
    password: {
        type: String,
        //required: [true, 'La contraseña es necesaria']
    },
    curp: {
        type: String,
        //unique: true,
        // required: [true, 'el correo es necesario']
    },
    sexo: {
        type: String,
    },
    especialidad: {
        type: String,
    },
    telefono: {
        type: Number,
    },
    discapacidad: {
        type: String,
    },
    status: {
        type: String,
        enum: ['inactivo', 'verificado', 'pendiente_revision'],
        default: 'pendiente_revision'
    },
    estatus: {
        type: String,
        default: 'Avtivo'
    },
});
usuarioSchema.method('compararPassword', function (password = "") {
    if (bcrypt_1.default.compareSync(password, this.password)) {
        return true;
    }
    else {
        return false;
    }
});
exports.Usuario = (0, mongoose_1.model)('Usuario', usuarioSchema);
