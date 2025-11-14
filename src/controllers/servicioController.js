// Controlador para gestión de servicios/localizaciones institucionales
const { validationResult, body } = require('express-validator');
const Servicio = require('../models/Servicio');
const LogAuditoria = require('../models/LogAuditoria');

// Validaciones
const validacionesCrear = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre del servicio es obligatorio')
        .isLength({ min: 3, max: 255 }).withMessage('El nombre debe tener entre 3 y 255 caracteres'),
    body('descripcion')
        .optional()
        .trim()
        .isLength({ max: 1000 }).withMessage('La descripción no puede exceder 1000 caracteres'),
    body('orden')
        .optional()
        .isInt({ min: 0 }).withMessage('El orden debe ser un número entero positivo')
];

const validacionesActualizar = [
    body('nombre')
        .optional()
        .trim()
        .notEmpty().withMessage('El nombre del servicio no puede estar vacío')
        .isLength({ min: 3, max: 255 }).withMessage('El nombre debe tener entre 3 y 255 caracteres'),
    body('descripcion')
        .optional()
        .trim()
        .isLength({ max: 1000 }).withMessage('La descripción no puede exceder 1000 caracteres'),
    body('orden')
        .optional()
        .isInt({ min: 0 }).withMessage('El orden debe ser un número entero positivo'),
    body('activo')
        .optional()
        .isBoolean().withMessage('El campo activo debe ser verdadero o falso')
];

class ServicioController {
    // Crear un nuevo servicio
    static async crear(req, res) {
        try {
            // Validar datos
            const errores = validationResult(req);
            if (!errores.isEmpty()) {
                return res.status(400).json({
                    exito: false,
                    errores: errores.array()
                });
            }

            const { nombre } = req.body;

            // Verificar si ya existe un servicio con ese nombre
            const servicioExistente = await Servicio.buscarPorNombre(nombre);
            if (servicioExistente) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'Ya existe un servicio con ese nombre'
                });
            }

            // Crear servicio
            const resultado = await Servicio.crear(req.body);

            // Registrar en auditoría
            await LogAuditoria.registrar({
                usuario_id: req.usuario.id,
                accion: 'crear_servicio',
                tabla_afectada: 'servicios',
                registro_id: resultado.id,
                datos_nuevos: req.body,
                ip_address: req.ip,
                user_agent: req.get('user-agent')
            });

            res.status(201).json({
                exito: true,
                mensaje: 'Servicio creado exitosamente',
                datos: resultado
            });

        } catch (error) {
            console.error('Error al crear servicio:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al crear el servicio',
                error: error.message
            });
        }
    }

    // Listar todos los servicios
    static async listar(req, res) {
        try {
            const { busqueda, limite, offset, activo } = req.query;

            const filtros = {
                busqueda,
                limite,
                offset
            };

            // Solo agregar filtro activo si se especifica
            if (activo !== undefined) {
                filtros.activo = activo === 'true';
            }

            const servicios = await Servicio.listar(filtros);

            const total = await Servicio.contarTotal(filtros);

            res.json({
                exito: true,
                datos: servicios,
                total,
                pagina: offset ? Math.floor(offset / limite) + 1 : 1,
                porPagina: limite ? parseInt(limite) : servicios.length
            });

        } catch (error) {
            console.error('Error al listar servicios:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al obtener los servicios',
                error: error.message
            });
        }
    }

    // Obtener un servicio por ID
    static async obtenerPorId(req, res) {
        try {
            const { id } = req.params;

            const servicio = await Servicio.buscarPorId(id);

            if (!servicio) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Servicio no encontrado'
                });
            }

            res.json({
                exito: true,
                datos: servicio
            });

        } catch (error) {
            console.error('Error al obtener servicio:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al obtener el servicio',
                error: error.message
            });
        }
    }

    // Actualizar un servicio
    static async actualizar(req, res) {
        try {
            // Validar datos
            const errores = validationResult(req);
            if (!errores.isEmpty()) {
                return res.status(400).json({
                    exito: false,
                    errores: errores.array()
                });
            }

            const { id } = req.params;

            // Verificar que existe
            const servicioActual = await Servicio.buscarPorId(id);
            if (!servicioActual) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Servicio no encontrado'
                });
            }

            // Si se está cambiando el nombre, verificar que no exista otro con ese nombre
            if (req.body.nombre && req.body.nombre !== servicioActual.nombre) {
                const servicioExistente = await Servicio.buscarPorNombre(req.body.nombre);
                if (servicioExistente) {
                    return res.status(400).json({
                        exito: false,
                        mensaje: 'Ya existe otro servicio con ese nombre'
                    });
                }
            }

            // Actualizar servicio
            const actualizado = await Servicio.actualizar(id, req.body);

            if (!actualizado) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'No se pudo actualizar el servicio'
                });
            }

            // Registrar en auditoría
            await LogAuditoria.registrar({
                usuario_id: req.usuario.id,
                accion: 'actualizar_servicio',
                tabla_afectada: 'servicios',
                registro_id: id,
                datos_anteriores: servicioActual,
                datos_nuevos: req.body,
                ip_address: req.ip,
                user_agent: req.get('user-agent')
            });

            res.json({
                exito: true,
                mensaje: 'Servicio actualizado exitosamente'
            });

        } catch (error) {
            console.error('Error al actualizar servicio:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al actualizar el servicio',
                error: error.message
            });
        }
    }

    // Desactivar un servicio
    static async desactivar(req, res) {
        try {
            const { id } = req.params;

            // Verificar que existe
            const servicio = await Servicio.buscarPorId(id);
            if (!servicio) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Servicio no encontrado'
                });
            }

            // Verificar si está en uso
            const enUso = await Servicio.estaEnUso(id);
            if (enUso) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'No se puede desactivar el servicio porque está siendo utilizado en casos existentes'
                });
            }

            // Desactivar servicio
            const desactivado = await Servicio.desactivar(id);

            if (!desactivado) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'No se pudo desactivar el servicio'
                });
            }

            // Registrar en auditoría
            await LogAuditoria.registrar({
                usuario_id: req.usuario.id,
                accion: 'desactivar_servicio',
                tabla_afectada: 'servicios',
                registro_id: id,
                datos_anteriores: servicio,
                ip_address: req.ip,
                user_agent: req.get('user-agent')
            });

            res.json({
                exito: true,
                mensaje: 'Servicio desactivado exitosamente'
            });

        } catch (error) {
            console.error('Error al desactivar servicio:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al desactivar el servicio',
                error: error.message
            });
        }
    }

    // Reordenar servicios
    static async reordenar(req, res) {
        try {
            const { servicios } = req.body;

            if (!Array.isArray(servicios) || servicios.length === 0) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'Debe proporcionar un arreglo de servicios con sus IDs'
                });
            }

            await Servicio.reordenar(servicios);

            // Registrar en auditoría
            await LogAuditoria.registrar({
                usuario_id: req.usuario.id,
                accion: 'reordenar_servicios',
                tabla_afectada: 'servicios',
                datos_nuevos: { servicios },
                ip_address: req.ip,
                user_agent: req.get('user-agent')
            });

            res.json({
                exito: true,
                mensaje: 'Servicios reordenados exitosamente'
            });

        } catch (error) {
            console.error('Error al reordenar servicios:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al reordenar los servicios',
                error: error.message
            });
        }
    }
}

module.exports = {
    ServicioController,
    validacionesCrear,
    validacionesActualizar
};
