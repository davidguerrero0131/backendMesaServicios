// Modelo para logs de auditoría
const { pool } = require('../config/database');

class LogAuditoria {
    // Registrar una acción en el log
    static async registrar(datos) {
        const {
            usuario_id,
            accion,
            tabla_afectada,
            registro_id,
            datos_anteriores,
            datos_nuevos,
            ip_address,
            user_agent
        } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO logs_auditoria (usuario_id, accion, tabla_afectada, registro_id, datos_anteriores, datos_nuevos, ip_address, user_agent)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                usuario_id || null,
                accion,
                tabla_afectada || null,
                registro_id || null,
                datos_anteriores ? JSON.stringify(datos_anteriores) : null,
                datos_nuevos ? JSON.stringify(datos_nuevos) : null,
                ip_address || null,
                user_agent || null
            ]
        );

        return resultado.insertId;
    }

    // Obtener logs con filtros
    static async obtener(filtros = {}) {
        let query = `SELECT l.*, u.nombre_completo, u.codigo as usuario_codigo
                     FROM logs_auditoria l
                     LEFT JOIN usuarios u ON l.usuario_id = u.id
                     WHERE 1=1`;

        const parametros = [];

        if (filtros.usuario_id) {
            query += ' AND l.usuario_id = ?';
            parametros.push(filtros.usuario_id);
        }

        if (filtros.tabla_afectada) {
            query += ' AND l.tabla_afectada = ?';
            parametros.push(filtros.tabla_afectada);
        }

        if (filtros.registro_id) {
            query += ' AND l.registro_id = ?';
            parametros.push(filtros.registro_id);
        }

        if (filtros.accion) {
            query += ' AND l.accion LIKE ?';
            parametros.push(`%${filtros.accion}%`);
        }

        if (filtros.fecha_inicio && filtros.fecha_fin) {
            query += ' AND l.fecha_creacion BETWEEN ? AND ?';
            parametros.push(filtros.fecha_inicio, filtros.fecha_fin);
        }

        query += ' ORDER BY l.fecha_creacion DESC';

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

        const [logs] = await pool.execute(query, parametros);

        return logs.map(log => ({
            ...log,
            datos_anteriores: log.datos_anteriores ? JSON.parse(log.datos_anteriores) : null,
            datos_nuevos: log.datos_nuevos ? JSON.parse(log.datos_nuevos) : null
        }));
    }

    // Obtener logs de un caso específico
    static async obtenerPorCaso(casoId) {
        const [logs] = await pool.execute(
            `SELECT l.*, u.nombre_completo, u.codigo as usuario_codigo
             FROM logs_auditoria l
             LEFT JOIN usuarios u ON l.usuario_id = u.id
             WHERE (l.tabla_afectada = 'casos' AND l.registro_id = ?)
                OR (l.tabla_afectada = 'asignaciones_casos' AND l.datos_nuevos LIKE ?)
                OR (l.tabla_afectada = 'seguimientos' AND l.datos_nuevos LIKE ?)
             ORDER BY l.fecha_creacion DESC`,
            [casoId, `%"caso_id":${casoId}%`, `%"caso_id":${casoId}%`]
        );

        return logs.map(log => ({
            ...log,
            datos_anteriores: log.datos_anteriores ? JSON.parse(log.datos_anteriores) : null,
            datos_nuevos: log.datos_nuevos ? JSON.parse(log.datos_nuevos) : null
        }));
    }

    // Limpiar logs antiguos (más de 1 año)
    static async limpiarAntiguos() {
        const [resultado] = await pool.execute(
            `DELETE FROM logs_auditoria WHERE fecha_creacion < DATE_SUB(NOW(), INTERVAL 1 YEAR)`
        );

        return resultado.affectedRows;
    }

    // Métodos helper para registrar acciones comunes
    static async registrarCreacion(usuarioId, tabla, registroId, datos, req = null) {
        return await this.registrar({
            usuario_id: usuarioId,
            accion: `Crear ${tabla}`,
            tabla_afectada: tabla,
            registro_id: registroId,
            datos_nuevos: datos,
            ip_address: req?.ip || null,
            user_agent: req?.headers['user-agent'] || null
        });
    }

    static async registrarActualizacion(usuarioId, tabla, registroId, datosAnteriores, datosNuevos, req = null) {
        return await this.registrar({
            usuario_id: usuarioId,
            accion: `Actualizar ${tabla}`,
            tabla_afectada: tabla,
            registro_id: registroId,
            datos_anteriores: datosAnteriores,
            datos_nuevos: datosNuevos,
            ip_address: req?.ip || null,
            user_agent: req?.headers['user-agent'] || null
        });
    }

    static async registrarEliminacion(usuarioId, tabla, registroId, datos, req = null) {
        return await this.registrar({
            usuario_id: usuarioId,
            accion: `Eliminar ${tabla}`,
            tabla_afectada: tabla,
            registro_id: registroId,
            datos_anteriores: datos,
            ip_address: req?.ip || null,
            user_agent: req?.headers['user-agent'] || null
        });
    }

    static async registrarLogin(usuarioId, exitoso = true, req = null) {
        return await this.registrar({
            usuario_id: usuarioId,
            accion: exitoso ? 'Login exitoso' : 'Intento de login fallido',
            ip_address: req?.ip || null,
            user_agent: req?.headers['user-agent'] || null
        });
    }

    static async registrarLogout(usuarioId, req = null) {
        return await this.registrar({
            usuario_id: usuarioId,
            accion: 'Logout',
            ip_address: req?.ip || null,
            user_agent: req?.headers['user-agent'] || null
        });
    }
}

module.exports = LogAuditoria;
