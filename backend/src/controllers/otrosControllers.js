// Controladores consolidados para formularios, formatos, notificaciones, archivos y perfiles
const Formulario = require('../models/Formulario');
const Formato = require('../models/Formato');
const Notificacion = require('../models/Notificacion');
const ArchivoAdjunto = require('../models/ArchivoAdjunto');
const Perfil = require('../models/Perfil');
const LogAuditoria = require('../models/LogAuditoria');

// ========== FORMULARIOS ==========
exports.formularioCrear = async (req, res) => {
    try {
        const { area_id, tipo_solicitud, incluir_promesa_valor, campo_ubicacion_especifica_obligatorio } = req.body;

        if (!area_id) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El área es requerida'
            });
        }

        const formularioId = await Formulario.crear({ area_id, tipo_solicitud, incluir_promesa_valor, campo_ubicacion_especifica_obligatorio });

        res.status(201).json({
            exito: true,
            mensaje: 'Formulario creado exitosamente',
            datos: { id: formularioId }
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al crear formulario',
            error: error.message
        });
    }
};

exports.formularioListar = async (req, res) => {
    try {
        const formularios = await Formulario.listar();
        res.json({
            exito: true,
            datos: formularios
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar formularios',
            error: error.message
        });
    }
};

exports.formularioBuscarPorArea = async (req, res) => {
    try {
        const { areaId } = req.params;
        const formulario = await Formulario.buscarPorArea(areaId);

        res.json({
            exito: true,
            datos: formulario
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener formulario',
            error: error.message
        });
    }
};

// ========== FORMATOS ==========
exports.formatoCrear = async (req, res) => {
    try {
        const { categoria_id, nombre_campo, tipo_campo, opciones_lista, obligatorio, orden, solo_requerimiento } = req.body;

        if (!categoria_id || !nombre_campo || !tipo_campo) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Categoría, nombre y tipo de campo son requeridos'
            });
        }

        const formatoId = await Formato.crear({ categoria_id, nombre_campo, tipo_campo, opciones_lista, obligatorio, orden, solo_requerimiento });
        await LogAuditoria.registrarCreacion(req.usuario.id, 'formatos', formatoId, req.body, req);

        res.status(201).json({
            exito: true,
            mensaje: 'Formato creado exitosamente',
            datos: { id: formatoId }
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al crear formato',
            error: error.message
        });
    }
};

exports.formatoListarPorCategoria = async (req, res) => {
    try {
        const { categoriaId } = req.params;
        const formatos = await Formato.listarPorCategoria(categoriaId);

        res.json({
            exito: true,
            datos: formatos
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar formatos',
            error: error.message
        });
    }
};

exports.formatoActualizar = async (req, res) => {
    try {
        const { id } = req.params;
        await Formato.actualizar(id, req.body);

        res.json({
            exito: true,
            mensaje: 'Formato actualizado exitosamente'
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al actualizar formato',
            error: error.message
        });
    }
};

exports.formatoEliminar = async (req, res) => {
    try {
        const { id } = req.params;
        await Formato.eliminar(id);

        res.json({
            exito: true,
            mensaje: 'Formato eliminado exitosamente'
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al eliminar formato',
            error: error.message
        });
    }
};

// ========== NOTIFICACIONES ==========
exports.notificacionObtenerMias = async (req, res) => {
    try {
        const soloNoLeidas = req.query.solo_no_leidas === 'true';
        const notificaciones = await Notificacion.obtenerPorUsuario(req.usuario.id, soloNoLeidas);

        res.json({
            exito: true,
            datos: notificaciones
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener notificaciones',
            error: error.message
        });
    }
};

exports.notificacionMarcarLeida = async (req, res) => {
    try {
        const { id } = req.params;
        await Notificacion.marcarComoLeida(id);

        res.json({
            exito: true,
            mensaje: 'Notificación marcada como leída'
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al marcar notificación',
            error: error.message
        });
    }
};

exports.notificacionMarcarTodasLeidas = async (req, res) => {
    try {
        await Notificacion.marcarTodasComoLeidas(req.usuario.id);

        res.json({
            exito: true,
            mensaje: 'Todas las notificaciones marcadas como leídas'
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al marcar notificaciones',
            error: error.message
        });
    }
};

exports.notificacionContarNoLeidas = async (req, res) => {
    try {
        const total = await Notificacion.contarNoLeidas(req.usuario.id);

        res.json({
            exito: true,
            datos: { total }
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al contar notificaciones',
            error: error.message
        });
    }
};

// ========== ARCHIVOS ADJUNTOS ==========
exports.archivoSubir = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                exito: false,
                mensaje: 'No se proporcionó ningún archivo'
            });
        }

        const { referencia_tipo, referencia_id } = req.body;

        if (!referencia_tipo || !referencia_id) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Tipo y ID de referencia son requeridos'
            });
        }

        const archivoId = await ArchivoAdjunto.crear({
            nombre_original: req.file.originalname,
            nombre_archivo: req.file.filename,
            ruta_archivo: req.file.path,
            tipo_mime: req.file.mimetype,
            tamano_bytes: req.file.size,
            referencia_tipo,
            referencia_id,
            usuario_id: req.usuario.id
        });

        res.status(201).json({
            exito: true,
            mensaje: 'Archivo subido exitosamente',
            datos: { id: archivoId }
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al subir archivo',
            error: error.message
        });
    }
};

exports.archivoObtener = async (req, res) => {
    try {
        const { referenciaId, referenciaTipo } = req.params;
        const archivos = await ArchivoAdjunto.obtener(referenciaId, referenciaTipo);

        res.json({
            exito: true,
            datos: archivos
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener archivos',
            error: error.message
        });
    }
};

exports.archivoDescargar = async (req, res) => {
    try {
        const { id } = req.params;
        const archivo = await ArchivoAdjunto.buscarPorId(id);

        if (!archivo) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Archivo no encontrado'
            });
        }

        res.download(archivo.ruta_archivo, archivo.nombre_original);
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al descargar archivo',
            error: error.message
        });
    }
};

// ========== PERFILES ==========
exports.perfilListar = async (req, res) => {
    try {
        const perfiles = await Perfil.listar();

        res.json({
            exito: true,
            datos: perfiles
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar perfiles',
            error: error.message
        });
    }
};

exports.perfilObtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const perfil = await Perfil.buscarPorId(id);

        if (!perfil) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Perfil no encontrado'
            });
        }

        res.json({
            exito: true,
            datos: perfil
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener perfil',
            error: error.message
        });
    }
};

// ========== LOGS DE AUDITORÍA ==========
exports.logObtener = async (req, res) => {
    try {
        const filtros = {
            usuario_id: req.query.usuario_id,
            tabla_afectada: req.query.tabla_afectada,
            registro_id: req.query.registro_id,
            accion: req.query.accion,
            fecha_inicio: req.query.fecha_inicio,
            fecha_fin: req.query.fecha_fin,
            limite: req.query.limite || 100,
            offset: req.query.offset
        };

        const logs = await LogAuditoria.obtener(filtros);

        res.json({
            exito: true,
            datos: logs
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener logs',
            error: error.message
        });
    }
};

exports.logObtenerPorCaso = async (req, res) => {
    try {
        const { casoId } = req.params;
        const logs = await LogAuditoria.obtenerPorCaso(casoId);

        res.json({
            exito: true,
            datos: logs
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener logs del caso',
            error: error.message
        });
    }
};

// ========== SERVICIOS DEL HOSPITAL ==========
exports.serviciosListar = async (req, res) => {
    try {
        const { pool } = require('../config/database');

        // Intentar obtener de la base de datos primero
        try {
            const [servicios] = await pool.query(
                'SELECT id, nombre FROM servicios_hospital WHERE activo = TRUE ORDER BY nombre'
            );

            return res.json({
                exito: true,
                datos: servicios
            });
        } catch (dbError) {
            // Si la tabla no existe, retornar lista de servicios predeterminados
            const serviciosPredeterminados = [
                { id: 1, nombre: 'Consulta Externa' },
                { id: 2, nombre: 'Urgencias' },
                { id: 3, nombre: 'Hospitalización' },
                { id: 4, nombre: 'Cirugía' },
                { id: 5, nombre: 'Laboratorio Clínico' },
                { id: 6, nombre: 'Imagenología' },
                { id: 7, nombre: 'Farmacia' },
                { id: 8, nombre: 'Unidad de Cuidados Intensivos (UCI)' },
                { id: 9, nombre: 'Rehabilitación' },
                { id: 10, nombre: 'Nutrición' }
            ];

            return res.json({
                exito: true,
                datos: serviciosPredeterminados
            });
        }
    } catch (error) {
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar servicios',
            error: error.message
        });
    }
};
