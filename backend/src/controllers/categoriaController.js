// Controlador de categorías
const Categoria = require('../models/Categoria');
const Formato = require('../models/Formato');
const LogAuditoria = require('../models/LogAuditoria');

exports.crear = async (req, res) => {
    try {
        const { nombre, descripcion, area_id } = req.body;

        if (!nombre || !area_id) {
            return res.status(400).json({
                exito: false,
                mensaje: 'Nombre y área son requeridos'
            });
        }

        const categoriaId = await Categoria.crear({ nombre, descripcion, area_id });
        await LogAuditoria.registrarCreacion(req.usuario.id, 'categorias', categoriaId, req.body, req);

        res.status(201).json({
            exito: true,
            mensaje: 'Categoría creada exitosamente',
            datos: { id: categoriaId }
        });
    } catch (error) {
        console.error('Error al crear categoría:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al crear categoría',
            error: error.message
        });
    }
};

exports.listar = async (req, res) => {
    try {
        const filtros = {
            area_id: req.query.area_id
        };

        const categorias = await Categoria.listar(filtros);

        res.json({
            exito: true,
            datos: categorias
        });
    } catch (error) {
        console.error('Error al listar categorías:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al listar categorías',
            error: error.message
        });
    }
};

exports.obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const categoria = await Categoria.buscarPorId(id);

        if (!categoria) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Categoría no encontrada'
            });
        }

        // Obtener formatos de la categoría
        const formatos = await Formato.listarPorCategoria(id);

        res.json({
            exito: true,
            datos: {
                ...categoria,
                formatos
            }
        });
    } catch (error) {
        console.error('Error al obtener categoría:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener categoría',
            error: error.message
        });
    }
};

exports.actualizar = async (req, res) => {
    try {
        const { id } = req.params;
        const datosAnteriores = await Categoria.buscarPorId(id);

        if (!datosAnteriores) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Categoría no encontrada'
            });
        }

        await Categoria.actualizar(id, req.body);
        await LogAuditoria.registrarActualizacion(req.usuario.id, 'categorias', id, datosAnteriores, req.body, req);

        res.json({
            exito: true,
            mensaje: 'Categoría actualizada exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar categoría:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al actualizar categoría',
            error: error.message
        });
    }
};

exports.eliminar = async (req, res) => {
    try {
        const { id } = req.params;
        const datosAnteriores = await Categoria.buscarPorId(id);

        if (!datosAnteriores) {
            return res.status(404).json({
                exito: false,
                mensaje: 'Categoría no encontrada'
            });
        }

        await Categoria.eliminar(id);
        await LogAuditoria.registrarEliminacion(req.usuario.id, 'categorias', id, datosAnteriores, req);

        res.json({
            exito: true,
            mensaje: 'Categoría eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar categoría:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al eliminar categoría',
            error: error.message
        });
    }
};

exports.obtenerPorArea = async (req, res) => {
    try {
        const { areaId } = req.params;
        const categorias = await Categoria.obtenerPorArea(areaId);

        res.json({
            exito: true,
            datos: categorias
        });
    } catch (error) {
        console.error('Error al obtener categorías por área:', error);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al obtener categorías por área',
            error: error.message
        });
    }
};
