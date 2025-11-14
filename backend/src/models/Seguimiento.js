// Modelo para gestión de seguimientos de casos
const { pool } = require('../config/database');

class Seguimiento {
    // Crear un nuevo seguimiento
    static async crear(datos) {
        const {
            caso_id,
            usuario_id,
            comentario,
            es_solucion,
            tipo
        } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO seguimientos (caso_id, usuario_id, comentario, es_solucion, tipo)
             VALUES (?, ?, ?, ?, ?)`,
            [
                caso_id,
                usuario_id,
                comentario,
                es_solucion || false,
                tipo || 'seguimiento'
            ]
        );

        return {
            id: resultado.insertId
        };
    }

    // Buscar seguimiento por ID
    static async buscarPorId(id) {
        const [seguimientos] = await pool.execute(
            `SELECT s.*,
                    u.nombre_completo as usuario_nombre,
                    u.codigo as usuario_codigo,
                    u.correo as usuario_correo
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             WHERE s.id = ?`,
            [id]
        );

        return seguimientos[0] || null;
    }

    // Listar seguimientos por caso
    static async listarPorCaso(casoId) {
        const [seguimientos] = await pool.execute(
            `SELECT s.*,
                    u.nombre_completo as usuario_nombre,
                    u.codigo as usuario_codigo,
                    u.correo as usuario_correo
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             WHERE s.caso_id = ?
             ORDER BY s.fecha_creacion ASC`,
            [casoId]
        );

        return seguimientos;
    }

    // Obtener el último seguimiento de un caso
    static async obtenerUltimo(casoId) {
        const [seguimientos] = await pool.execute(
            `SELECT s.*,
                    u.nombre_completo as usuario_nombre,
                    u.codigo as usuario_codigo
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             WHERE s.caso_id = ?
             ORDER BY s.fecha_creacion DESC
             LIMIT 1`,
            [casoId]
        );

        return seguimientos[0] || null;
    }

    // Obtener la solución de un caso
    static async obtenerSolucion(casoId) {
        const [seguimientos] = await pool.execute(
            `SELECT s.*,
                    u.nombre_completo as usuario_nombre,
                    u.codigo as usuario_codigo
             FROM seguimientos s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             WHERE s.caso_id = ? AND s.es_solucion = true
             ORDER BY s.fecha_creacion DESC
             LIMIT 1`,
            [casoId]
        );

        return seguimientos[0] || null;
    }

    // Contar seguimientos de un caso
    static async contar(casoId) {
        const [resultado] = await pool.execute(
            `SELECT COUNT(*) as total FROM seguimientos WHERE caso_id = ?`,
            [casoId]
        );

        return resultado[0].total;
    }

    // Verificar si un caso tiene solución
    static async tieneSolucion(casoId) {
        const [resultado] = await pool.execute(
            `SELECT COUNT(*) as total FROM seguimientos WHERE caso_id = ? AND es_solucion = true`,
            [casoId]
        );

        return resultado[0].total > 0;
    }

    // Actualizar un seguimiento
    static async actualizar(id, datos) {
        const { comentario } = datos;

        const [resultado] = await pool.execute(
            `UPDATE seguimientos SET comentario = ? WHERE id = ?`,
            [comentario, id]
        );

        return resultado.affectedRows > 0;
    }

    // Eliminar un seguimiento
    static async eliminar(id) {
        const [resultado] = await pool.execute(
            `DELETE FROM seguimientos WHERE id = ?`,
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Obtener archivos adjuntos de un seguimiento
    static async obtenerArchivos(seguimientoId) {
        const [archivos] = await pool.execute(
            `SELECT * FROM archivos_adjuntos
             WHERE referencia_tipo = 'seguimiento' AND referencia_id = ?
             ORDER BY fecha_subida DESC`,
            [seguimientoId]
        );

        return archivos;
    }

    // Obtener seguimientos con archivos adjuntos
    static async listarPorCasoConArchivos(casoId) {
        const seguimientos = await this.listarPorCaso(casoId);

        for (let seguimiento of seguimientos) {
            seguimiento.archivos = await this.obtenerArchivos(seguimiento.id);
        }

        return seguimientos;
    }
}

module.exports = Seguimiento;
