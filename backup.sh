#!/bin/bash
# AppClips Backup Script
# Este script crea un archivo tar comprimido con la base de datos de SQLite y los clips subidos.

# Configuración
BACKUP_DIR="./backups"
DB_FILE="./prisma/dev.db"
CLIPS_DIR="./public/clips"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="$BACKUP_DIR/appclips_backup_$DATE.tar.gz"

# Crear directorio de backups si no existe
mkdir -p "$BACKUP_DIR"

echo "=== Iniciando Backup de AppClips ==="
echo "Fecha: $DATE"

# Verificar si los archivos existen antes de hacer backup
if [ ! -f "$DB_FILE" ]; then
    echo "Advertencia: No se encontró la base de datos en $DB_FILE"
fi

if [ ! -d "$CLIPS_DIR" ]; then
    echo "Advertencia: No se encontró el directorio de clips en $CLIPS_DIR"
fi

# Ejecutar compresión
echo "Creando archivo $BACKUP_FILE..."
tar -czvf "$BACKUP_FILE" "$DB_FILE" "$CLIPS_DIR"

if [ $? -eq 0 ]; then
    echo "✅ Backup completado con éxito."
    echo "Archivo guardado en: $BACKUP_FILE"
    
    # Opcional: Mantener solo los últimos 7 backups (descomentar para usar)
    # ls -1tr $BACKUP_DIR/appclips_backup_*.tar.gz | head -n -7 | xargs -d '\n' rm -f --
else
    echo "❌ Error al crear el backup."
    exit 1
fi
