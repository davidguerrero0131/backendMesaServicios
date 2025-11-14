// Controlador de casos
const Caso = require('../models/Caso');
const Notificacion = require('../models/Notificacion');
const LogAuditoria = require('../models/LogAuditoria');
const CasoLog = require('../models/CasoLog');
const ArchivoAdjunto = require('../models/ArchivoAdjunto');
const Area = require('../models/Area');

// Crear caso
exports.crear = async (req, res) => {
    try {
        const { tipo, area_id, categoria_id, promesa_valor, servicio_id, ubicacion_especifica, descripcion, prioridad, datos_formatos } = req.body;

        if (!tipo || !area_id || !categoria_id || !servicio_id || !descripcion) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Faltan campos requeridos'
            });
        }

        // VALIDACIÓN LÓGICA CONDICIONAL: Incidencia vs Requerimiento
        // Si es Incidencia, debe ser del área "Gestión de la Información" (ID=2)
        if (tipo === 'incidencia') {
            const areaGestionInfo = await Area.buscarPorNombre('Gestión de la Información');
            if (!areaGestionInfo) {
                return res.status(500).json({
                    exito: false,
                    mensaje: 'Error: No se encontró el área de Gestión de la Información'
                });
            }

            if (parseInt(area_id) !== parseInt(areaGestionInfo.id)) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'Las incidencias solo pueden crearse en el área de Gestión de la Información'
                });
            }
        }

        const casoData = await Caso.crear({
            tipo,
            area_id,
            categoria_id,
            usuario_solicitante_id: req.usuario.id,
            promesa_valor,
            servicio_id,
            ubicacion_especifica,
            descripcion,
            prioridad
        });

        // Guardar datos de formatos personalizados si existen
        if (datos_formatos && datos_formatos.length > 0) {
            await Caso.guardarDatosFormatos(casoData.id, datos_formatos);
        }

        // Registrar en logs de auditoría
        await LogAuditoria.registrarCreacion(req.usuario.id, 'casos', casoData.id, req.body, req);

        // Registrar en caso_logs (nuevo sistema de auditoría específico de casos)
        await CasoLog.registrarCreacion(casoData.id, req.usuario.id, descripcion);

        res.status(201).json({
            exito: true,
            mensaje: 'Caso creado exitosamente',
            datos: casoData
        });
    } catch (error) {
        console.error('Error al crear caso:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al crear caso',
            error: error.message
        });
    }
};

// Listar casos
exports.listar = async (req, res) => {
    try {
        const filtros = {
            estado: req.query.estado,
            tipo: req.query.tipo,
            area_id: req.query.area_id,
            categoria_id: req.query.categoria_id,
            usuario_solicitante_id: req.query.usuario_solicitante_id,
            prioridad: req.query.prioridad,
            busqueda: req.query.busqueda,
            limite: req.query.limite,
            offset: req.query.offset
        };

        let casos = [];

        // REGLAS DE VISIBILIDAD SEGÚN PERFIL Y ESTADO
        if (req.usuario.perfil_nombre === 'Administrador') {
            // Administrador: ve todos los casos
            casos = await Caso.listar(filtros);
        }
        else if (req.usuario.perfil_nombre === 'Solicitante') {
            // Solicitante: solo ve sus propios casos
            filtros.usuario_solicitante_id = req.usuario.id;
            casos = await Caso.listar(filtros);
        }
        else if (req.usuario.perfil_nombre === 'Soporte Profesional') {
            // Soporte Profesional: visibilidad según estado del caso

            // Obtener todos los casos (sin filtro de visibilidad aún)
            const todosCasos = await Caso.listar(filtros);

            // Obtener IDs de casos asignados a este usuario
            const casosAsignados = await Caso.obtenerCasosAsignados(req.usuario.id);
            const idsAsignados = new Set(casosAsignados.map(c => c.id));

            // Filtrar según reglas de visibilidad
            casos = todosCasos.filter(caso => {
                // Si es el creador del caso, siempre puede verlo
                if (caso.usuario_solicitante_id === req.usuario.id) {
                    return true;
                }

                // Estado "nuevo": visible si el área del caso coincide con el área del usuario
                if (caso.estado === 'nuevo') {
                    return caso.area_id === req.usuario.area_id;
                }

                // Estados "asignado", "en_curso", "en_seguimiento", "cerrado":
                // solo visible si está asignado explícitamente
                if (['asignado', 'en_curso', 'en_seguimiento', 'cerrado'].includes(caso.estado)) {
                    return idsAsignados.has(caso.id);
                }

                // Por defecto, no mostrar
                return false;
            });
        }

        res.json({
            exito: true,
            datos: casos
        });
    } catch (error) {
        console.error('Error al listar casos:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar casos',
            error: error.message
        });
    }
};

// Obtener mis casos asignados
exports.obtenerMisAsignados = async (req, res) => {
    try {
        const casos = await Caso.obtenerCasosAsignados(req.usuario.id);

        res.json({
            exito: true,
            datos: casos
        });
    } catch (error) {
        console.error('Error al obtener casos asignados:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener casos asignados',
            error: error.message
        });
    }
};

// Obtener caso por ID
exports.obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const caso = await Caso.buscarPorId(id);

        if (!caso) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Caso no encontrado'
            });
        }

        // Verificar permisos de acceso al caso
        // Solicitante: solo sus propios casos
        if (req.usuario.perfil_nombre === 'Solicitante') {
            if (caso.usuario_solicitante_id !== req.usuario.id) {
                return res.status(403).json({
                    exito: false,
                    mensaje: 'No tienes permisos para ver este caso'
                });
            }
        }
        // Soporte Profesional: solo casos de su área o casos asignados a él
        else if (req.usuario.perfil_nombre === 'Soporte Profesional') {
            const asignadosDelCaso = await Caso.obtenerAsignados(id);
            const estaAsignado = asignadosDelCaso.some(asignado => asignado.usuario_soporte_id === req.usuario.id);

            if (caso.area_id !== req.usuario.area_id && !estaAsignado) {
                return res.status(403).json({
                    exito: false,
                    mensaje: 'No tienes permisos para ver este caso'
                });
            }
        }
        // Administrador: puede ver todos los casos

        // Obtener asignados, seguimientos, datos de formatos y archivos
        const [asignados, seguimientos, datosFormatos, archivos] = await Promise.all([
            Caso.obtenerAsignados(id),
            Caso.obtenerSeguimientos(id),
            Caso.obtenerDatosFormatos(id),
            ArchivoAdjunto.obtenerPorCaso(id)
        ]);

        res.json({
            exito: true,
            datos: {
                ...caso,
                asignados,
                seguimientos,
                datos_formatos: datosFormatos,
                archivos
            }
        });
    } catch (error) {
        console.error('Error al obtener caso:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener caso',
            error: error.message
        });
    }
};

// Asignar caso
exports.asignar = async (req, res) => {
    try {
        const { id } = req.params;
        const { usuario_soporte_id } = req.body;

        if (!usuario_soporte_id) {
            return res.status(400).json({
                exito: false,
                mensaje: 'ID de usuario de soporte requerido'
            });
        }

        // Obtener el caso
        const caso = await Caso.buscarPorId(id);
        if (!caso) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Caso no encontrado'
            });
        }

        // Verificar que el usuario que asigna tiene permiso (debe ser del área del caso o administrador)
        if (req.usuario.perfil_nombre === 'Soporte Profesional') {
            if (caso.area_id !== req.usuario.area_id) {
                return res.status(403).json({
                    exito: false,
                    mensaje: 'No puedes asignar casos de otras áreas'
                });
            }
        }

        // Obtener el usuario al que se va a asignar
        const Usuario = require('../models/Usuario');
        const usuarioSoporte = await Usuario.buscarPorId(usuario_soporte_id);

        if (!usuarioSoporte || !usuarioSoporte.activo) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Usuario de soporte no válido o inactivo'
            });
        }

        // Verificar que el usuario a asignar tenga perfil de Soporte Profesional o Administrador
        if (!['Soporte Profesional', 'Administrador'].includes(usuarioSoporte.perfil_nombre)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El usuario debe tener perfil de Soporte Profesional o Administrador'
            });
        }

        // Verificar que el usuario a asignar esté en la misma área del caso (excepto administradores)
        if (usuarioSoporte.perfil_nombre !== 'Administrador') {
            if (usuarioSoporte.area_id !== caso.area_id) {
                return res.status(400).json({
                    exito: false,
                    mensaje: 'El usuario de soporte debe pertenecer al área del caso'
                });
            }
        }

        // Verificar si ya está asignado
        const asignados = await Caso.obtenerAsignados(id);
        const yaAsignado = asignados.some(a => a.usuario_soporte_id === usuario_soporte_id);

        if (yaAsignado) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El usuario ya está asignado a este caso'
            });
        }

        await Caso.asignar(id, usuario_soporte_id, req.usuario.id);

        // Crear notificación
        await Notificacion.notificarAsignacion(id, usuario_soporte_id, req.usuario.id);

        await LogAuditoria.registrar({
            usuario_id: req.usuario.id,
            accion: 'Asignar caso',
            tabla_afectada: 'asignaciones_casos',
            registro_id: id,
            datos_nuevos: { caso_id: id, usuario_soporte_id },
            ip_address: req.ip,
            user_agent: req.headers['user-agent']
        });

        // Registrar en caso_logs
        if (usuario_soporte_id === req.usuario.id) {
            await CasoLog.registrarAutoAsignacion(id, req.usuario.id);
        } else {
            await CasoLog.registrarAsignacion(id, req.usuario.id, [usuario_soporte_id]);
        }

        res.json({
            exito: true,
            mensaje: 'Caso asignado exitosamente'
        });
    } catch (error) {
        console.error('Error al asignar caso:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al asignar caso',
            error: error.message
        });
    }
};

// Agregar seguimiento
exports.agregarSeguimiento = async (req, res) => {
    try {
        const { id } = req.params;
        const { comentario } = req.body;

        if (!comentario) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El comentario es requerido'
            });
        }

        const seguimientoId = await Caso.agregarSeguimiento(id, req.usuario.id, comentario);

        // Obtener caso para notificaciones
        const caso = await Caso.buscarPorId(id);
        const asignados = await Caso.obtenerAsignados(id);

        // Crear notificaciones
        await Notificacion.notificarSeguimiento(id, caso.usuario_solicitante_id, asignados);

        await LogAuditoria.registrarCreacion(req.usuario.id, 'seguimientos', seguimientoId, { caso_id: id, comentario }, req);

        res.status(201).json({
            exito: true,
            mensaje: 'Seguimiento agregado exitosamente',
            datos: { id: seguimientoId }
        });
    } catch (error) {
        console.error('Error al agregar seguimiento:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al agregar seguimiento',
            error: error.message
        });
    }
};

// Cerrar caso
exports.cerrar = async (req, res) => {
    try {
        const { id } = req.params;
        const { solucion } = req.body;

        if (!solucion) {
            return res.status(400).json({
                exito: false,
                mensaje: 'La solución es requerida'
            });
        }

        await Caso.cerrar(id, req.usuario.id, solucion);

        // Obtener caso para notificación
        const caso = await Caso.buscarPorId(id);

        // Notificar cierre
        await Notificacion.notificarCierre(id, caso.usuario_solicitante_id);

        await LogAuditoria.registrar({
            usuario_id: req.usuario.id,
            accion: 'Cerrar caso',
            tabla_afectada: 'casos',
            registro_id: id,
            datos_nuevos: { estado: 'cerrado', solucion },
            ip_address: req.ip,
            user_agent: req.headers['user-agent']
        });

        // Registrar en caso_logs
        await CasoLog.registrarCierre(id, req.usuario.id, solucion);

        res.json({
            exito: true,
            mensaje: 'Caso cerrado exitosamente'
        });
    } catch (error) {
        console.error('Error al cerrar caso:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al cerrar caso',
            error: error.message
        });
    }
};

// Obtener estadísticas
exports.obtenerEstadisticas = async (req, res) => {
    try {
        const filtros = {
            area_id: req.query.area_id,
            fecha_inicio: req.query.fecha_inicio,
            fecha_fin: req.query.fecha_fin
        };

        const estadisticas = await Caso.obtenerEstadisticas(filtros);

        res.json({
            exito: true,
            datos: estadisticas
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener estadísticas',
            error: error.message
        });
    }
};
