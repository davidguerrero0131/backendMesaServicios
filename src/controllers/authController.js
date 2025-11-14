// Controlador de autenticación
const Usuario = require('../models/Usuario');
const LogAuditoria = require('../models/LogAuditoria');
const { generarToken } = require('../utils/jwt');

// Login
exports.login = async (req, res) => {
    try {
        const { codigo, contrasena } = req.body;

        // Validar datos
        if (!codigo || !contrasena) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Código y contraseña son requeridos'
            });
        }

        // Buscar usuario
        const usuario = await Usuario.buscarPorCodigo(codigo);

        if (!usuario) {
            await LogAuditoria.registrarLogin(null, false, req);
            return res.status(401).json({
                exito: false,
                mensaje: 'Código o contraseña incorrectos'
            });
        }

        // Verificar contraseña
        const contrasenaValida = await Usuario.verificarContrasena(contrasena, usuario.contrasena);

        if (!contrasenaValida) {
            await LogAuditoria.registrarLogin(usuario.id, false, req);
            return res.status(401).json({
                exito: false,
                mensaje: 'Código o contraseña incorrectos'
            });
        }

        // Generar token
        const token = generarToken(usuario);

        // Actualizar último acceso
        await Usuario.actualizarUltimoAcceso(usuario.id);

        // Registrar login exitoso
        await LogAuditoria.registrarLogin(usuario.id, true, req);

        // Remover contraseña del objeto
        delete usuario.contrasena;

        res.json({
            exito: true,
            mensaje: 'Login exitoso',
            datos: {
                token,
                usuario: {
                    id: usuario.id,
                    codigo: usuario.codigo,
                    nombre_completo: usuario.nombre_completo,
                    correo: usuario.correo,
                    perfil_id: usuario.perfil_id,
                    perfil_nombre: usuario.perfil_nombre,
                    permisos: usuario.permisos,
                    area_id: usuario.area_id,
                    area_nombre: usuario.area_nombre,
                    servicio: usuario.servicio
                }
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al iniciar sesión',
            error: error.message
        });
    }
};

// Obtener usuario actual
exports.obtenerUsuarioActual = async (req, res) => {
    try {
        const usuario = req.usuario;

        // Remover contraseña
        delete usuario.contrasena;

        res.json({
            exito: true,
            datos: usuario
        });
    } catch (error) {
        console.error('Error al obtener usuario actual:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener información del usuario',
            error: error.message
        });
    }
};

// Cambiar contraseña
exports.cambiarContrasena = async (req, res) => {
    try {
        const { contrasena_actual, contrasena_nueva } = req.body;
        const usuarioId = req.usuario.id;

        // Validar datos
        if (!contrasena_actual || !contrasena_nueva) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Contraseña actual y nueva son requeridas'
            });
        }

        // Obtener usuario completo
        const usuario = await Usuario.buscarPorId(usuarioId);

        // Verificar contraseña actual
        const contrasenaValida = await Usuario.verificarContrasena(contrasena_actual, usuario.contrasena);

        if (!contrasenaValida) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Contraseña actual incorrecta'
            });
        }

        // Actualizar contraseña
        await Usuario.actualizar(usuarioId, { contrasena: contrasena_nueva });

        // Registrar acción
        await LogAuditoria.registrar({
            usuario_id: usuarioId,
            accion: 'Cambiar contraseña',
            tabla_afectada: 'usuarios',
            registro_id: usuarioId,
            ip_address: req.ip,
            user_agent: req.headers['user-agent']
        });

        res.json({
            exito: true,
            mensaje: 'Contraseña actualizada exitosamente'
        });
    } catch (error) {
        console.error('Error al cambiar contraseña:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al cambiar contraseña',
            error: error.message
        });
    }
};

// Logout
exports.logout = async (req, res) => {
    try {
        // Registrar logout
        await LogAuditoria.registrarLogout(req.usuario.id, req);

        res.json({
            exito: true,
            mensaje: 'Logout exitoso'
        });
    } catch (error) {
        console.error('Error en logout:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al cerrar sesión',
            error: error.message
        });
    }
};
