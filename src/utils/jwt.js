// Utilidades para JWT
const jwt = require('jsonwebtoken');

// Generar token JWT
const generarToken = (usuario) => {
    const payload = {
        id: usuario.id,
        codigo: usuario.codigo,
        perfil_id: usuario.perfil_id,
        perfil_nombre: usuario.perfil_nombre,
        area_id: usuario.area_id
    };

    const opciones = {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    };

    return jwt.sign(payload, process.env.JWT_SECRET || 'secret_key_default', opciones);
};

// Verificar token JWT
const verificarToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET || 'secret_key_default');
    } catch (error) {
        return null;
    }
};

module.exports = {
    generarToken,
    verificarToken
};
