// Modelo para gestión de servicios/localizaciones institucionales
const { pool } = require('../config/database');

class Servicio {
    // Crear un nuevo servicio
    static async crear(datos) {
        const { nombre, descripcion, orden } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO servicios (nombre, descripcion, orden)
             VALUES (?, ?, ?)`,
            [nombre, descripcion || null, orden || 0]
        );

        return {
            id: resultado.insertId,
            nombre
        };
    }

    // Buscar servicio por ID
    static async buscarPorId(id) {
        const [servicios] = await pool.execute(
            `SELECT * FROM servicios WHERE id = ? AND activo = true`,
            [id]
        );

        return servicios[0] || null;
    }

    // Buscar servicio por nombre
    static async buscarPorNombre(nombre) {
        const [servicios] = await pool.execute(
            `SELECT * FROM servicios WHERE nombre = ? AND activo = true`,
            [nombre]
        );

        return servicios[0] || null;
    }

    // Listar todos los servicios (activos o todos según filtro)
    static async listar(filtros = {}) {
        let query = `SELECT * FROM servicios`;
        const parametros = [];
        const condiciones = [];

        // Solo filtrar por activos si explícitamente se indica
        // Por defecto retorna todos para permitir filtrado en frontend
        if (filtros.activo !== undefined) {
            condiciones.push('activo = ?');
            parametros.push(filtros.activo);
        }

        if (filtros.busqueda) {
            condiciones.push('(nombre LIKE ? OR descripcion LIKE ?)');
            const terminoBusqueda = `%${filtros.busqueda}%`;
            parametros.push(terminoBusqueda, terminoBusqueda);
        }

        if (condiciones.length > 0) {
            query += ' WHERE ' + condiciones.join(' AND ');
        }

        query += ' ORDER BY orden ASC, nombre ASC';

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

        const [servicios] = await pool.execute(query, parametros);
        return servicios;
    }

    // Actualizar un servicio
    static async actualizar(id, datos) {
        const { nombre, descripcion, orden, activo } = datos;
        const campos = [];
        const valores = [];

        if (nombre !== undefined) {
            campos.push('nombre = ?');
            valores.push(nombre);
        }

        if (descripcion !== undefined) {
            campos.push('descripcion = ?');
            valores.push(descripcion);
        }

        if (orden !== undefined) {
            campos.push('orden = ?');
            valores.push(orden);
        }

        if (activo !== undefined) {
            campos.push('activo = ?');
            valores.push(activo);
        }

        if (campos.length === 0) {
            return false;
        }

        valores.push(id);

        const [resultado] = await pool.execute(
            `UPDATE servicios SET ${campos.join(', ')} WHERE id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }

    // Desactivar un servicio (borrado lógico)
    static async desactivar(id) {
        const [resultado] = await pool.execute(
            `UPDATE servicios SET activo = false WHERE id = ?`,
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Activar un servicio
    static async activar(id) {
        const [resultado] = await pool.execute(
            `UPDATE servicios SET activo = true WHERE id = ?`,
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Obtener total de servicios (activos o todos según filtro)
    static async contarTotal(filtros = {}) {
        let query = `SELECT COUNT(*) as total FROM servicios`;
        const parametros = [];

        // Solo filtrar por activos si explícitamente se indica
        if (filtros.activo !== undefined) {
            query += ' WHERE activo = ?';
            parametros.push(filtros.activo);
        }

        const [resultado] = await pool.execute(query, parametros);

        return resultado[0].total;
    }

    // Verificar si un servicio está en uso
    static async estaEnUso(id) {
        const [resultado] = await pool.execute(
            `SELECT COUNT(*) as total FROM casos WHERE servicio_id = ?`,
            [id]
        );

        return resultado[0].total > 0;
    }

    // Reordenar servicios
    static async reordenar(serviciosOrdenados) {
        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            for (let i = 0; i < serviciosOrdenados.length; i++) {
                await connection.execute(
                    `UPDATE servicios SET orden = ? WHERE id = ?`,
                    [i + 1, serviciosOrdenados[i].id]
                );
            }

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = Servicio;
