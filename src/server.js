// Servidor principal de la aplicación
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');

const { probarConexion } = require('./config/database');
const rutas = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== MIDDLEWARE ==========
// Seguridad
app.use(helmet());

// CORS - Permitir múltiples orígenes
const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : '*';

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Compresión
app.use(compression());

// Logging
app.use(morgan('combined'));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ========== RUTAS ==========
app.use('/api', rutas);

// Ruta de bienvenida
app.get('/', (req, res) => {
    res.json({
        mensaje: 'API Mesa de Servicios - Hospital Universitario San Rafael de Tunja',
        version: '1.0.0',
        estado: 'Operativo'
    });
});

// Ruta de salud
app.get('/health', async (req, res) => {
    const dbConectada = await probarConexion();

    res.json({
        estado: 'OK',
        baseDatos: dbConectada ? 'Conectada' : 'Desconectada',
        timestamp: new Date().toISOString()
    });
});

// ========== MANEJO DE ERRORES ==========
// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({
        exito: false,
        mensaje: 'Ruta no encontrada'
    });
});

// Error handler global
app.use((err, req, res, next) => {
    console.error('Error no manejado:', err);

    res.status(err.status || 500).json({
        exito: false,
        mensaje: err.message || 'Error interno del servidor',
        ...(process.env.NODE_ENV === 'development' && { error: err.stack })
    });
});

// ========== INICIAR SERVIDOR ==========
const iniciarServidor = async () => {
    try {
        // Probar conexión a la base de datos
        const dbConectada = await probarConexion();

        if (!dbConectada) {
            console.error('No se pudo conectar a la base de datos. Verifica la configuracion.');
            process.exit(1);
        }

        // Iniciar servidor en todas las interfaces (0.0.0.0)
        app.listen(PORT, '0.0.0.0', () => {
            const os = require('os');
            const interfaces = os.networkInterfaces();
            let ipLocal = 'No disponible';

            // Obtener IP local
            for (const name of Object.keys(interfaces)) {
                for (const iface of interfaces[name]) {
                    if (iface.family === 'IPv4' && !iface.internal) {
                        ipLocal = iface.address;
                        break;
                    }
                }
            }

            console.log('='.repeat(60));
            console.log('MESA DE SERVICIOS - HOSPITAL UNIVERSITARIO SAN RAFAEL');
            console.log('='.repeat(60));
            console.log(`Servidor escuchando en puerto ${PORT}`);
            console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
            console.log(`Directorio de uploads: ${process.env.UPLOAD_DIR || 'uploads'}`);
            console.log(`Base de datos: Conectada`);
            console.log('');
            console.log('URLs de acceso:');
            console.log(`   - Local:    http://localhost:${PORT}`);
            console.log(`   - Red:      http://${ipLocal}:${PORT}`);
            console.log('='.repeat(60));
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
};

// Iniciar servidor
iniciarServidor();

// Manejo de señales de terminación
process.on('SIGTERM', () => {
    console.log('\nSenal SIGTERM recibida. Cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('\nSenal SIGINT recibida. Cerrando servidor...');
    process.exit(0);
});

module.exports = app;
