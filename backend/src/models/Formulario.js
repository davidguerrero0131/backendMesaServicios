// Modelo para gestión de formularios
const { pool } = require('../config/database');

class Formulario {
    // Crear configuración de formulario
    static async crear(datos) {
        const { area_id, tipo_solicitud, incluir_promesa_valor, campo_ubicacion_especifica_obligatorio } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO formularios (area_id, tipo_solicitud, incluir_promesa_valor, campo_ubicacion_especifica_obligatorio)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                tipo_solicitud = VALUES(tipo_solicitud),
                incluir_promesa_valor = VALUES(incluir_promesa_valor),
                campo_ubicacion_especifica_obligatorio = VALUES(campo_ubicacion_especifica_obligatorio)`,
            [
                area_id,
                tipo_solicitud || 'ambos',
                incluir_promesa_valor || false,
                campo_ubicacion_especifica_obligatorio || false
            ]
        );

        return resultado.insertId;
    }

    // Buscar formulario por área
    static async buscarPorArea(areaId) {
        const [formularios] = await pool.execute(
            `SELECT f.*, a.nombre as area_nombre
             FROM formularios f
             LEFT JOIN areas a ON f.area_id = a.id
             WHERE f.area_id = ? AND f.activo = true`,
            [areaId]
        );

        return formularios[0] || null;
    }

    // Listar todos los formularios
    static async listar() {
        const [formularios] = await pool.execute(
            `SELECT f.*, a.nombre as area_nombre
             FROM formularios f
             LEFT JOIN areas a ON f.area_id = a.id
             WHERE f.activo = true
             ORDER BY a.nombre`
        );

        return formularios;
    }

    // Actualizar formulario
    static async actualizar(areaId, datos) {
        const camposPermitidos = ['tipo_solicitud', 'incluir_promesa_valor', 'campo_ubicacion_especifica_obligatorio', 'activo'];
        const campos = [];
        const valores = [];

        for (const campo of camposPermitidos) {
            if (datos[campo] !== undefined) {
                campos.push(`${campo} = ?`);
                valores.push(datos[campo]);
            }
        }

        if (campos.length === 0) {
            throw new Error('No hay campos para actualizar');
        }

        valores.push(areaId);

        const [resultado] = await pool.execute(
            `UPDATE formularios SET ${campos.join(', ')} WHERE area_id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }
}

module.exports = Formulario;
