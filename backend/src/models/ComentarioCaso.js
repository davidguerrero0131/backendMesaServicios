// Modelo para gestión de comentarios de casos (tipo chat)
const { pool } = require('../config/database');

class ComentarioCaso {
    // Crear un comentario en un caso
    static async crear(datos) {
        const { caso_id, usuario_id, comentario } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO seguimientos (caso_id, usuario_id, comentario, tipo)
             VALUES (?, ?, ?, 'seguimiento')`,
            [caso_id, usuario_id, comentario]
        );

        return resultado.insertId;
    }

    // Listar comentarios de un caso (tipo chat)
    static async listarPorCaso(casoId) {
        const [comentarios] = await pool.execute(
            `SELECT s.id, s.caso_id, s.usuario_id, s.comentario, s.fecha_creacion,
                    u.nombre_completo as usuario_nombre, u.codigo as usuario_codigo,
                    p.nombre as perfil_nombre
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             LEFT JOIN perfiles p ON u.perfil_id = p.id
             WHERE s.caso_id = ?
             ORDER BY s.fecha_creacion ASC`,
            [casoId]
        );

        // Obtener archivos adjuntos para cada comentario
        for (let comentario of comentarios) {
            const [archivos] = await pool.execute(
                `SELECT id, nombre_original, nombre_archivo, ruta_archivo, tipo_mime, tamano_bytes, fecha_subida
                 FROM archivos_adjuntos
                 WHERE referencia_tipo = 'comentario' AND referencia_id = ?
                 ORDER BY fecha_subida ASC`,
                [comentario.id]
            );
            comentario.archivos = archivos;
        }

        return comentarios;
    }

    // Buscar comentario por ID
    static async buscarPorId(id) {
        const [comentarios] = await pool.execute(
            `SELECT s.id, s.caso_id, s.usuario_id, s.comentario, s.fecha_creacion,
                    u.nombre_completo as usuario_nombre, u.codigo as usuario_codigo,
                    p.nombre as perfil_nombre
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             LEFT JOIN perfiles p ON u.perfil_id = p.id
             WHERE s.id = ?`,
            [id]
        );

        if (comentarios.length === 0) {
            return null;
        }

        const comentario = comentarios[0];

        // Obtener archivos adjuntos
        const [archivos] = await pool.execute(
            `SELECT id, nombre_original, nombre_archivo, ruta_archivo, tipo_mime, tamano_bytes, fecha_subida
             FROM archivos_adjuntos
             WHERE referencia_tipo = 'comentario' AND referencia_id = ?
             ORDER BY fecha_subida ASC`,
            [comentario.id]
        );
        comentario.archivos = archivos;

        return comentario;
    }

    // Verificar si un usuario tiene acceso a comentar en un caso
    static async verificarAcceso(casoId, usuarioId) {
        // Obtener información del caso
        const [casos] = await pool.execute(
            `SELECT usuario_solicitante_id FROM casos WHERE id = ?`,
            [casoId]
        );

        if (casos.length === 0) {
            return false;
        }

        const caso = casos[0];

        // Si es el solicitante creador del caso, tiene acceso
        if (caso.usuario_solicitante_id === usuarioId) {
            return true;
        }

        // Verificar si es un usuario asignado al caso
        const [asignaciones] = await pool.execute(
            `SELECT COUNT(*) as count
             FROM asignaciones_casos
             WHERE caso_id = ? AND usuario_soporte_id = ?`,
            [casoId, usuarioId]
        );

        return asignaciones[0].count > 0;
    }

    // Eliminar comentario (soft delete o hard delete según necesidad)
    static async eliminar(id) {
        const [resultado] = await pool.execute(
            'DELETE FROM seguimientos WHERE id = ?',
            [id]
        );

        return resultado.affectedRows > 0;
    }
}

module.exports = ComentarioCaso;
