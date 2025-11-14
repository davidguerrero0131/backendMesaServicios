// Configuración de multer para subida de archivos
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Crear directorio de uploads si no existe
const directorioUploads = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(directorioUploads)) {
    fs.mkdirSync(directorioUploads, { recursive: true });
}

// Crear subdirectorios para casos y seguimientos
['casos', 'seguimientos'].forEach(subdir => {
    const ruta = path.join(directorioUploads, subdir);
    if (!fs.existsSync(ruta)) {
        fs.mkdirSync(ruta, { recursive: true });
    }
});

// Configuración de almacenamiento
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        let subdir = 'casos';

        if (req.body.referencia_tipo === 'seguimiento') {
            subdir = 'seguimientos';
        }

        const rutaDestino = path.join(directorioUploads, subdir);
        cb(null, rutaDestino);
    },
    filename: function (req, file, cb) {
        // Generar nombre único para el archivo
        const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        cb(null, nombreUnico);
    }
});

// Filtro de archivos permitidos
const fileFilter = (req, file, cb) => {
    // Extensiones permitidas
    const extensionesPermitidas = [
        '.jpg', '.jpeg', '.png', '.gif', '.bmp', // Imágenes
        '.pdf', '.doc', '.docx', '.xls', '.xlsx', // Documentos
        '.txt', '.csv', '.zip', '.rar', '.7z' // Otros
    ];

    const ext = path.extname(file.originalname).toLowerCase();

    if (extensionesPermitidas.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error(`Tipo de archivo no permitido. Extensiones permitidas: ${extensionesPermitidas.join(', ')}`), false);
    }
};

// Configuración de multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10 MB por defecto
    }
});

module.exports = upload;
