

import { Router, Response, request } from 'express';
import { verificaToken } from "../middlewares/autentication";
import { Post } from '../Models/post.model';
import { FileUpload } from "../interfaces/file-upload";
import FileSystem from '../classes/file-system';
import bodyParser from 'body-parser';
import { Usuario } from '../Models/usuario.model';


const PostRoutes = Router();
const fileSystem = new FileSystem();

// ==========================================
// Obtener post paginados
// ==========================================
PostRoutes.get('/', async ( req:any, res: Response ) => {

    let pagina = Number ( req.query.pagina ) || 1;
    let skip = ( pagina - 1 ) * 10;

    const posts = await Post.find()
                            .sort({ _id: -1})//obtiene la ultima publicacion 
                            .skip( skip )
                            .limit( 10 )
                            .populate( 'usuario', '-password')
                            .exec();

    res.json({
        ok:true,
        pagina, 
        posts
    });
});

// ==========================================
// Crear posts
// ==========================================
PostRoutes.post('/', [verificaToken], (req: any, res:Response) =>{
    const body = req.body;
    body.usuario = req.usuario._id;

    const imagenes = fileSystem.imagenesDeTempHaciaPost( req.usuario._id);
    body.imgs = imagenes;

    Post.create( body ).then( async postDB => {
        
        await postDB.populate('usuario', '-password');

        res.json({
            ok:true,
            post: postDB
        });

    }).catch( err => {
        res.json(err)
    });
});

//===========================================
// Servicio para subir archivos 
//===========================================
PostRoutes.post('/upload', [verificaToken], async (req:any, res:Response) => {

    if( !req.files ){
        return res.status(400).json({
            ok:false,
            mensaje: ' Nose subio ningun archivo'
        });
    }
    const file: FileUpload = req.files.image;

    if ( !file ){
        return res.status(400).json({
            ok:false,
            mensaje: 'No se subio ningun archivo -image'
        });
    }
    if( !file.mimetype.includes('image') ) {
        return res.status(400).json({
            ok:false,
            mensaje:'lo que subio no es una imagen'
        });

    }

    await fileSystem.guardarImagenTemporal( file, req.usuario._id );
    res.json({
        ok:true,
        file: file.mimetype
    });

});

//==================================
//Mostrar foto por url
//==================================
PostRoutes.get('/imagen/:userid/:img', ( req:any, res:Response) =>{

    const userId = req.params.userid;
    const img    = req.params.img;

    const pathFoto = fileSystem.getFotoUrl( userId, img );

    res.sendFile( pathFoto);

});

//==================================
//Eliminar Post
//==================================

PostRoutes.delete('/delete/:id', async ( req:any, res:Response) =>{

    const id = req.params.id;

    try {
        const postDB = await Post.findByIdAndDelete(id);

        if( !postDB){
            return res.status(400).json({
                ok:false,
                err:{
                    mensaje:'Post no encintrado'

                }
            });
        }
        res.json({
            ok: true,
            mensaje:'Post Eliminado',
            postDB
        });

    } catch (error) {

        return res.status(400).json({
            ok:false,
            error
        });
        
    }
});
//==================================
//Actualizar Post
//==================================

PostRoutes.put('/:id', [verificaToken], (req: any, res: Response) => {
    const id = req.params.id;
    const { titulo, mensaje } = req.body;


    const dataActualizar: any = {};
    if (titulo !== undefined) dataActualizar.titulo = titulo;
    if (mensaje !== undefined) dataActualizar.mensaje = mensaje;

    Post.findOneAndUpdate( { _id: id, usuario: req.usuario._id }, dataActualizar, 
        { new: true } // Devuelve el post ya actualizado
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

export default PostRoutes;