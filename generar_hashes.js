const bcrypt = require('bcryptjs');

async function generarHashes() {
    // Nueva contraseña para admin
    const hashAdmin = await bcrypt.hash('HusrtAdmin2025!', 10);
    console.log('Hash para admin (HusrtAdmin2025!):', hashAdmin);

    // Contraseña para usuarios de prueba
    const hashUsuarios = await bcrypt.hash('Husrt2025!', 10);
    console.log('Hash para usuarios (Husrt2025!):', hashUsuarios);
}

generarHashes();
