// Modelo para gestión de logs de auditoría de casos
const { pool } = require('../config/database');

class CasoLog {
  /**
   * Registrar una acción en el log de un caso
   * @param {Object} datos - Datos del log
   * @param {number} datos.caso_id - ID del caso
   * @param {number} datos.usuario_id - ID del usuario que realiza la acción
   * @param {string} datos.accion - Tipo de acción (creado, asignado, comentario, cerrado, etc.)
   * @param {string} datos.estado_anterior - Estado anterior del caso
   * @param {string} datos.estado_nuevo - Nuevo estado del caso
   * @param {string} datos.detalle - Descripción detallada de la acción
   * @param {Array} datos.archivos_adjuntos - Array de archivos adjuntos
   * @returns {Promise<Object>}
   */
  static async registrar(datos) {
    const {
      caso_id,
      usuario_id,
      accion,
      estado_anterior = null,
      estado_nuevo = null,
      detalle = null,
      archivos_adjuntos = null
    } = datos;

    const archivosJSON = archivos_adjuntos ? JSON.stringify(archivos_adjuntos) : null;

    const [resultado] = await pool.execute(
      `INSERT INTO caso_logs
       (caso_id, usuario_id, accion, estado_anterior, estado_nuevo, detalle, archivos_adjuntos)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [caso_id, usuario_id, accion, estado_anterior, estado_nuevo, detalle, archivosJSON]
    );

    return {
      id: resultado.insertId,
      caso_id,
      usuario_id,
      accion,
      estado_anterior,
      estado_nuevo,
      detalle,
      archivos_adjuntos
    };
  }

  /**
   * Registrar creación de un caso
   * @param {number} casoId - ID del caso
   * @param {number} usuarioId - ID del usuario que crea el caso
   * @param {string} descripcion - Descripción del caso
   * @returns {Promise<Object>}
   */
  static async registrarCreacion(casoId, usuarioId, descripcion) {
    return await this.registrar({
      caso_id: casoId,
      usuario_id: usuarioId,
      accion: 'creado',
      estado_anterior: null,
      estado_nuevo: 'nuevo',
      detalle: `Caso creado: ${descripcion.substring(0, 200)}`
    });
  }

  /**
   * Registrar asignación de un caso
   * @param {number} casoId - ID del caso
   * @param {number} usuarioAsignoId - ID del usuario que asigna
   * @param {Array<number>} usuariosAsignadosIds - IDs de los usuarios asignados
   * @returns {Promise<Object>}
   */
  static async registrarAsignacion(casoId, usuarioAsignoId, usuariosAsignadosIds) {
    const detalle = `Caso asignado a ${usuariosAsignadosIds.length} usuario(s) de soporte`;

    return await this.registrar({
      caso_id: casoId,
      usuario_id: usuarioAsignoId,
      accion: 'asignado',
      estado_anterior: 'nuevo',
      estado_nuevo: 'asignado',
      detalle: detalle
    });
  }

  /**
   * Registrar auto-asignación de un caso
   * @param {number} casoId - ID del caso
   * @param {number} usuarioId - ID del usuario que se auto-asigna
   * @returns {Promise<Object>}
   */
  static async registrarAutoAsignacion(casoId, usuarioId) {
    return await this.registrar({
      caso_id: casoId,
      usuario_id: usuarioId,
      accion: 'autoasignado',
      estado_anterior: 'nuevo',
      estado_nuevo: 'asignado',
      detalle: 'Usuario se auto-asignó el caso'
    });
  }

  /**
   * Registrar comentario/seguimiento en un caso
   * @param {number} casoId - ID del caso
   * @param {number} usuarioId - ID del usuario que comenta
   * @param {string} comentario - Texto del comentario
   * @param {Array} archivos - Archivos adjuntos al comentario
   * @returns {Promise<Object>}
   */
  static async registrarComentario(casoId, usuarioId, comentario, archivos = null) {
    return await this.registrar({
      caso_id: casoId,
      usuario_id: usuarioId,
      accion: 'comentario',
      estado_anterior: null,
      estado_nuevo: 'en_seguimiento',
      detalle: comentario.substring(0, 500),
      archivos_adjuntos: archivos
    });
  }

  /**
   * Registrar cierre de un caso
   * @param {number} casoId - ID del caso
   * @param {number} usuarioId - ID del usuario que cierra
   * @param {string} solucion - Solución aplicada
   * @returns {Promise<Object>}
   */
  static async registrarCierre(casoId, usuarioId, solucion) {
    return await this.registrar({
      caso_id: casoId,
      usuario_id: usuarioId,
      accion: 'cerrado',
      estado_anterior: 'en_seguimiento',
      estado_nuevo: 'cerrado',
      detalle: `Solución: ${solucion.substring(0, 500)}`
    });
  }

  /**
   * Obtener todos los logs de un caso
   * @param {number} casoId - ID del caso
   * @returns {Promise<Array>}
   */
  static async obtenerPorCaso(casoId) {
    const [logs] = await pool.execute(
      `SELECT
        cl.*,
        u.nombre_completo,
        u.codigo as usuario_codigo
       FROM caso_logs cl
       JOIN usuarios u ON cl.usuario_id = u.id
       WHERE cl.caso_id = ?
       ORDER BY cl.fecha_creacion DESC`,
      [casoId]
    );

    // Parsear archivos_adjuntos de JSON a objeto
    return logs.map(log => ({
      ...log,
      archivos_adjuntos: log.archivos_adjuntos ? JSON.parse(log.archivos_adjuntos) : null
    }));
  }

  /**
   * Obtener logs por tipo de acción
   * @param {number} casoId - ID del caso
   * @param {string} accion - Tipo de acción
   * @returns {Promise<Array>}
   */
  static async obtenerPorAccion(casoId, accion) {
    const [logs] = await pool.execute(
      `SELECT
        cl.*,
        u.nombre_completo,
        u.codigo as usuario_codigo
       FROM caso_logs cl
       JOIN usuarios u ON cl.usuario_id = u.id
       WHERE cl.caso_id = ? AND cl.accion = ?
       ORDER BY cl.fecha_creacion DESC`,
      [casoId, accion]
    );

    return logs.map(log => ({
      ...log,
      archivos_adjuntos: log.archivos_adjuntos ? JSON.parse(log.archivos_adjuntos) : null
    }));
  }

  /**
   * Obtener timeline completo de un caso
   * @param {number} casoId - ID del caso
   * @returns {Promise<Array>}
   */
  static async obtenerTimeline(casoId) {
    const [timeline] = await pool.execute(
      `SELECT
        'log' as tipo,
        cl.id,
        cl.accion as tipo_evento,
        cl.detalle as contenido,
        cl.estado_anterior,
        cl.estado_nuevo,
        cl.archivos_adjuntos,
        cl.fecha_creacion as fecha,
        u.nombre_completo as usuario,
        u.codigo as usuario_codigo
       FROM caso_logs cl
       JOIN usuarios u ON cl.usuario_id = u.id
       WHERE cl.caso_id = ?

       UNION ALL

       SELECT
        'seguimiento' as tipo,
        s.id,
        s.tipo as tipo_evento,
        s.comentario as contenido,
        NULL as estado_anterior,
        NULL as estado_nuevo,
        NULL as archivos_adjuntos,
        s.fecha_creacion as fecha,
        u.nombre_completo as usuario,
        u.codigo as usuario_codigo
       FROM seguimientos s
       JOIN usuarios u ON s.usuario_id = u.id
       WHERE s.caso_id = ?

       ORDER BY fecha DESC`,
      [casoId, casoId]
    );

    return timeline.map(item => ({
      ...item,
      archivos_adjuntos: item.archivos_adjuntos ? JSON.parse(item.archivos_adjuntos) : null
    }));
  }

  /**
   * Obtener estadísticas de logs
   * @param {Object} filtros - Filtros opcionales
   * @returns {Promise<Object>}
   */
  static async obtenerEstadisticas(filtros = {}) {
    const condiciones = [];
    const params = [];

    if (filtros.fecha_inicio) {
      condiciones.push('fecha_creacion >= ?');
      params.push(filtros.fecha_inicio);
    }

    if (filtros.fecha_fin) {
      condiciones.push('fecha_creacion <= ?');
      params.push(filtros.fecha_fin);
    }

    const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [resultado] = await pool.execute(
      `SELECT
        accion,
        COUNT(*) as total,
        DATE(fecha_creacion) as fecha
       FROM caso_logs
       ${whereClause}
       GROUP BY accion, DATE(fecha_creacion)
       ORDER BY fecha DESC, total DESC`,
      params
    );

    return resultado;
  }
}

module.exports = CasoLog;
