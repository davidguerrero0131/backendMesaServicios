// Middleware de autenticación con JWT
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const Perfil = require('../models/Perfil');

// Verificar token JWT
const verificarToken = async (req, res, next) => {
    try {
        // Obtener token del header
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                exito: false,
                mensaje: 'No se proporcionó token de autenticación'
            });
        }

        // Verificar token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_default');

        // Obtener información del usuario
        const usuario = await Usuario.buscarPorId(decoded.id);

        if (!usuario || !usuario.activo) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Usuario no válido o inactivo'
            });
        }

        // Parsear permisos
        if (usuario.permisos && typeof usuario.permisos === 'string') {
            usuario.permisos = JSON.parse(usuario.permisos);
        }

        // Agregar usuario a la request
        req.usuario = usuario;

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                exito: false,
                mensaje: 'Token expirado'
            });
        }

        return res.status(401).json({
            exito: false,
            mensaje: 'Token inválido'
        });
    }
};

// Verificar permisos
const verificarPermiso = (permiso) => {
    return async (req, res, next) => {
        try {
            if (!req.usuario) {
                return res.status(401).json({
                    exito: false,
                    mensaje: 'Usuario no autenticado'
                });
            }

            const tienePermiso = req.usuario.permisos && req.usuario.permisos[permiso] === true;

            if (!tienePermiso) {
                return res.status(403).json({
                    exito: false,
                    mensaje: 'No tienes permisos para realizar esta acción'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                exito: false,
                mensaje: 'Error al verificar permisos'
            });
        }
    };
};

// Verificar si es administrador
const esAdministrador = async (req, res, next) => {
    try {
        if (!req.usuario) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Usuario no autenticado'
            });
        }

        if (req.usuario.perfil_nombre !== 'Administrador') {
            return res.status(403).json({
                exito: false,
                mensaje: 'Solo los administradores pueden realizar esta acción'
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({
            exito: false,
            mensaje: 'Error al verificar permisos'
        });
    }
};

// Verificar si es soporte o administrador
const esSoporteOAdministrador = async (req, res, next) => {
    try {
        if (!req.usuario) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Usuario no autenticado'
            });
        }

        const perfilesPermitidos = ['Soporte Profesional', 'Administrador'];

        if (!perfilesPermitidos.includes(req.usuario.perfil_nombre)) {
            return res.status(403).json({
                exito: false,
                mensaje: 'No tienes permisos para realizar esta acción'
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({
            exito: false,
            mensaje: 'Error al verificar permisos'
        });
    }
};

module.exports = {
    verificarToken,
    verificarPermiso,
    esAdministrador,
    esSoporteOAdministrador
};
