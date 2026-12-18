"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.File = void 0;
const mongoose_1 = require("mongoose");
const archivoSchema = new mongoose_1.Schema({
    created: {
        type: Date
    },
    filename: {
        type: String
    },
    path: {
        type: String
    },
    files: [{
            type: String
        }],
    archivo: {
        type: String
    },
    usuario: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'Debe de existir una referencia a un usuario']
    },
    status: {
        type: String,
        enum: ['sin subir', 'en_revision', 'correcto', 'rechazado'],
        default: 'en_revision'
    },
    tipoDocumento: {
        type: String,
        required: true
    },
    size: {
        type: String
    },
    comentario: {
        type: String, default: ''
    } // Por si el admin rechaza y explica por qué
});
archivoSchema.pre('save', function () {
    this.created = new Date();
});
exports.File = (0, mongoose_1.model)('File', archivoSchema);
