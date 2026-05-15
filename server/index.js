const express = require('express');
const path = require('path');
const cors = require('cors');
// Comentado para desarrollo sin BD:
// const db = require('./db');

const app = express();

// Configuración de Content Security Policy
app.use((req, res, next) => {
    res.setHeader(
        "Content-Security-Policy", 
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com; frame-src 'self' https://www.google.com https://maps.google.com https://maps.googleapis.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; img-src 'self' data: https:;"
    );
    next();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta de archivos estáticos
const clientRoot = path.join(__dirname, '..', 'Gym', 'Gym');
app.use(express.static(clientRoot));

// Ruta raíz
app.get('/', (req, res) => {
    res.sendFile(path.join(clientRoot, 'index.html'), (err) => {
        if (err) {
            console.error('✗ Error al servir index.html:', err.message);
            res.status(404).send('No se encontró el archivo index.html');
        }
    });
});

// Ruta para servir login
app.get('/login', (req, res) => {
    res.sendFile(path.join(clientRoot, 'sitio', 'login.html'));
});

// Ruta para servir registro
app.get('/registro', (req, res) => {
    res.sendFile(path.join(clientRoot, 'sitio', 'registro.html'));
});

// Ruta para servir dashboard
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(clientRoot, 'sitio', 'dashboard.html'));
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Ruta no encontrada',
        message: `La ruta ${req.path} no existe`
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor: http://localhost:${PORT}`);
    console.log(`Archivos: ${clientRoot}`);
    console.log('');
    console.log('Rutas disponibles:');
    console.log(` http://localhost:${PORT}`);
    console.log(` http://localhost:${PORT}/login`);
    console.log(` http://localhost:${PORT}/registro`);
    console.log(` http://localhost:${PORT}/dashboard`);
    console.log(` http://localhost:${PORT}/sitio/*`);
});