// Modelo para gestión de usuarios
const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class Usuario {
    // Crear un nuevo usuario
    static async crear(datos) {
        const { codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id } = datos;

        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const contrasenaHash = await bcrypt.hash(contrasena, salt);

        const [resultado] = await pool.execute(
            `INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [codigo, contrasenaHash, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id]
        );

        return resultado.insertId;
    }

    // Buscar usuario por código (para login)
    static async buscarPorCodigo(codigo) {
        const [usuarios] = await pool.execute(
            `SELECT u.*, p.nombre as perfil_nombre, p.permisos, a.nombre as area_nombre
             FROM usuarios u
             LEFT JOIN perfiles p ON u.perfil_id = p.id
             LEFT JOIN areas a ON u.area_id = a.id
             WHERE u.codigo = ? AND u.activo = true`,
            [codigo]
        );

        return usuarios[0] || null;
    }

    // Buscar usuario por ID
    static async buscarPorId(id) {
        const [usuarios] = await pool.execute(
            `SELECT u.*, p.nombre as perfil_nombre, p.permisos, a.nombre as area_nombre
             FROM usuarios u
             LEFT JOIN perfiles p ON u.perfil_id = p.id
             LEFT JOIN areas a ON u.area_id = a.id
             WHERE u.id = ?`,
            [id]
        );

        return usuarios[0] || null;
    }

    // Listar todos los usuarios
    static async listar(filtros = {}) {
        let query = `SELECT u.id, u.codigo, u.correo, u.cedula, u.nombre_completo,
                            u.perfil_id, p.nombre as perfil_nombre,
                            u.area_id, a.nombre as area_nombre,
                            u.servicio_id, s.nombre as servicio_nombre,
                            u.activo, u.fecha_creacion, u.ultimo_acceso
                     FROM usuarios u
                     LEFT JOIN perfiles p ON u.perfil_id = p.id
                     LEFT JOIN areas a ON u.area_id = a.id
                     LEFT JOIN servicios s ON u.servicio_id = s.id
                     WHERE 1=1`;

        const parametros = [];

        if (filtros.perfil_id) {
            query += ' AND u.perfil_id = ?';
            parametros.push(filtros.perfil_id);
        }

        if (filtros.area_id) {
            query += ' AND u.area_id = ?';
            parametros.push(filtros.area_id);
        }

        if (filtros.activo !== undefined) {
            query += ' AND u.activo = ?';
            parametros.push(filtros.activo);
        }

        query += ' ORDER BY u.fecha_creacion DESC';

        const [usuarios] = await pool.execute(query, parametros);
        return usuarios;
    }

    // Actualizar usuario
    static async actualizar(id, datos) {
        const camposPermitidos = ['correo', 'cedula', 'nombre_completo', 'perfil_id', 'area_id', 'servicio_id', 'activo'];
        const campos = [];
        const valores = [];

        for (const campo of camposPermitidos) {
            if (datos[campo] !== undefined) {
                campos.push(`${campo} = ?`);
                valores.push(datos[campo]);
            }
        }

        if (datos.contrasena) {
            const salt = await bcrypt.genSalt(10);
            const contrasenaHash = await bcrypt.hash(datos.contrasena, salt);
            campos.push('contrasena = ?');
            valores.push(contrasenaHash);
        }

        if (campos.length === 0) {
            throw new Error('No hay campos para actualizar');
        }

        valores.push(id);

        const [resultado] = await pool.execute(
            `UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }

    // Actualizar último acceso
    static async actualizarUltimoAcceso(id) {
        await pool.execute(
            'UPDATE usuarios SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = ?',
            [id]
        );
    }

    // Verificar contraseña
    static async verificarContrasena(contrasenaPlana, contrasenaHash) {
        return await bcrypt.compare(contrasenaPlana, contrasenaHash);
    }

    // Eliminar usuario (soft delete)
    static async eliminar(id) {
        const [resultado] = await pool.execute(
            'UPDATE usuarios SET activo = false WHERE id = ?',
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Verificar si existe un código de usuario
    static async existeCodigo(codigo, excluyendoId = null) {
        let query = 'SELECT COUNT(*) as total FROM usuarios WHERE codigo = ?';
        const parametros = [codigo];

        if (excluyendoId) {
            query += ' AND id != ?';
            parametros.push(excluyendoId);
        }

        const [resultado] = await pool.execute(query, parametros);
        return resultado[0].total > 0;
    }

    // Verificar si existe un correo
    static async existeCorreo(correo, excluyendoId = null) {
        let query = 'SELECT COUNT(*) as total FROM usuarios WHERE correo = ?';
        const parametros = [correo];

        if (excluyendoId) {
            query += ' AND id != ?';
            parametros.push(excluyendoId);
        }

        const [resultado] = await pool.execute(query, parametros);
        return resultado[0].total > 0;
    }

    // Verificar si existe una cédula
    static async existeCedula(cedula, excluyendoId = null) {
        let query = 'SELECT COUNT(*) as total FROM usuarios WHERE cedula = ?';
        const parametros = [cedula];

        if (excluyendoId) {
            query += ' AND id != ?';
            parametros.push(excluyendoId);
        }

        const [resultado] = await pool.execute(query, parametros);
        return resultado[0].total > 0;
    }

    // Obtener usuarios de soporte (Soporte Profesional o Administrador) por área
    static async obtenerUsuariosSoportePorArea(areaId) {
        const [usuarios] = await pool.execute(
            `SELECT u.id, u.codigo, u.nombre_completo, u.correo,
                    p.nombre as perfil_nombre, a.nombre as area_nombre
             FROM usuarios u
             INNER JOIN perfiles p ON u.perfil_id = p.id
             LEFT JOIN areas a ON u.area_id = a.id
             WHERE u.activo = true
               AND p.nombre IN ('Soporte Profesional', 'Administrador')
               AND (u.area_id = ? OR p.nombre = 'Administrador')
             ORDER BY u.nombre_completo ASC`,
            [areaId]
        );

        return usuarios;
    }
}

module.exports = Usuario;
