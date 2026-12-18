"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uniqid_1 = __importDefault(require("uniqid"));
class FileSystem {
    constructor() { }
    guardarImagenTemporal(file, userId) {
        return new Promise((resolve, reject) => {
            // Crear carpetas
            const path = this.crearCarpetaUsuario(userId);
            // Nombre archivo
            const nombreArchivo = this.generarNombreUnico(file.name);
            // Mover el archivo del Temp a nuestra carpeta
            file.mv(`${path}/${nombreArchivo}`, (err) => {
                if (err) {
                    reject(err); //no se pudo mover
                }
                else {
                    resolve({});
                }
            });
        });
    }
    generarNombreUnico(nombreOriginal) {
        // 6.copy.jpg
        const nombreArr = nombreOriginal.split('.');
        const extension = nombreArr[nombreArr.length - 1];
        const idUnico = (0, uniqid_1.default)();
        return `${idUnico}.${extension}`;
    }
    crearCarpetaUsuario(userId) {
        const pathUser = path_1.default.resolve(__dirname, '../uploads/', userId);
        const pathUserTemp = pathUser + '/temp';
        //console.log(pathUser);
        const existe = fs_1.default.existsSync(pathUser);
        if (!existe) {
            fs_1.default.mkdirSync(pathUser);
            fs_1.default.mkdirSync(pathUserTemp);
        }
        return pathUserTemp;
    }
    imagenesDeTempHaciaPost(userId) {
        const pathTemp = path_1.default.resolve(__dirname, '../uploads/', userId, 'temp');
        const pathPost = path_1.default.resolve(__dirname, '../uploads/', userId, 'posts');
        if (!fs_1.default.existsSync(pathTemp)) {
            return [];
        }
        if (!fs_1.default.existsSync(pathPost)) {
            fs_1.default.mkdirSync(pathPost);
        }
        const imagenesTemp = this.obtenerImagenesEnTemp(userId);
        imagenesTemp.forEach(imagen => {
            fs_1.default.renameSync(`${pathTemp}/${imagen}`, `${pathPost}/${imagen}`);
        });
        return imagenesTemp;
    }
    obtenerImagenesEnTemp(userId) {
        const pathTemp = path_1.default.resolve(__dirname, '../uploads/', userId, 'temp');
        return fs_1.default.readdirSync(pathTemp) || [];
    }
    getFotoUrl(userId, img) {
        // Path POSTs
        const pathFoto = path_1.default.resolve(__dirname, '../uploads', userId, 'posts', img);
        // Si la imagen existe
        const existe = fs_1.default.existsSync(pathFoto);
        //si la imagen no existe
        if (!existe) {
            return path_1.default.resolve(__dirname, '../assets/400x250.jpg');
        }
        return pathFoto;
    }
    guardarArchivoTemporal(file, userId) {
        return new Promise((resolve, reject) => {
            // Crear carpetas
            const path = this.crearCarpetaUsuario(userId);
            // Mover el archivo del Temp a nuestra carpeta
            const nombreArchivo = this.generarNombreUnico(file.name);
            // Mover el archivo del Temp a nuestra carpeta
            file.mv(`${path}/${nombreArchivo}`, (err) => {
                if (err) {
                    reject(err);
                }
                else {
                    resolve({});
                }
            });
        });
    }
    archivosDeTempHaciaFile(userId) {
        const pathTemp = path_1.default.resolve(__dirname, '../uploads/', userId, 'temp');
        const pathPost = path_1.default.resolve(__dirname, '../uploads/', userId, 'files');
        if (!fs_1.default.existsSync(pathTemp)) {
            return [];
        }
        if (!fs_1.default.existsSync(pathPost)) {
            fs_1.default.mkdirSync(pathPost);
        }
        const archivosTemp = this.obtenerarchivosEnTemp(userId);
        archivosTemp.forEach(archivo => {
            fs_1.default.renameSync(`${pathTemp}/${archivo}`, `${pathPost}/${archivo}`);
        });
        return archivosTemp;
    }
    obtenerarchivosEnTemp(userId) {
        const pathTemp = path_1.default.resolve(__dirname, '../uploads/', userId, 'temp');
        return fs_1.default.readdirSync(pathTemp) || [];
    }
    obtenerarchivosFile(userId) {
        const pathPost = path_1.default.resolve(__dirname, '../uploads/', userId, 'files');
        return fs_1.default.readdirSync(pathPost) || [];
    }
    getArchivoUrl(userId, file) {
        // Path POSTs
        const pathFile = path_1.default.resolve(__dirname, '../uploads', userId, 'files', file);
        // Si la imagen existe
        const existe = fs_1.default.existsSync(pathFile);
        if (!existe) {
            return path_1.default.resolve(__dirname);
        }
        return pathFile;
    }
    getArchivoFUrl(userId, file) {
        // process.cwd() apunta siempre a la raíz de tu proyecto backend (donde está package.json)
        const pathFile = path_1.default.resolve(process.cwd(), 'uploads', userId, file);
        console.log('RUTA EXACTA DONDE SE BUSCA EL PDF:', pathFile);
        const existe = fs_1.default.existsSync(pathFile);
        if (!existe) {
            console.error('No existe el archivo en esa ruta');
            return null; // Devolvemos null en lugar de __dirname
        }
        return pathFile;
    }
    // Dentro de tu clase FileSystem:
    guardarArchivoDirecto(file, userId, tipoDocumento) {
        return new Promise((resolve, reject) => {
            // 1. Crear carpetas del usuario (reutilizando tu lógica)
            this.crearCarpetaUsuario(userId);
            const pathFiles = path_1.default.resolve(__dirname, '../uploads/', userId, 'files');
            if (!fs_1.default.existsSync(pathFiles)) {
                fs_1.default.mkdirSync(pathFiles, { recursive: true });
            }
            // 2. Generar nombre limpio y único
            const nombreLimpio = file.name.replace(/\s+/g, '_');
            const nombreArchivo = `${userId}-${tipoDocumento}-${nombreLimpio}`;
            // 3. Mover directamente a .../uploads/<userId>/files/
            file.mv(`${pathFiles}/${nombreArchivo}`, (err) => {
                if (err) {
                    reject(err);
                }
                else {
                    resolve(nombreArchivo); // Retornamos el nombre final para guardarlo en BD
                }
            });
        });
    }
    eliminarArchivo(userId, nombreArchivo) {
        const pathFile = path_1.default.resolve(__dirname, '../uploads', userId, 'files', nombreArchivo);
        if (fs_1.default.existsSync(pathFile)) {
            fs_1.default.unlinkSync(pathFile);
        }
    }
}
exports.default = FileSystem;
