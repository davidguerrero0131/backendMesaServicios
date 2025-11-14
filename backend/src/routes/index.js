// Archivo principal de rutas
const express = require('express');
const router = express.Router();

// Importar controladores
const authController = require('../controllers/authController');
const usuarioController = require('../controllers/usuarioController');
const areaController = require('../controllers/areaController');
const categoriaController = require('../controllers/categoriaController');
const casoController = require('../controllers/casoController');
const comentarioCasoController = require('../controllers/comentarioCasoController');
const { ServicioController, validacionesCrear: validacionesServicio, validacionesActualizar: validacionesActualizarServicio } = require('../controllers/servicioController');
const { SeguimientoController, validacionesCrear: validacionesSeguimiento } = require('../controllers/seguimientoController');
const otrosControllers = require('../controllers/otrosControllers');

// Importar middleware
const { verificarToken, esAdministrador, esSoporteOAdministrador } = require('../middleware/auth');
const upload = require('../utils/upload');

// ========== RUTAS PÚBLICAS (SIN AUTENTICACIÓN) ==========
router.post('/auth/login', authController.login);

// ========== RUTAS PROTEGIDAS (REQUIEREN AUTENTICACIÓN) ==========
// Todas las rutas siguientes requieren token
router.use(verificarToken);

// ----- Autenticación -----
router.get('/auth/usuario-actual', authController.obtenerUsuarioActual);
router.post('/auth/cambiar-contrasena', authController.cambiarContrasena);
router.post('/auth/logout', authController.logout);

// ----- Usuarios (Solo Administradores) -----
router.post('/usuarios', esAdministrador, usuarioController.crear);
router.get('/usuarios', usuarioController.listar);
router.get('/usuarios/soporte/area/:areaId', esSoporteOAdministrador, usuarioController.obtenerSoportePorArea);
router.get('/usuarios/:id', usuarioController.obtenerPorId);
router.put('/usuarios/:id', esAdministrador, usuarioController.actualizar);
router.delete('/usuarios/:id', esAdministrador, usuarioController.eliminar);

// ----- Áreas (Solo Administradores para crear/editar) -----
router.post('/areas', esAdministrador, areaController.crear);
router.get('/areas', areaController.listar);
router.get('/areas/arbol', areaController.obtenerArbol);
router.get('/areas/gestion-solicitudes', areaController.obtenerGestionSolicitudes);
router.get('/areas/:id', areaController.obtenerPorId);
router.put('/areas/:id', esAdministrador, areaController.actualizar);
router.delete('/areas/:id', esAdministrador, areaController.eliminar);

// ----- Categorías (Solo Administradores para crear/editar) -----
router.post('/categorias', esAdministrador, categoriaController.crear);
router.get('/categorias', categoriaController.listar);
router.get('/categorias/area/:areaId', categoriaController.obtenerPorArea);
router.get('/categorias/:id', categoriaController.obtenerPorId);
router.put('/categorias/:id', esAdministrador, categoriaController.actualizar);
router.delete('/categorias/:id', esAdministrador, categoriaController.eliminar);

// ----- Formularios -----
router.post('/formularios', esAdministrador, otrosControllers.formularioCrear);
router.get('/formularios', otrosControllers.formularioListar);
router.get('/formularios/area/:areaId', otrosControllers.formularioBuscarPorArea);

// ----- Formatos (Solo Administradores) -----
router.post('/formatos', esAdministrador, otrosControllers.formatoCrear);
router.get('/formatos/categoria/:categoriaId', otrosControllers.formatoListarPorCategoria);
router.put('/formatos/:id', esAdministrador, otrosControllers.formatoActualizar);
router.delete('/formatos/:id', esAdministrador, otrosControllers.formatoEliminar);

// ----- Servicios Institucionales -----
router.post('/servicios', esAdministrador, validacionesServicio, ServicioController.crear);
router.get('/servicios', ServicioController.listar);
router.get('/servicios/:id', ServicioController.obtenerPorId);
router.put('/servicios/:id', esAdministrador, validacionesActualizarServicio, ServicioController.actualizar);
router.delete('/servicios/:id', esAdministrador, ServicioController.desactivar);
router.post('/servicios/reordenar', esAdministrador, ServicioController.reordenar);

// ----- Casos -----
router.post('/casos', casoController.crear);
router.get('/casos', casoController.listar);
router.get('/casos/mis-asignados', esSoporteOAdministrador, casoController.obtenerMisAsignados);
router.get('/casos/estadisticas', casoController.obtenerEstadisticas);
router.get('/casos/:id', casoController.obtenerPorId);
router.post('/casos/:id/asignar', esSoporteOAdministrador, casoController.asignar);
router.post('/casos/:id/cerrar', esSoporteOAdministrador, casoController.cerrar);

// ----- Comentarios de Casos (tipo chat) -----
router.get('/casos/:id/comentarios', comentarioCasoController.listar);
router.post('/casos/:id/comentarios', comentarioCasoController.crear);
router.delete('/casos/:id/comentarios/:comentarioId', comentarioCasoController.eliminar);

// ----- Seguimientos -----
router.post('/seguimientos', validacionesSeguimiento, SeguimientoController.crear);
router.get('/seguimientos/caso/:casoId', SeguimientoController.listarPorCaso);
router.get('/seguimientos/caso/:casoId/solucion', SeguimientoController.obtenerSolucion);
router.get('/seguimientos/:id', SeguimientoController.obtenerPorId);

// ----- Notificaciones -----
router.get('/notificaciones', otrosControllers.notificacionObtenerMias);
router.get('/notificaciones/contar-no-leidas', otrosControllers.notificacionContarNoLeidas);
router.put('/notificaciones/:id/marcar-leida', otrosControllers.notificacionMarcarLeida);
router.put('/notificaciones/marcar-todas-leidas', otrosControllers.notificacionMarcarTodasLeidas);

// ----- Archivos adjuntos -----
router.post('/archivos/subir', upload.single('archivo'), otrosControllers.archivoSubir);
router.get('/archivos/:referenciaTipo/:referenciaId', otrosControllers.archivoObtener);
router.get('/archivos/descargar/:id', otrosControllers.archivoDescargar);

// ----- Perfiles -----
router.get('/perfiles', otrosControllers.perfilListar);
router.get('/perfiles/:id', otrosControllers.perfilObtenerPorId);

// ----- Logs de auditoría (Solo Administradores) -----
router.get('/logs', esAdministrador, otrosControllers.logObtener);
router.get('/logs/caso/:casoId', otrosControllers.logObtenerPorCaso);

module.exports = router;
