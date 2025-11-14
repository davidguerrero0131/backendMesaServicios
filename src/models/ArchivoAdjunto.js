// Modelo para gestión de archivos adjuntos
const { pool } = require('../config/database');
const fs = require('fs').promises;
const path = require('path');

class ArchivoAdjunto {
    // Guardar información del archivo en la base de datos
    static async crear(datos) {
        const {
            nombre_original,
            nombre_archivo,
            ruta_archivo,
            tipo_mime,
            tamano_bytes,
            referencia_tipo,
            referencia_id,
            usuario_id
        } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO archivos_adjuntos (nombre_original, nombre_archivo, ruta_archivo, tipo_mime, tamano_bytes, referencia_tipo, referencia_id, usuario_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [nombre_original, nombre_archivo, ruta_archivo, tipo_mime, tamano_bytes, referencia_tipo, referencia_id, usuario_id]
        );

        return resultado.insertId;
    }

    // Obtener archivos adjuntos
    static async obtener(referenciaId, referenciaTipo) {
        const [archivos] = await pool.execute(
            `SELECT a.*, u.nombre_completo as usuario_nombre
             FROM archivos_adjuntos a
             LEFT JOIN usuarios u ON a.usuario_id = u.id
             WHERE a.referencia_id = ? AND a.referencia_tipo = ?
             ORDER BY a.fecha_subida ASC`,
            [referenciaId, referenciaTipo]
        );

        return archivos;
    }

    // Buscar archivo por ID
    static async buscarPorId(id) {
        const [archivos] = await pool.execute(
            `SELECT * FROM archivos_adjuntos WHERE id = ?`,
            [id]
        );

        return archivos[0] || null;
    }

    // Eliminar archivo
    static async eliminar(id) {
        const archivo = await this.buscarPorId(id);

        if (!archivo) {
            return false;
        }

        // Eliminar archivo físico
        try {
            await fs.unlink(archivo.ruta_archivo);
        } catch (error) {
            console.error('Error al eliminar archivo físico:', error.message);
        }

        // Eliminar registro de la base de datos
        const [resultado] = await pool.execute(
            'DELETE FROM archivos_adjuntos WHERE id = ?',
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Obtener archivos de un caso (incluyendo seguimientos)
    static async obtenerPorCaso(casoId) {
        const [archivos] = await pool.execute(
            `SELECT a.*, u.nombre_completo as usuario_nombre,
                    CASE
                        WHEN a.referencia_tipo = 'caso' THEN 'Caso'
                        WHEN a.referencia_tipo = 'seguimiento' THEN 'Seguimiento'
                    END as tipo_referencia_texto
             FROM archivos_adjuntos a
             LEFT JOIN usuarios u ON a.usuario_id = u.id
             WHERE (a.referencia_tipo = 'caso' AND a.referencia_id = ?)
                OR (a.referencia_tipo = 'seguimiento' AND a.referencia_id IN (
                    SELECT id FROM seguimientos WHERE caso_id = ?
                ))
             ORDER BY a.fecha_subida DESC`,
            [casoId, casoId]
        );

        return archivos;
    }
}

module.exports = ArchivoAdjunto;
