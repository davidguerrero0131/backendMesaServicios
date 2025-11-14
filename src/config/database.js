// Configuración de la conexión a la base de datos MySQL
const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones para mejor rendimiento
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mesa_servicios_husrt',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: 'Z'
});

// Probar la conexión
const probarConexion = async () => {
    try {
        const conexion = await pool.getConnection();
        console.log('Conexion exitosa a la base de datos MySQL');
        conexion.release();
        return true;
    } catch (error) {
        console.error('Error al conectar a la base de datos:', error.message);
        return false;
    }
};

module.exports = {
    pool,
    probarConexion
};
