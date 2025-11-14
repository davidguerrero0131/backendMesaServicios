// Controlador de áreas
const Area = require('../models/Area');
const LogAuditoria = require('../models/LogAuditoria');

exports.crear = async (req, res) => {
    try {
        const { nombre, descripcion, area_padre_id, gestiona_solicitudes } = req.body;

        if (!nombre) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El nombre es requerido'
            });
        }

        const areaId = await Area.crear({ nombre, descripcion, area_padre_id, gestiona_solicitudes });
        await LogAuditoria.registrarCreacion(req.usuario.id, 'areas', areaId, req.body, req);

        res.status(201).json({
            exito: true,
            mensaje: 'Área creada exitosamente',
            datos: { id: areaId }
        });
    } catch (error) {
        console.error('Error al crear área:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al crear área',
            error: error.message
        });
    }
};

exports.listar = async (req, res) => {
    try {
        const filtros = {
            gestiona_solicitudes: req.query.gestiona_solicitudes,
            area_padre_id: req.query.area_padre_id,
            solo_gestion: req.query.solo_gestion === 'true'
        };

        const areas = await Area.listar(filtros);

        res.json({
            exito: true,
            datos: areas
        });
    } catch (error) {
        console.error('Error al listar áreas:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar áreas',
            error: error.message
        });
    }
};

exports.obtenerArbol = async (req, res) => {
    try {
        const arbol = await Area.obtenerArbol();

        res.json({
            exito: true,
            datos: arbol
        });
    } catch (error) {
        console.error('Error al obtener árbol de áreas:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener árbol de áreas',
            error: error.message
        });
    }
};

exports.obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const area = await Area.buscarPorId(id);

        if (!area) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Área no encontrada'
            });
        }

        res.json({
            exito: true,
            datos: area
        });
    } catch (error) {
        console.error('Error al obtener área:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener área',
            error: error.message
        });
    }
};

exports.actualizar = async (req, res) => {
    try {
        const { id } = req.params;
        const datosAnteriores = await Area.buscarPorId(id);

        if (!datosAnteriores) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Área no encontrada'
            });
        }

        await Area.actualizar(id, req.body);
        await LogAuditoria.registrarActualizacion(req.usuario.id, 'areas', id, datosAnteriores, req.body, req);

        res.json({
            exito: true,
            mensaje: 'Área actualizada exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar área:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al actualizar área',
            error: error.message
        });
    }
};

exports.eliminar = async (req, res) => {
    try {
        const { id } = req.params;
        const datosAnteriores = await Area.buscarPorId(id);

        if (!datosAnteriores) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Área no encontrada'
            });
        }

        await Area.eliminar(id);
        await LogAuditoria.registrarEliminacion(req.usuario.id, 'areas', id, datosAnteriores, req);

        res.json({
            exito: true,
            mensaje: 'Área eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar área:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al eliminar área',
            error: error.message
        });
    }
};

exports.obtenerGestionSolicitudes = async (req, res) => {
    try {
        const areas = await Area.obtenerAreasGestionSolicitudes();

        res.json({
            exito: true,
            datos: areas
        });
    } catch (error) {
        console.error('Error al obtener áreas de gestión:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener áreas de gestión',
            error: error.message
        });
    }
};
