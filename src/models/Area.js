// Modelo para gestión de áreas
const { pool } = require('../config/database');

class Area {
    // Crear una nueva área
    static async crear(datos) {
        const { nombre, descripcion, area_padre_id, gestiona_solicitudes } = datos;

        const [resultado] = await pool.execute(
            `INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes)
             VALUES (?, ?, ?, ?)`,
            [nombre, descripcion || null, area_padre_id || null, gestiona_solicitudes !== undefined ? gestiona_solicitudes : true]
        );

        return resultado.insertId;
    }

    // Buscar área por ID
    static async buscarPorId(id) {
        const [areas] = await pool.execute(
            `SELECT a.*, ap.nombre as area_padre_nombre
             FROM areas a
             LEFT JOIN areas ap ON a.area_padre_id = ap.id
             WHERE a.id = ?`,
            [id]
        );

        return areas[0] || null;
    }

    // Función auxiliar para construir ruta completa y nivel
    static async construirRutaYNivel(areas) {
        const mapaAreas = {};
        areas.forEach(area => {
            mapaAreas[area.id] = area;
        });

        const calcularRutaYNivel = (area, nivel = 1, ruta = []) => {
            area.nivel = nivel;
            const nuevaRuta = [...ruta, area.nombre];
            area.ruta_completa = nuevaRuta.join(' > ');

            return area;
        };

        const procesarArea = (area) => {
            if (!area.area_padre_id) {
                return calcularRutaYNivel(area, 1, []);
            }

            const padre = mapaAreas[area.area_padre_id];
            if (padre && !padre.ruta_completa) {
                procesarArea(padre);
            }

            const rutaPadre = padre ? padre.ruta_completa.split(' > ') : [];
            return calcularRutaYNivel(area, (padre ? padre.nivel : 0) + 1, rutaPadre);
        };

        areas.forEach(area => procesarArea(area));
        return areas;
    }

    // Listar todas las áreas
    static async listar(filtros = {}) {
        let query = `SELECT a.*, ap.nombre as area_padre_nombre,
                            (SELECT COUNT(*) FROM categorias c WHERE c.area_id = a.id AND c.activo = true) as total_categorias
                     FROM areas a
                     LEFT JOIN areas ap ON a.area_padre_id = ap.id
                     WHERE a.activo = true`;

        const parametros = [];

        // Excluir el área raíz (Hospital) - solo mostrar áreas que gestionan solicitudes
        if (filtros.solo_gestion === true) {
            query += ' AND a.gestiona_solicitudes = true AND a.area_padre_id IS NOT NULL';
        }

        if (filtros.gestiona_solicitudes !== undefined && filtros.solo_gestion !== true) {
            query += ' AND a.gestiona_solicitudes = ?';
            parametros.push(filtros.gestiona_solicitudes);
        }

        if (filtros.area_padre_id !== undefined) {
            if (filtros.area_padre_id === null) {
                query += ' AND a.area_padre_id IS NULL';
            } else {
                query += ' AND a.area_padre_id = ?';
                parametros.push(filtros.area_padre_id);
            }
        }

        query += ' ORDER BY a.fecha_creacion ASC';

        const [areas] = await pool.execute(query, parametros);

        // Calcular ruta completa y nivel para cada área
        return this.construirRutaYNivel(areas);
    }

    // Obtener árbol jerárquico de áreas
    static async obtenerArbol() {
        const [areas] = await pool.execute(
            `SELECT id, nombre, descripcion, area_padre_id, gestiona_solicitudes
             FROM areas
             WHERE activo = true
             ORDER BY area_padre_id, nombre`
        );

        // Construir árbol jerárquico
        const mapaAreas = {};
        const areasRaiz = [];

        // Primera pasada: crear mapa de áreas
        areas.forEach(area => {
            mapaAreas[area.id] = { ...area, hijas: [] };
        });

        // Segunda pasada: construir jerarquía
        areas.forEach(area => {
            if (area.area_padre_id === null) {
                areasRaiz.push(mapaAreas[area.id]);
            } else if (mapaAreas[area.area_padre_id]) {
                mapaAreas[area.area_padre_id].hijas.push(mapaAreas[area.id]);
            }
        });

        return areasRaiz;
    }

    // Actualizar área
    static async actualizar(id, datos) {
        const camposPermitidos = ['nombre', 'descripcion', 'area_padre_id', 'gestiona_solicitudes', 'activo'];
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
            `UPDATE areas SET ${campos.join(', ')} WHERE id = ?`,
            valores
        );

        return resultado.affectedRows > 0;
    }

    // Eliminar área (soft delete)
    static async eliminar(id) {
        const [resultado] = await pool.execute(
            'UPDATE areas SET activo = false WHERE id = ?',
            [id]
        );

        return resultado.affectedRows > 0;
    }

    // Obtener áreas que gestionan solicitudes
    static async obtenerAreasGestionSolicitudes() {
        const [areas] = await pool.execute(
            `SELECT id, nombre, descripcion
             FROM areas
             WHERE gestiona_solicitudes = true AND activo = true
             ORDER BY nombre`
        );

        return areas;
    }
}

module.exports = Area;
