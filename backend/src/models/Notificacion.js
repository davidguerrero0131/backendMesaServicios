// Modelo para gestión de notificaciones
const { pool } = require('../config/database');

class Notificacion {
    // Crear una notificación
    static async crear(datos) {
        const { usuario_id, caso_id, tipo, mensaje } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO notificaciones (usuario_id, caso_id, tipo, mensaje)
             VALUES (?, ?, ?, ?)`,
            [usuario_id, caso_id, tipo, mensaje]
        );

        return resultado.insertId;
    }

    // Obtener notificaciones de un usuario
    static async obtenerPorUsuario(usuarioId, soloNoLeidas = false) {
        let query = `SELECT n.*, c.numero_caso, c.tipo as caso_tipo, c.descripcion as caso_descripcion
                     FROM notificaciones n
                     LEFT JOIN casos c ON n.caso_id = c.id
                     WHERE n.usuario_id = ?`;

        if (soloNoLeidas) {
            query += ' AND n.leida = false';
        }

        query += ' ORDER BY n.fecha_creacion DESC LIMIT 50';

        const [notificaciones] = await pool.execute(query, [usuarioId]);
        return notificaciones;
    }

    // Marcar notificación como leída
    static async marcarComoLeida(id) {
        const [resultado] = await pool.execute(
            `UPDATE notificaciones SET leida = true, fecha_lectura = CURRENT_TIMESTAMP WHERE id = ?`,
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Marcar todas las notificaciones de un usuario como leídas
    static async marcarTodasComoLeidas(usuarioId) {
        const [resultado] = await pool.execute(
            `UPDATE notificaciones SET leida = true, fecha_lectura = CURRENT_TIMESTAMP
             WHERE usuario_id = ? AND leida = false`,
            [usuarioId]
        );

        return resultado.affectedRows;
    }

    // Contar notificaciones no leídas
    static async contarNoLeidas(usuarioId) {
        const [resultado] = await pool.execute(
            `SELECT COUNT(*) as total FROM notificaciones WHERE usuario_id = ? AND leida = false`,
            [usuarioId]
        );

        return resultado[0].total;
    }

    // Crear notificaciones para asignación de caso
    static async notificarAsignacion(casoId, usuarioSoporteId, usuarioAsignoId) {
        const mensaje = `Has sido asignado a un nuevo caso`;
        return await this.crear({
            usuario_id: usuarioSoporteId,
            caso_id: casoId,
            tipo: 'asignacion',
            mensaje
        });
    }

    // Crear notificaciones para seguimiento
    static async notificarSeguimiento(casoId, usuarioSolicitanteId, usuariosAsignados) {
        const notificaciones = [];

        // Notificar al solicitante
        const mensajeSolicitante = `Se ha agregado un seguimiento a tu caso`;
        notificaciones.push(await this.crear({
            usuario_id: usuarioSolicitanteId,
            caso_id: casoId,
            tipo: 'seguimiento',
            mensaje: mensajeSolicitante
        }));

        // Notificar a los usuarios asignados (excepto quien hizo el seguimiento)
        for (const usuarioAsignado of usuariosAsignados) {
            const mensajeAsignado = `Se ha agregado un seguimiento a un caso asignado`;
            notificaciones.push(await this.crear({
                usuario_id: usuarioAsignado.usuario_soporte_id,
                caso_id: casoId,
                tipo: 'seguimiento',
                mensaje: mensajeAsignado
            }));
        }

        return notificaciones;
    }

    // Crear notificaciones para cierre de caso
    static async notificarCierre(casoId, usuarioSolicitanteId) {
        const mensaje = `Tu caso ha sido cerrado con una solución`;
        return await this.crear({
            usuario_id: usuarioSolicitanteId,
            caso_id: casoId,
            tipo: 'cierre',
            mensaje
        });
    }

    // Eliminar notificaciones antiguas (más de 30 días)
    static async limpiarAntiguas() {
        const [resultado] = await pool.execute(
            `DELETE FROM notificaciones WHERE fecha_creacion < DATE_SUB(NOW(), INTERVAL 30 DAY)`
        );

        return resultado.affectedRows;
    }
}

module.exports = Notificacion;
