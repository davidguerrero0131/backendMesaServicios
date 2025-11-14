// Modelo para gestión de categorías
const { pool } = require('../config/database');

class Categoria {
    // Crear una nueva categoría
    static async crear(datos) {
        const { nombre, descripcion, area_id } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO categorias (nombre, descripcion, area_id)
             VALUES (?, ?, ?)`,
            [nombre, descripcion || null, area_id]
        );

        return resultado.insertId;
    }

    // Buscar categoría por ID
    static async buscarPorId(id) {
        const [categorias] = await pool.execute(
            `SELECT c.*, a.nombre as area_nombre
             FROM categorias c
             LEFT JOIN areas a ON c.area_id = a.id
             WHERE c.id = ?`,
            [id]
        );

        return categorias[0] || null;
    }

    // Listar categorías
    static async listar(filtros = {}) {
        let query = `SELECT c.*, a.nombre as area_nombre,
                            (SELECT COUNT(*) FROM formatos f WHERE f.categoria_id = c.id AND f.activo = true) as total_formatos
                     FROM categorias c
                     LEFT JOIN areas a ON c.area_id = a.id
                     WHERE c.activo = true`;

        const parametros = [];

        if (filtros.area_id) {
            query += ' AND c.area_id = ?';
            parametros.push(filtros.area_id);
        }

        query += ' ORDER BY a.nombre, c.nombre';

        const [categorias] = await pool.execute(query, parametros);
        return categorias;
    }

    // Actualizar categoría
    static async actualizar(id, datos) {
        const camposPermitidos = ['nombre', 'descripcion', 'activo'];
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

        valores.push(id);

        const [resultado] = await pool.execute(
            `UPDATE categorias SET ${campos.join(', ')} WHERE id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }

    // Eliminar categoría (soft delete)
    static async eliminar(id) {
        const [resultado] = await pool.execute(
            'UPDATE categorias SET activo = false WHERE id = ?',
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Obtener categorías por área
    static async obtenerPorArea(areaId) {
        const [categorias] = await pool.execute(
            `SELECT id, nombre, descripcion
             FROM categorias
             WHERE area_id = ? AND activo = true
             ORDER BY nombre`,
            [areaId]
        );

        return categorias;
    }
}

module.exports = Categoria;
