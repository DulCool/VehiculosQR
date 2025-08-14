require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const QRCode = require('qrcode');
const path = require('path');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Función para conectar a MySQL con retry
async function connectWithRetry(retries = 10, delay = 3000) {
    for (let i = 0; i < retries; i++) {
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                port: process.env.DB_PORT || 3306,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME,
            });
            console.log('Conectado a MySQL');
            return connection;
        } catch (err) {
            console.error(`Error conectando a MySQL (intento ${i + 1}):`, err.message);
            if (i < retries - 1) {
                console.log(`Reintentando en ${delay / 1000} segundos...`);
                await new Promise(res => setTimeout(res, delay));
            } else {
                throw err;
            }
        }
    }
}

(async () => {
    const db = await connectWithRetry();

    app.get('/', (req, res) => res.render('form'));

    app.post('/guardar', async (req, res) => {
        const { marca, modelo, anio, color, vin } = req.body;
        const fichaURL = `${process.env.BASE_URL}/ficha/${vin}`;
        try {
            const qr = await QRCode.toDataURL(fichaURL);
            await db.execute(
                'INSERT INTO vehiculos (marca, modelo, anio, color, vin, qr_code) VALUES (?, ?, ?, ?, ?, ?)',
                [marca, modelo, anio, color, vin, qr]
            );
            res.redirect(`/ficha/${vin}`);
        } catch (err) {
            console.error(err);
            res.send('Error guardando vehículo');
        }
    });

    app.get('/ficha/:vin', async (req, res) => {
        try {
            const [rows] = await db.execute('SELECT * FROM vehiculos WHERE vin = ?', [req.params.vin]);
            if (rows.length === 0) return res.send('Vehículo no encontrado');
            res.render('ficha', { vehiculo: rows[0] });
        } catch (err) {
            console.error(err);
            res.send('Error consultando la BD');
        }
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Servidor escuchando en puerto ${PORT}`));
})();
