// Controlador de usuarios
const Usuario = require('../models/Usuario');
const LogAuditoria = require('../models/LogAuditoria');

// Crear usuario
exports.crear = async (req, res) => {
    try {
        const { codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id } = req.body;

        // Validar datos requeridos
        if (!codigo || !contrasena || !correo || !cedula || !nombre_completo || !perfil_id) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Faltan campos requeridos'
            });
        }

        // Validación según perfil: Soporte Profesional requiere area_id
        if (perfil_id === 2 && !area_id) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El perfil Soporte Profesional requiere un área asignada'
            });
        }

        // Verificar si ya existe el código
        if (await Usuario.existeCodigo(codigo)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El código de usuario ya existe'
            });
        }

        // Verificar si ya existe el correo
        if (await Usuario.existeCorreo(correo)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El correo ya está registrado'
            });
        }

        // Verificar si ya existe la cédula
        if (await Usuario.existeCedula(cedula)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'La cédula ya está registrada'
            });
        }

        // Para solicitantes, area_id debe ser NULL
        const area_id_final = perfil_id === 1 ? null : area_id;

        // Crear usuario
        const usuarioId = await Usuario.crear({
            codigo,
            contrasena,
            correo,
            cedula,
            nombre_completo,
            perfil_id,
            area_id: area_id_final,
            servicio_id
        });

        // Registrar en log
        await LogAuditoria.registrarCreacion(req.usuario.id, 'usuarios', usuarioId, req.body, req);

        res.status(201).json({
            exito: true,
            mensaje: 'Usuario creado exitosamente',
            datos: { id: usuarioId }
        });
    } catch (error) {
        console.error('Error al crear usuario:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al crear usuario',
            error: error.message
        });
    }
};

// Listar usuarios
exports.listar = async (req, res) => {
    try {
        const filtros = {
            perfil_id: req.query.perfil_id,
            area_id: req.query.area_id,
            activo: req.query.activo
        };

        const usuarios = await Usuario.listar(filtros);

        res.json({
            exito: true,
            datos: usuarios
        });
    } catch (error) {
        console.error('Error al listar usuarios:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar usuarios',
            error: error.message
        });
    }
};

// Obtener usuario por ID
exports.obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await Usuario.buscarPorId(id);

        if (!usuario) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Usuario no encontrado'
            });
        }

        // Remover contraseña
        delete usuario.contrasena;

        res.json({
            exito: true,
            datos: usuario
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener usuario',
            error: error.message
        });
    }
};

// Actualizar usuario
exports.actualizar = async (req, res) => {
    try {
        const { id } = req.params;
        const datosActualizar = req.body;

        // Obtener datos anteriores
        const datosAnteriores = await Usuario.buscarPorId(id);

        if (!datosAnteriores) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Usuario no encontrado'
            });
        }

        // Verificar duplicados si se actualiza código, correo o cédula
        if (datosActualizar.codigo && await Usuario.existeCodigo(datosActualizar.codigo, id)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El código de usuario ya existe'
            });
        }

        if (datosActualizar.correo && await Usuario.existeCorreo(datosActualizar.correo, id)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El correo ya está registrado'
            });
        }

        if (datosActualizar.cedula && await Usuario.existeCedula(datosActualizar.cedula, id)) {
            return res.status(400).json({
                exito: false,
                mensaje: 'La cédula ya está registrada'
            });
        }

        // Actualizar
        await Usuario.actualizar(id, datosActualizar);

        // Registrar en log
        await LogAuditoria.registrarActualizacion(req.usuario.id, 'usuarios', id, datosAnteriores, datosActualizar, req);

        res.json({
            exito: true,
            mensaje: 'Usuario actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al actualizar usuario',
            error: error.message
        });
    }
};

// Eliminar usuario
exports.eliminar = async (req, res) => {
    try {
        const { id } = req.params;

        const datosAnteriores = await Usuario.buscarPorId(id);

        if (!datosAnteriores) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Usuario no encontrado'
            });
        }

        await Usuario.eliminar(id);

        // Registrar en log
        await LogAuditoria.registrarEliminacion(req.usuario.id, 'usuarios', id, datosAnteriores, req);

        res.json({
            exito: true,
            mensaje: 'Usuario eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al eliminar usuario',
            error: error.message
        });
    }
};

// Obtener usuarios de soporte por área
exports.obtenerSoportePorArea = async (req, res) => {
    try {
        const { areaId } = req.params;

        const usuarios = await Usuario.obtenerUsuariosSoportePorArea(areaId);

        res.json({
            exito: true,
            datos: usuarios
        });
    } catch (error) {
        console.error('Error al obtener usuarios de soporte:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener usuarios de soporte',
            error: error.message
        });
    }
};
