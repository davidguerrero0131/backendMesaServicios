// Modelo para gestión de perfiles
const { pool } = require('../config/database');

class Perfil {
    // Obtener todos los perfiles
    static async listar() {
        const [perfiles] = await pool.execute(
            `SELECT id, nombre, descripcion, permisos, fecha_creacion
             FROM perfiles
             ORDER BY id`
        );

        return perfiles.map(perfil => ({
            ...perfil,
            // MySQL devuelve JSON como objeto, no como string
            permisos: typeof perfil.permisos === 'string' ? JSON.parse(perfil.permisos) : perfil.permisos
        }));
    }

    // Buscar perfil por ID
    static async buscarPorId(id) {
        const [perfiles] = await pool.execute(
            `SELECT id, nombre, descripcion, permisos, fecha_creacion
             FROM perfiles
             WHERE id = ?`,
            [id]
        );

        if (perfiles[0]) {
            // MySQL devuelve JSON como objeto, no como string
            perfiles[0].permisos = typeof perfiles[0].permisos === 'string'
                ? JSON.parse(perfiles[0].permisos)
                : perfiles[0].permisos;
        }

        return perfiles[0] || null;
    }

    // Buscar perfil por nombre
    static async buscarPorNombre(nombre) {
        const [perfiles] = await pool.execute(
            `SELECT id, nombre, descripcion, permisos, fecha_creacion
             FROM perfiles
             WHERE nombre = ?`,
            [nombre]
        );

        if (perfiles[0]) {
            // MySQL devuelve JSON como objeto, no como string
            perfiles[0].permisos = typeof perfiles[0].permisos === 'string'
                ? JSON.parse(perfiles[0].permisos)
                : perfiles[0].permisos;
        }

        return perfiles[0] || null;
    }

    // Verificar si un usuario tiene un permiso específico
    static async tienePermiso(perfilId, permiso) {
        const perfil = await this.buscarPorId(perfilId);

        if (!perfil) {
            return false;
        }

        return perfil.permisos[permiso] === true;
    }
}

module.exports = Perfil;
