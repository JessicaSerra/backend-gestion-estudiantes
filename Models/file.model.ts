

import { Schema, Document, model } from 'mongoose';
import { Usuario } from './usuario.model';

const archivoSchema = new Schema({

    created: {
        type: Date
    },
    filename: {
        type: String
    },
    path:{
        type:String
    },
    files: [{
        type: String
    }],
    archivo: {
        type: String
    },
    usuario: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [ true, 'Debe de existir una referencia a un usuario' ]
    },
    status:{
        type: String,
        enum: ['sin subir','en_revision','correcto','rechazado'],
        default: 'en_revision'
    },
    tipoDocumento:{
        type: String,
        required: true

    },
    size:{
        type:String

    },
    comentario: {
        type: String, default: ''
    } // Por si el admin rechaza y explica por qué
});

archivoSchema.pre<IArchivo>('save', function() {
    this.created = new Date();
});

interface IArchivo extends Document {
    created: Date;
    filename:string,
    path:string,
    file: string[];
    archivo: string;
    usuario: string;
    status:string;
    tipoDocumento:string;
    size: string;
}

export const File = model<IArchivo>('File', archivoSchema);