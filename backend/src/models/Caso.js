// Modelo para gestión de casos/tickets
const { pool } = require('../config/database');

class Caso {
    // Generar número de caso único
    static async generarNumeroCaso() {
        const anio = new Date().getFullYear();
        const [resultado] = await pool.execute(
            `SELECT COUNT(*) as total FROM casos WHERE YEAR(fecha_creacion) = ?`,
            [anio]
        );

        const numero = resultado[0].total + 1;
        return `CASO-${anio}-${numero.toString().padStart(6, '0')}`;
    }

    // Crear un nuevo caso
    static async crear(datos) {
        const numeroCaso = await this.generarNumeroCaso();

        const {
            tipo,
            area_id,
            categoria_id,
            usuario_solicitante_id,
            promesa_valor,
            servicio_id,
            ubicacion_especifica,
            descripcion,
            prioridad
        } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id,
                               promesa_valor, servicio_id, ubicacion_especifica, descripcion, prioridad, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'nuevo')`,
            [
                numeroCaso,
                tipo,
                area_id,
                categoria_id,
                usuario_solicitante_id,
                promesa_valor || null,
                servicio_id,
                ubicacion_especifica || null,
                descripcion,
                prioridad || 'media'
            ]
        );

        return {
            id: resultado.insertId,
            numero_caso: numeroCaso
        };
    }

    // Buscar caso por ID
    static async buscarPorId(id) {
        const [casos] = await pool.execute(
            `SELECT c.*,
                    a.nombre as area_nombre,
                    cat.nombre as categoria_nombre,
                    s.nombre as servicio_nombre,
                    u.nombre_completo as solicitante_nombre,
                    u.correo as solicitante_correo,
                    u.codigo as solicitante_codigo
             FROM casos c
             LEFT JOIN areas a ON c.area_id = a.id
             LEFT JOIN categorias cat ON c.categoria_id = cat.id
             LEFT JOIN servicios s ON c.servicio_id = s.id
             LEFT JOIN usuarios u ON c.usuario_solicitante_id = u.id
             WHERE c.id = ?`,
            [id]
        );

        return casos[0] || null;
    }

    // Buscar caso por número
    static async buscarPorNumero(numeroCaso) {
        const [casos] = await pool.execute(
            `SELECT c.*,
                    a.nombre as area_nombre,
                    cat.nombre as categoria_nombre,
                    s.nombre as servicio_nombre,
                    u.nombre_completo as solicitante_nombre,
                    u.correo as solicitante_correo
             FROM casos c
             LEFT JOIN areas a ON c.area_id = a.id
             LEFT JOIN categorias cat ON c.categoria_id = cat.id
             LEFT JOIN servicios s ON c.servicio_id = s.id
             LEFT JOIN usuarios u ON c.usuario_solicitante_id = u.id
             WHERE c.numero_caso = ?`,
            [numeroCaso]
        );

        return casos[0] || null;
    }

    // Listar casos con filtros
    static async listar(filtros = {}) {
        let query = `SELECT c.id, c.numero_caso, c.tipo, c.estado, c.prioridad,
                            c.promesa_valor, c.descripcion, c.fecha_creacion, c.fecha_cierre,
                            c.area_id, c.usuario_solicitante_id,
                            a.nombre as area_nombre,
                            cat.nombre as categoria_nombre,
                            s.nombre as servicio_nombre,
                            u.nombre_completo as solicitante_nombre,
                            u.codigo as solicitante_codigo,
                            (SELECT COUNT(*) FROM asignaciones_casos ac WHERE ac.caso_id = c.id AND ac.activo = true) as total_asignados
                     FROM casos c
                     LEFT JOIN areas a ON c.area_id = a.id
                     LEFT JOIN categorias cat ON c.categoria_id = cat.id
                     LEFT JOIN servicios s ON c.servicio_id = s.id
                     LEFT JOIN usuarios u ON c.usuario_solicitante_id = u.id
                     WHERE 1=1`;

        const parametros = [];

        if (filtros.estado) {
            query += ' AND c.estado = ?';
            parametros.push(filtros.estado);
        }

        if (filtros.tipo) {
            query += ' AND c.tipo = ?';
            parametros.push(filtros.tipo);
        }

        if (filtros.area_id) {
            query += ' AND c.area_id = ?';
            parametros.push(filtros.area_id);
        }

        if (filtros.categoria_id) {
            query += ' AND c.categoria_id = ?';
            parametros.push(filtros.categoria_id);
        }

        if (filtros.usuario_solicitante_id) {
            query += ' AND c.usuario_solicitante_id = ?';
            parametros.push(filtros.usuario_solicitante_id);
        }

        if (filtros.prioridad) {
            query += ' AND c.prioridad = ?';
            parametros.push(filtros.prioridad);
        }

        if (filtros.busqueda) {
            query += ' AND (c.numero_caso LIKE ? OR c.descripcion LIKE ? OR u.nombre_completo LIKE ?)';
            const terminoBusqueda = `%${filtros.busqueda}%`;
            parametros.push(terminoBusqueda, terminoBusqueda, terminoBusqueda);
        }

        query += ' ORDER BY c.fecha_creacion DESC';

        if (filtros.limite) {
            const limite = parseInt(filtros.limite);
            if (!isNaN(limite) && limite > 0) {
                query += ` LIMIT ${limite}`;

                if (filtros.offset) {
                    const offset = parseInt(filtros.offset);
                    if (!isNaN(offset) && offset >= 0) {
                        query += ` OFFSET ${offset}`;
                    }
                }
            }
        }

        const [casos] = await pool.execute(query, parametros);
        return casos;
    }

    // Obtener casos asignados a un usuario
    static async obtenerCasosAsignados(usuarioId) {
        const [casos] = await pool.execute(
            `SELECT DISTINCT c.id, c.numero_caso, c.tipo, c.estado, c.prioridad,
                            c.promesa_valor, c.descripcion, c.fecha_creacion,
                            a.nombre as area_nombre,
                            cat.nombre as categoria_nombre,
                            s.nombre as servicio_nombre,
                            u.nombre_completo as solicitante_nombre
             FROM casos c
             INNER JOIN asignaciones_casos ac ON c.id = ac.caso_id
             LEFT JOIN areas a ON c.area_id = a.id
             LEFT JOIN categorias cat ON c.categoria_id = cat.id
             LEFT JOIN servicios s ON c.servicio_id = s.id
             LEFT JOIN usuarios u ON c.usuario_solicitante_id = u.id
             WHERE ac.usuario_soporte_id = ? AND ac.activo = true
             ORDER BY c.fecha_creacion DESC`,
            [usuarioId]
        );

        return casos;
    }

    // Actualizar estado del caso
    static async actualizarEstado(id, nuevoEstado) {
        const camposActualizar = ['estado = ?'];
        const valores = [nuevoEstado];

        if (nuevoEstado === 'en_curso') {
            camposActualizar.push('fecha_asignacion = CURRENT_TIMESTAMP');
        } else if (nuevoEstado === 'cerrado') {
            camposActualizar.push('fecha_cierre = CURRENT_TIMESTAMP');
        }

        valores.push(id);

        const [resultado] = await pool.execute(
            `UPDATE casos SET ${camposActualizar.join(', ')} WHERE id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }

    // Asignar caso a un usuario de soporte
    static async asignar(casoId, usuarioSoporteId, usuarioAsignoId) {
        const [resultado] = await pool.execute(
            `INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id)
             VALUES (?, ?, ?)`,
            [casoId, usuarioSoporteId, usuarioAsignoId]
        );

        // Actualizar estado del caso a "en_curso"
        await this.actualizarEstado(casoId, 'en_curso');

        return resultado.insertId;
    }

    // Obtener usuarios asignados a un caso
    static async obtenerAsignados(casoId) {
        const [asignados] = await pool.execute(
            `SELECT ac.*, u.nombre_completo, u.correo, u.codigo
             FROM asignaciones_casos ac
             INNER JOIN usuarios u ON ac.usuario_soporte_id = u.id
             WHERE ac.caso_id = ? AND ac.activo = true
             ORDER BY ac.fecha_asignacion DESC`,
            [casoId]
        );

        return asignados;
    }

    // Agregar seguimiento
    static async agregarSeguimiento(casoId, usuarioId, comentario, esSolucion = false) {
        const tipo = esSolucion ? 'solucion' : 'seguimiento';

        const [resultado] = await pool.execute(
            `INSERT INTO seguimientos (caso_id, usuario_id, comentario, es_solucion, tipo)
             VALUES (?, ?, ?, ?, ?)`,
            [casoId, usuarioId, comentario, esSolucion, tipo]
        );

        // Si es seguimiento normal, actualizar estado a "en_seguimiento"
        if (!esSolucion) {
            await this.actualizarEstado(casoId, 'en_seguimiento');
        }

        return resultado.insertId;
    }

    // Cerrar caso con solución
    static async cerrar(casoId, usuarioId, solucion) {
        // Agregar seguimiento de solución
        await this.agregarSeguimiento(casoId, usuarioId, solucion, true);

        // Actualizar caso
        const [resultado] = await pool.execute(
            `UPDATE casos SET estado = 'cerrado', solucion = ?, fecha_cierre = CURRENT_TIMESTAMP WHERE id = ?`,
            [solucion, casoId]
        );

        return resultado.affectedRows > 0;
    }

    // Obtener seguimientos de un caso
    static async obtenerSeguimientos(casoId) {
        const [seguimientos] = await pool.execute(
            `SELECT s.*, u.nombre_completo, u.codigo as usuario_codigo
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             WHERE s.caso_id = ?
             ORDER BY s.fecha_creacion ASC`,
            [casoId]
        );

        return seguimientos;
    }

    // Obtener datos de formatos personalizados
    static async obtenerDatosFormatos(casoId) {
        const [datos] = await pool.execute(
            `SELECT cdf.*, f.nombre_campo, f.tipo_campo
             FROM casos_datos_formatos cdf
             INNER JOIN formatos f ON cdf.formato_id = f.id
             WHERE cdf.caso_id = ?
             ORDER BY f.orden`,
            [casoId]
        );

        return datos;
    }

    // Guardar datos de formatos personalizados
    static async guardarDatosFormatos(casoId, datosFormatos) {
        if (!datosFormatos || datosFormatos.length === 0) {
            return true;
        }

        const valores = datosFormatos.map(dato => [casoId, dato.formato_id, dato.valor]);

        await pool.query(
            `INSERT INTO casos_datos_formatos (caso_id, formato_id, valor) VALUES ?`,
            [valores]
        );

        return true;
    }

    // Obtener estadísticas de casos
    static async obtenerEstadisticas(filtros = {}) {
        let condicionWhere = 'WHERE 1=1';
        const parametros = [];

        if (filtros.area_id) {
            condicionWhere += ' AND area_id = ?';
            parametros.push(filtros.area_id);
        }

        if (filtros.fecha_inicio && filtros.fecha_fin) {
            condicionWhere += ' AND fecha_creacion BETWEEN ? AND ?';
            parametros.push(filtros.fecha_inicio, filtros.fecha_fin);
        }

        const [estadisticas] = await pool.execute(
            `SELECT
                COUNT(*) as total,
                SUM(CASE WHEN estado = 'nuevo' THEN 1 ELSE 0 END) as nuevos,
                SUM(CASE WHEN estado = 'en_curso' THEN 1 ELSE 0 END) as en_curso,
                SUM(CASE WHEN estado = 'en_seguimiento' THEN 1 ELSE 0 END) as en_seguimiento,
                SUM(CASE WHEN estado = 'cerrado' THEN 1 ELSE 0 END) as cerrados,
                SUM(CASE WHEN tipo = 'requerimiento' THEN 1 ELSE 0 END) as requerimientos,
                SUM(CASE WHEN tipo = 'incidencia' THEN 1 ELSE 0 END) as incidencias
             FROM casos ${condicionWhere}`,
            parametros
        );

        return estadisticas[0];
    }
}

module.exports = Caso;
