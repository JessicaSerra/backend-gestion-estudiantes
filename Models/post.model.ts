

import { model, Schema } from "mongoose";
import { Usuario } from './usuario.model';

const postSchema = new Schema({

    created: {
        type: Date
    },
    titulo: {
        type:String
    },
    mensaje: {
        type:String
    },
    imgs: [{
        type:String
    }],
    usuario: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [ true, 'Debe de existir una referencia de usuario ']
    }
    


});

postSchema.pre<IPost>( 'save', function(next) {
    this.created = new  Date(); 
    next
});

interface IPost extends Document {
    created: Date;
    titulo: string;
    mensaje: string;
    imgs: string[];
    usuario: string;

}

export const Post = model<IPost>('Post', postSchema);