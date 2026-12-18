


import { Schema, model } from "mongoose";
import bcrypt from 'bcrypt';


const rolesValidos = {
    values:["ADMIN", "USER"],
    message:'{VALUE}No es un role valido'
}

const usuarioSchema = new Schema <IUsuario>({

    created:{
        type:Date,
    },
    role:{
        type: String,
        default: 'USER',
        required: true,
        enum:rolesValidos

    },
    nombre:{
        type: String,

    },
    apellidop:{
        type: String,
        
    },
     apellidom:{
        type: String,
        
    },
    email:{
        type: String,
      //  unique: true,
       // required: [true, 'el correo es necesario']
        
    },
    password:{
        type: String,
        //required: [true, 'La contraseña es necesaria']
    },
    curp:{
        type:String,
        //unique: true,
       // required: [true, 'el correo es necesario']
    },
    sexo:{
        type:String,
    },
    especialidad:{
        type:String,
    },
    telefono:{
        type:Number,
    },
    discapacidad:{
        type:String,
    },
    status: { 
        type: String, 
        enum: ['inactivo', 'verificado', 'pendiente_revision'], 
        default: 'pendiente_revision' 
    },
    estatus:{
        type:String,
        default: 'Avtivo' 

    },

});

usuarioSchema.method('compararPassword', function( password: string = ""): boolean{
    if( bcrypt.compareSync( password, this.password)){
        return true;
    }else{
        return false;
    }
});

interface IUsuario extends Document{

    created:Date;
    role: string;
    nombre:string;
    apellidop:string;
    apellidom:string;
    email:string;
    password:string;
    curp:string;
    especialidad:string;
    telefono:number;
    discapacidad:string;
    sexo:string;
    status:string;
    estatus:string;
    



    compararPassword( password:string):boolean; 
}

export const Usuario = model<IUsuario>('Usuario', usuarioSchema);