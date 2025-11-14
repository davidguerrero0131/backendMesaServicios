// Controlador de comentarios de casos
const ComentarioCaso = require('../models/ComentarioCaso');
const Caso = require('../models/Caso');
const Notificacion = require('../models/Notificacion');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const ArchivoAdjunto = require('../models/ArchivoAdjunto');

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../../uploads/comentarios');
        try {
            await fs.mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    },
    fileFilter: (req, file, cb) => {
        // Tipos de archivo permitidos
        const allowedTypes = [
            'image/jpeg', 'image/png', 'image/gif', 'image/webp',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
            'application/zip',
            'application/x-rar-compressed'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Tipo de archivo no permitido'));
        }
    }
}).array('archivos', 5); // Máximo 5 archivos por comentario

// Listar comentarios de un caso
exports.listar = async (req, res) => {
    try {
        const { id } = req.params; // caso_id

        // Verificar que el caso existe
        const caso = await Caso.buscarPorId(id);
        if (!caso) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Caso no encontrado'
            });
        }

        // Verificar permisos de acceso (Administradores tienen acceso a todo)
        if (req.usuario.perfil_nombre !== 'Administrador') {
            const tieneAcceso = await ComentarioCaso.verificarAcceso(id, req.usuario.id);
            if (!tieneAcceso) {
                return res.status(403).json({
                    exito: false,
                    mensaje: 'No tienes permisos para ver los comentarios de este caso'
                });
            }
        }

        // Obtener comentarios
        const comentarios = await ComentarioCaso.listarPorCaso(id);

        res.json({
            exito: true,
            datos: comentarios
        });
    } catch (error) {
        console.error('Error al listar comentarios:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar comentarios',
            error: error.message
        });
    }
};

// Crear un comentario en un caso
exports.crear = async (req, res) => {
    upload(req, res, async (err) => {
        try {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        exito: false,
                        mensaje: 'El archivo excede el tamaño máximo permitido (10 MB)'
                    });
                }
                return res.status(400).json({
                    exito: false,
                    mensaje: 'Error al subir archivo: ' + err.message
                });
            } else if (err) {
                return res.status(400).json({
                    exito: false,
                    mensaje: err.message
                });
            }

            const { id } = req.params; // caso_id
            const { comentario } = req.body;

            if (!comentario || comentario.trim() === '') {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'El comentario es requerido'
                });
            }

            // Verificar que el caso existe
            const caso = await Caso.buscarPorId(id);
            if (!caso) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Caso no encontrado'
                });
            }

            // Verificar permisos de acceso (Administradores tienen acceso a todo)
            if (req.usuario.perfil_nombre !== 'Administrador') {
                const tieneAcceso = await ComentarioCaso.verificarAcceso(id, req.usuario.id);
                if (!tieneAcceso) {
                    return res.status(403).json({
                        exito: false,
                        mensaje: 'No tienes permisos para comentar en este caso'
                    });
                }
            }

            // Crear el comentario
            const comentarioId = await ComentarioCaso.crear({
                caso_id: id,
                usuario_id: req.usuario.id,
                comentario: comentario.trim()
            });

            // Guardar archivos adjuntos si existen
            if (req.files && req.files.length > 0) {
                for (const file of req.files) {
                    await ArchivoAdjunto.crear({
                        nombre_original: file.originalname,
                        nombre_archivo: file.filename,
                        ruta_archivo: file.path,
                        tipo_mime: file.mimetype,
                        tamano_bytes: file.size,
                        referencia_tipo: 'comentario',
                        referencia_id: comentarioId,
                        usuario_id: req.usuario.id
                    });
                }
            }

            // Obtener el comentario completo con archivos
            const comentarioCompleto = await ComentarioCaso.buscarPorId(comentarioId);

            // Notificar a los participantes del caso
            // Obtener asignados y solicitante
            const asignados = await Caso.obtenerAsignados(id);
            const usuariosANotificar = new Set();

            // Agregar solicitante
            if (caso.usuario_solicitante_id !== req.usuario.id) {
                usuariosANotificar.add(caso.usuario_solicitante_id);
            }

            // Agregar usuarios asignados (excepto el que comentó)
            asignados.forEach(asignado => {
                if (asignado.usuario_soporte_id !== req.usuario.id) {
                    usuariosANotificar.add(asignado.usuario_soporte_id);
                }
            });

            // Crear notificaciones
            for (const usuarioId of usuariosANotificar) {
                await Notificacion.crear({
                    usuario_id: usuarioId,
                    tipo: 'comentario_caso',
                    titulo: `Nuevo comentario en ${caso.numero_caso}`,
                    mensaje: `${req.usuario.nombre_completo} ha comentado en el caso ${caso.numero_caso}`,
                    referencia_tipo: 'caso',
                    referencia_id: id
                });
            }

            res.status(201).json({
                exito: true,
                mensaje: 'Comentario creado exitosamente',
                datos: comentarioCompleto
            });
        } catch (error) {
            console.error('Error al crear comentario:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al crear comentario',
                error: error.message
            });
        }
    });
};

// Eliminar un comentario (solo el autor puede eliminar)
exports.eliminar = async (req, res) => {
    try {
        const { id, comentarioId } = req.params;

        // Verificar que el comentario existe
        const comentario = await ComentarioCaso.buscarPorId(comentarioId);
        if (!comentario) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Comentario no encontrado'
            });
        }

        // Verificar que el comentario pertenece al caso
        if (comentario.caso_id !== parseInt(id)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El comentario no pertenece a este caso'
            });
        }

        // Verificar que el usuario es el autor del comentario o es administrador
        if (comentario.usuario_id !== req.usuario.id && req.usuario.perfil_nombre !== 'Administrador') {
            return res.status(403).json({
                exito: false,
                mensaje: 'No tienes permisos para eliminar este comentario'
            });
        }

        // Eliminar archivos adjuntos físicamente
        if (comentario.archivos && comentario.archivos.length > 0) {
            for (const archivo of comentario.archivos) {
                await ArchivoAdjunto.eliminar(archivo.id);
            }
        }

        // Eliminar el comentario
        await ComentarioCaso.eliminar(comentarioId);

        res.json({
            exito: true,
            mensaje: 'Comentario eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar comentario:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al eliminar comentario',
            error: error.message
        });
    }
};

module.exports = exports;
