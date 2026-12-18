
import { FileUpload } from '../interfaces/file-upload';

import path from 'path';
import fs from 'fs';
import uniqid from 'uniqid';

export default class FileSystem {

    constructor() { }

    guardarImagenTemporal( file: FileUpload, userId: string ) {
        

        return new Promise( (resolve, reject) => {

            // Crear carpetas
            const path = this.crearCarpetaUsuario( userId);
    
            // Nombre archivo
            const nombreArchivo = this.generarNombreUnico( file.name );
            
            // Mover el archivo del Temp a nuestra carpeta
            file.mv( `${ path }/${ nombreArchivo }`, ( err: any) => {
    
                if ( err ) {
                    reject(err);//no se pudo mover
                } else {
                    resolve({});
                }
    
            });

        });




    }

    private generarNombreUnico( nombreOriginal: string ) {
        // 6.copy.jpg
        const nombreArr = nombreOriginal.split('.');
        const extension = nombreArr[ nombreArr.length - 1 ];

        const idUnico = uniqid();


        return `${ idUnico }.${ extension }`;
    }


    private crearCarpetaUsuario( userId: string ) {

        const pathUser = path.resolve(  __dirname, '../uploads/', userId );
        const pathUserTemp = pathUser + '/temp';
        //console.log(pathUser);

        const existe = fs.existsSync( pathUser );

        if ( !existe ) {
            fs.mkdirSync( pathUser );
            fs.mkdirSync( pathUserTemp );
        }

        return pathUserTemp;

    }

    imagenesDeTempHaciaPost( userId: string ) {

        const pathTemp = path.resolve(  __dirname, '../uploads/', userId, 'temp' );
        const pathPost = path.resolve(  __dirname, '../uploads/', userId, 'posts' );

        if ( !fs.existsSync( pathTemp ) ) {
            return [];
        }

        if ( !fs.existsSync( pathPost ) ) {
            fs.mkdirSync( pathPost );
        }

        const imagenesTemp = this.obtenerImagenesEnTemp( userId );

        imagenesTemp.forEach( imagen => {
            fs.renameSync( `${ pathTemp }/${ imagen }`, `${ pathPost }/${ imagen }` )
        });

        return imagenesTemp;

    }

    private obtenerImagenesEnTemp( userId: string ) {

        const pathTemp = path.resolve(  __dirname, '../uploads/', userId, 'temp' );

        return fs.readdirSync( pathTemp ) || [];

    }


    getFotoUrl( userId: string, img: string ) {

        // Path POSTs
        const pathFoto = path.resolve( __dirname, '../uploads', userId, 'posts', img );


        // Si la imagen existe
        const existe = fs.existsSync( pathFoto );
        //si la imagen no existe
        if ( !existe ) {
            return path.resolve( __dirname, '../assets/400x250.jpg' );
        }


        return pathFoto;

    }

    guardarArchivoTemporal( file: FileUpload, userId: string ) {

        return new Promise((resolve, reject) => {

            // Crear carpetas
            const path = this.crearCarpetaUsuario( userId);
            // Mover el archivo del Temp a nuestra carpeta
            const nombreArchivo = this.generarNombreUnico( file.name );
            
            // Mover el archivo del Temp a nuestra carpeta
            file.mv( `${ path }/${ nombreArchivo }`, ( err: any) => {
    
                if ( err ) {
                    reject(err);
                } else {
                    resolve({});
                }
    
            });

        });


    } 

    
    archivosDeTempHaciaFile( userId: string ) {

        const pathTemp = path.resolve(  __dirname, '../uploads/', userId, 'temp' );
        const pathPost = path.resolve(  __dirname, '../uploads/', userId, 'files' );

        if ( !fs.existsSync( pathTemp ) ) {
            return [];
        }

        if ( !fs.existsSync( pathPost ) ) {
            fs.mkdirSync( pathPost );
        }

        const archivosTemp = this.obtenerarchivosEnTemp( userId );

        archivosTemp.forEach( archivo => {
            fs.renameSync( `${ pathTemp }/${ archivo }`, `${ pathPost }/${ archivo }` )
        });

        return archivosTemp;

    }

    private obtenerarchivosEnTemp( userId: string ) {

        const pathTemp = path.resolve(  __dirname, '../uploads/', userId, 'temp' );

        return fs.readdirSync( pathTemp ) || [];

    }

    obtenerarchivosFile( userId: string ) {

        const pathPost = path.resolve(  __dirname, '../uploads/', userId, 'files' );

        return fs.readdirSync( pathPost ) || [];

    }
    getArchivoUrl( userId: string, file: string ) {

        // Path POSTs
        const pathFile = path.resolve( __dirname, '../uploads', userId, 'files', file );


        // Si la imagen existe
        const existe = fs.existsSync( pathFile );
        if ( !existe ) {
            return path.resolve( __dirname);
            
        }

        return pathFile;

    }
    getArchivoFUrl( userId: string, file: string ) {
    // process.cwd() apunta siempre a la raíz de tu proyecto backend (donde está package.json)
    const pathFile = path.resolve( process.cwd(), 'uploads',userId, file );

    console.log('RUTA EXACTA DONDE SE BUSCA EL PDF:', pathFile);

    const existe = fs.existsSync( pathFile );
    if ( !existe ) {
        console.error('No existe el archivo en esa ruta');
        return null; // Devolvemos null en lugar de __dirname
    }

    return pathFile;
    }

    // Dentro de tu clase FileSystem:

    guardarArchivoDirecto( file: FileUpload, userId: string, tipoDocumento: string ): Promise<string> {
        return new Promise((resolve, reject) => {
            // 1. Crear carpetas del usuario (reutilizando tu lógica)
            this.crearCarpetaUsuario(userId);
            const pathFiles = path.resolve(__dirname, '../uploads/', userId, 'files');

            if (!fs.existsSync(pathFiles)) {
                fs.mkdirSync(pathFiles, { recursive: true });
            }

            // 2. Generar nombre limpio y único
            const nombreLimpio = file.name.replace(/\s+/g, '_');
            const nombreArchivo = `${userId}-${tipoDocumento}-${nombreLimpio}`;

            // 3. Mover directamente a .../uploads/<userId>/files/
            file.mv(`${pathFiles}/${nombreArchivo}`, (err: any) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(nombreArchivo); // Retornamos el nombre final para guardarlo en BD
                }
            });
        });
    }

    eliminarArchivo( userId: string, nombreArchivo: string ) {
        const pathFile = path.resolve(__dirname, '../uploads', userId, 'files', nombreArchivo);
        if (fs.existsSync(pathFile)) {
            fs.unlinkSync(pathFile);
        }
    }






}