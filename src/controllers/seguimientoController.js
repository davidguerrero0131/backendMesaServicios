// Controlador para gestión de seguimientos de casos
const { validationResult, body } = require('express-validator');
const Seguimiento = require('../models/Seguimiento');
const Caso = require('../models/Caso');
const Notificacion = require('../models/Notificacion');
const LogAuditoria = require('../models/LogAuditoria');

// Validaciones
const validacionesCrear = [
    body('caso_id')
        .notEmpty().withMessage('El ID del caso es obligatorio')
        .isInt({ min: 1 }).withMessage('El ID del caso debe ser un número entero positivo'),
    body('comentario')
        .trim()
        .notEmpty().withMessage('El comentario es obligatorio')
        .isLength({ min: 10, max: 5000 }).withMessage('El comentario debe tener entre 10 y 5000 caracteres'),
    body('es_solucion')
        .optional()
        .isBoolean().withMessage('El campo es_solucion debe ser verdadero o falso'),
    body('tipo')
        .optional()
        .isIn(['seguimiento', 'solucion']).withMessage('El tipo debe ser seguimiento o solucion')
];

class SeguimientoController {
    // Crear un nuevo seguimiento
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

            const { caso_id, comentario, es_solucion } = req.body;
            const usuario_id = req.usuario.id;

            // Verificar que el caso existe
            const caso = await Caso.buscarPorId(caso_id);
            if (!caso) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Caso no encontrado'
                });
            }

            // Verificar que el caso no esté cerrado (a menos que sea una solución)
            if (caso.estado === 'cerrado' && !es_solucion) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'No se pueden agregar seguimientos a un caso cerrado'
                });
            }

            // Si es solución, verificar permisos (solo soporte puede cerrar casos)
            if (es_solucion) {
                const perfil = req.usuario.perfil_nombre;
                if (perfil !== 'Soporte Profesional' && perfil !== 'Administrador') {
                    return res.status(403).json({
                        exito: false,
                        mensaje: 'No tiene permisos para cerrar casos'
                    });
                }

                // Verificar que el usuario está asignado al caso o es administrador
                if (perfil !== 'Administrador') {
                    const asignados = await Caso.obtenerAsignados(caso_id);
                    const estaAsignado = asignados.some(a => a.usuario_soporte_id === usuario_id);

                    if (!estaAsignado) {
                        return res.status(403).json({
                            exito: false,
                            mensaje: 'Solo los usuarios asignados pueden cerrar el caso'
                        });
                    }
                }
            }

            // Crear seguimiento
            const tipo = es_solucion ? 'solucion' : 'seguimiento';
            const resultado = await Seguimiento.crear({
                caso_id,
                usuario_id,
                comentario,
                es_solucion: es_solucion || false,
                tipo
            });

            // Actualizar estado del caso
            if (es_solucion) {
                await Caso.cerrar(caso_id, usuario_id, comentario);
            } else {
                // Solo cambiar el estado cuando sea el primer seguimiento de un usuario de soporte
                const perfil = req.usuario.perfil_nombre;
                if ((perfil === 'Soporte Profesional' || perfil === 'Administrador') && caso.estado === 'nuevo') {
                    // Primer seguimiento de soporte: cambiar estado a "en_curso"
                    await Caso.actualizarEstado(caso_id, 'en_curso');
                } else if (caso.estado === 'en_curso') {
                    // Si ya está en curso, cambiar a "en_seguimiento" cuando haya múltiples seguimientos
                    const seguimientosExistentes = await Seguimiento.listarPorCaso(caso_id);
                    if (seguimientosExistentes.length > 0) {
                        await Caso.actualizarEstado(caso_id, 'en_seguimiento');
                    }
                }
                // Si el caso ya está en "en_seguimiento", no cambiar el estado
            }

            // Crear notificaciones
            if (es_solucion) {
                // Notificar al solicitante que su caso fue cerrado
                await Notificacion.crear({
                    usuario_id: caso.usuario_solicitante_id,
                    caso_id: caso_id,
                    tipo: 'cierre',
                    mensaje: `Su caso ${caso.numero_caso} ha sido cerrado con una solución`
                });
            } else {
                // Notificar al solicitante del seguimiento
                if (usuario_id !== caso.usuario_solicitante_id) {
                    await Notificacion.crear({
                        usuario_id: caso.usuario_solicitante_id,
                        caso_id: caso_id,
                        tipo: 'seguimiento',
                        mensaje: `Se agregó un seguimiento a su caso ${caso.numero_caso}`
                    });
                }

                // Notificar a los usuarios asignados (excepto quien hizo el seguimiento)
                const asignados = await Caso.obtenerAsignados(caso_id);
                for (const asignado of asignados) {
                    if (asignado.usuario_soporte_id !== usuario_id) {
                        await Notificacion.crear({
                            usuario_id: asignado.usuario_soporte_id,
                            caso_id: caso_id,
                            tipo: 'comentario',
                            mensaje: `Se agregó un nuevo comentario al caso ${caso.numero_caso}`
                        });
                    }
                }
            }

            // Registrar en auditoría
            await LogAuditoria.registrar({
                usuario_id: req.usuario.id,
                accion: es_solucion ? 'cerrar_caso' : 'agregar_seguimiento',
                tabla_afectada: 'seguimientos',
                registro_id: resultado.id,
                datos_nuevos: {
                    caso_id,
                    comentario,
                    es_solucion,
                    tipo
                },
                ip_address: req.ip,
                user_agent: req.get('user-agent')
            });

            res.status(201).json({
                exito: true,
                mensaje: es_solucion ? 'Caso cerrado exitosamente' : 'Seguimiento agregado exitosamente',
                datos: resultado
            });

        } catch (error) {
            console.error('Error al crear seguimiento:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al crear el seguimiento',
                error: error.message
            });
        }
    }

    // Listar seguimientos de un caso
    static async listarPorCaso(req, res) {
        try {
            const { casoId } = req.params;
            const { incluir_archivos } = req.query;

            // Verificar que el caso existe
            const caso = await Caso.buscarPorId(casoId);
            if (!caso) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Caso no encontrado'
                });
            }

            // Verificar permisos: solo el solicitante, usuarios asignados y administradores pueden ver los seguimientos
            const usuario = req.usuario;
            const perfil = usuario.perfil_nombre;

            if (perfil !== 'Administrador') {
                if (caso.usuario_solicitante_id !== usuario.id) {
                    // Verificar si está asignado al caso
                    const asignados = await Caso.obtenerAsignados(casoId);
                    const estaAsignado = asignados.some(a => a.usuario_soporte_id === usuario.id);

                    if (!estaAsignado) {
                        return res.status(403).json({
                            exito: false,
                            mensaje: 'No tiene permisos para ver los seguimientos de este caso'
                        });
                    }
                }
            }

            // Obtener seguimientos
            let seguimientos;
            if (incluir_archivos === 'true') {
                seguimientos = await Seguimiento.listarPorCasoConArchivos(casoId);
            } else {
                seguimientos = await Seguimiento.listarPorCaso(casoId);
            }

            res.json({
                exito: true,
                datos: seguimientos,
                total: seguimientos.length
            });

        } catch (error) {
            console.error('Error al listar seguimientos:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al obtener los seguimientos',
                error: error.message
            });
        }
    }

    // Obtener un seguimiento por ID
    static async obtenerPorId(req, res) {
        try {
            const { id } = req.params;

            const seguimiento = await Seguimiento.buscarPorId(id);

            if (!seguimiento) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Seguimiento no encontrado'
                });
            }

            res.json({
                exito: true,
                datos: seguimiento
            });

        } catch (error) {
            console.error('Error al obtener seguimiento:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al obtener el seguimiento',
                error: error.message
            });
        }
    }

    // Obtener la solución de un caso
    static async obtenerSolucion(req, res) {
        try {
            const { casoId } = req.params;

            // Verificar que el caso existe
            const caso = await Caso.buscarPorId(casoId);
            if (!caso) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'Caso no encontrado'
                });
            }

            const solucion = await Seguimiento.obtenerSolucion(casoId);

            if (!solucion) {
                return res.status(404).json({
                    exito: false,
                    mensaje: 'El caso no tiene solución registrada'
                });
            }

            res.json({
                exito: true,
                datos: solucion
            });

        } catch (error) {
            console.error('Error al obtener solución:', error);
            res.status(500).json({
                exito: false,
                mensaje: 'Error al obtener la solución',
                error: error.message
            });
        }
    }
}

module.exports = {
    SeguimientoController,
    validacionesCrear
};
