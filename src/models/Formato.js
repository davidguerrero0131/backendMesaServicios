// Modelo para gestión de formatos (campos personalizados)
const { pool } = require('../config/database');

class Formato {
    // Crear un campo personalizado
    static async crear(datos) {
        const {
            categoria_id,
            nombre_campo,
            tipo_campo,
            opciones_lista,
            obligatorio,
            orden,
            solo_requerimiento
        } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO formatos (categoria_id, nombre_campo, tipo_campo, opciones_lista, obligatorio, orden, solo_requerimiento)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                categoria_id,
                nombre_campo,
                tipo_campo,
                opciones_lista ? JSON.stringify(opciones_lista) : null,
                obligatorio || false,
                orden || 0,
                solo_requerimiento !== undefined ? solo_requerimiento : true
            ]
        );

        return resultado.insertId;
    }

    // Buscar formato por ID
    static async buscarPorId(id) {
        const [formatos] = await pool.execute(
            `SELECT f.*, c.nombre as categoria_nombre, c.area_id
             FROM formatos f
             LEFT JOIN categorias c ON f.categoria_id = c.id
             WHERE f.id = ?`,
            [id]
        );

        if (formatos[0] && formatos[0].opciones_lista) {
            formatos[0].opciones_lista = JSON.parse(formatos[0].opciones_lista);
        }

        return formatos[0] || null;
    }

    // Listar formatos por categoría
    static async listarPorCategoria(categoriaId) {
        const [formatos] = await pool.execute(
            `SELECT * FROM formatos
             WHERE categoria_id = ? AND activo = true
             ORDER BY orden, id`,
            [categoriaId]
        );

        return formatos.map(formato => ({
            ...formato,
            opciones_lista: formato.opciones_lista ? JSON.parse(formato.opciones_lista) : null
        }));
    }

    // Actualizar formato
    static async actualizar(id, datos) {
        const camposPermitidos = ['nombre_campo', 'tipo_campo', 'opciones_lista', 'obligatorio', 'orden', 'solo_requerimiento', 'activo'];
        const campos = [];
        const valores = [];

        for (const campo of camposPermitidos) {
            if (datos[campo] !== undefined) {
                if (campo === 'opciones_lista' && datos[campo]) {
                    campos.push(`${campo} = ?`);
                    valores.push(JSON.stringify(datos[campo]));
                } else {
                    campos.push(`${campo} = ?`);
                    valores.push(datos[campo]);
                }
            }
        }

        if (campos.length === 0) {
            throw new Error('No hay campos para actualizar');
        }

        valores.push(id);

        const [resultado] = await pool.execute(
            `UPDATE formatos SET ${campos.join(', ')} WHERE id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }

    // Eliminar formato (soft delete)
    static async eliminar(id) {
        const [resultado] = await pool.execute(
            'UPDATE formatos SET activo = false WHERE id = ?',
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Crear múltiples formatos
    static async crearMultiples(categoriaId, formatos) {
        if (!formatos || formatos.length === 0) {
            return [];
        }

        const ids = [];

        for (const formato of formatos) {
            const id = await this.crear({
                categoria_id: categoriaId,
                ...formato
            });
            ids.push(id);
        }

        return ids;
    }
}

module.exports = Formato;
