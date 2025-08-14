# Proyecto Vehículos con QR para Render

## Configuración en Render

1. Crea una **Base de Datos MySQL gestionada**:
   - Nombre: vehiculos_qr
   - Usuario: admin
   - Contraseña: 123456
2. Importa `db_init.sql` en tu DB.
3. Crea un **Web Service** en Render para este proyecto.
4. Configura variables de entorno:
   DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, BASE_URL
5. Haz deploy. La app registrará vehículos y generará QR automáticamente.
