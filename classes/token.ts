

import jwt, { SignOptions } from 'jsonwebtoken';
import { Usuario } from '../Models/usuario.model';
import userRoutes from '../routes/usuario';

export default class token {
        private static seed: string = 'este-es-el-seed-de-mi-app-secreto';
     //   private static caducidad: string = '30d';
        private static caducidad: SignOptions['expiresIn'] = '30d';


        constructor(){}

        static getJwtToken ( playload: any ):string {

            return jwt.sign({
                usuario:playload,
            }, this.seed, { expiresIn: this.caducidad  });
        }

        static comprobarToken( userToken: string ){

            return new Promise( ( resolve, reject) => {

                jwt.verify( userToken, this.seed, (err, decoded ) =>{
    
                    if( err ) {
                        reject();
    
                    }else{
                        resolve( decoded);
    
                    }
                })


            });
        } 



}