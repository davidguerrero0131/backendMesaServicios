const bcrypt = require('bcryptjs');
const { pool } = require('./src/config/database');

async function actualizarPasswords() {
    try {
        // Generar hashes para contraseñas de prueba
        const passwordAdmin = await bcrypt.hash('admin123', 10);
        const passwordSolicitante = await bcrypt.hash('jfgarcian123', 10);
        const passwordSoporte = await bcrypt.hash('soporte123', 10);

        // Actualizar contraseñas
        await pool.execute('UPDATE usuarios SET contrasena = ? WHERE codigo = ?', [passwordAdmin, 'admin']);
        await pool.execute('UPDATE usuarios SET contrasena = ? WHERE codigo = ?', [passwordSolicitante, 'jfgarcian']);
        await pool.execute('UPDATE usuarios SET contrasena = ? WHERE codigo = ?', [passwordSoporte, 'soporte_area2']);

        console.log('✓ Contraseñas actualizadas:');
        console.log('  - admin: admin123');
        console.log('  - jfgarcian: jfgarcian123');
        console.log('  - soporte_area2: soporte123');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

actualizarPasswords();
