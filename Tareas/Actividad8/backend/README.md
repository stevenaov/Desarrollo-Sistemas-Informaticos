# Backend API REST — Sistema de Control de Rescate y Adopción Animal

API RESTful construida con **Node.js**, **Express** y **SQLite** para la gestión integral de casos de rescate y adopción animal, desarrollada para la **Actividad #8** de la asignatura *Desarrollo de Sistemas Informáticos* (Universidad Técnica de Manabí, Periodo 2026-2).

- **Estudiante:** Steven Alejandro Ortiz Vite
- **Docente:** Ing. Jorge Arun Zambrano Cedeño, Mg.
- **Rama de desarrollo:** `feature/backend-api` (fusionada en `develop`)

---

## Arquitectura y estructura del proyecto

El servidor sigue una arquitectura por capas que separa la configuración de base de datos, los modelos de acceso a datos, los controladores de negocio, las rutas HTTP y el manejo de errores:

```text
Tareas/Actividad8/backend/
├── db/
│   └── schema.sql                 # Esquema relacional de la tabla rescates + índices
├── postman/
│   └── Rescate_Animal_API.postman_collection.json
├── src/
│   ├── config/
│   │   └── database.js            # Conexión SQLite (node:sqlite) y precarga de 5 casos base
│   ├── controllers/
│   │   └── rescateController.js   # Validación, sanitización anti-XSS y lógica CRUD
│   ├── middlewares/
│   │   └── errorHandler.js        # Manejo centralizado de 404 y JSON malformado
│   ├── models/
│   │   └── rescateModel.js        # Consultas SQL parametrizadas y métricas del Dashboard
│   ├── routes/
│   │   └── rescateRoutes.js       # Definición de endpoints REST (/rescates)
│   ├── app.js                     # Configuración de Express y CORS
│   └── server.js                  # Punto de entrada HTTP
├── tests/
│   └── rescates.test.js           # Suite de pruebas automatizadas CRUD (node:test)
├── .env.example                   # Plantilla de variables de entorno
├── Dockerfile                     # Contenedor listo para despliegue en Render
└── package.json
```

---

## Requisitos previos

- **Node.js** `>= 22.5.0` (incluye el módulo nativo `node:sqlite` y el ejecutor `node:test`)
- **npm** `>= 10`

## Variables de entorno

Copia `.env.example` a `.env` antes de ejecutar el servidor (si no existe `.env`, se usan los valores por defecto):

| Variable | Descripción | Valor por defecto |
| :--- | :--- | :--- |
| `PORT` | Puerto HTTP de escucha de Express | `3000` |
| `NODE_ENV` | Entorno de ejecución (`development` / `production`) | `development` |
| `DB_PATH` | Ruta del archivo SQLite (o `:memory:` para pruebas) | `./db/rescates.sqlite` |
| `CORS_ORIGIN` | Orígenes permitidos para CORS (`*` o lista separada por comas) | `*` |

## Instalación y ejecución local

```bash
cd Tareas/Actividad8/backend
npm install
cp .env.example .env
npm start
```

El servidor quedará activo en `http://localhost:3000` y creará automáticamente `db/rescates.sqlite` con los 5 expedientes iniciales (`R001` a `R005`) coherentes con el prototipo frontend de las Unidades 2 y 3.

### Ejecutar pruebas automatizadas

```bash
npm test
```

---

## Modelo de datos (`rescates`)

| Campo | Tipo | Restricciones / Descripción |
| :--- | :--- | :--- |
| `id` | `INTEGER` | Clave primaria autoincremental |
| `codigo` | `TEXT` | Código único correlativo (`R001`, `R002`, ...) |
| `titulo` | `TEXT` | Obligatorio (mín. 3 caracteres) |
| `descripcion` | `TEXT` | Obligatorio (mín. 5 caracteres, sanitizado contra XSS) |
| `categoria` | `TEXT` | `Perro`, `Gato` o `Silvestre` |
| `urgencia` | `TEXT` | `Alta`, `Media` o `Baja` |
| `estado` | `TEXT` | `Reportado`, `Rescatado`, `En Tratamiento`, `En Adopción` o `Adoptado` |
| `ubicacion` | `TEXT` | Sector o referencia del hallazgo |
| `fecha_reporte` | `TEXT` | Fecha en formato `YYYY-MM-DD` |
| `responsable` | `TEXT` | Voluntario o veterinario asignado |
| `reportante_nombre` | `TEXT` | Nombre de quien reportó el caso |
| `reportante_correo` | `TEXT` | Correo de contacto del reportante |
| `created_at` / `updated_at` | `TEXT` | Marcas de tiempo UTC generadas por SQLite |

> **Regla de negocio del refugio:** los casos de categoría `Silvestre` no pueden asignarse a los estados `En Adopción` ni `Adoptado` (la API responde `400 Bad Request`).

---

## Endpoints de la API REST

Todos los endpoints también están disponibles bajo el alias `/api/rescates` para facilitar la integración SPA en la Actividad #9.

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Verifica disponibilidad del servidor | `200 OK` |
| `GET` | `/rescates` | Lista todos los casos (soporta `?categoria=`, `?urgencia=`, `?estado=`, `?q=`) | `200 OK` |
| `GET` | `/rescates/:id` | Obtiene el detalle de un expediente específico | `200 OK`, `400`, `404` |
| `POST` | `/rescates` | Registra un nuevo expediente de rescate | `201 Created`, `400` |
| `PUT` | `/rescates/:id` | Actualiza estado o detalles de un expediente | `200 OK`, `400`, `404` |
| `DELETE` | `/rescates/:id` | Elimina un expediente de la base de datos | `200 OK`, `400`, `404` |

### Ejemplos rápidos con `curl`

```bash
# Listar todos los rescates
curl -s http://localhost:3000/rescates

# Consultar un caso específico
curl -s http://localhost:3000/rescates/1

# Crear un nuevo caso
curl -s -X POST http://localhost:3000/rescates \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Rocky — Cachorro en Av. Universitaria","descripcion":"Cachorro de 4 meses con leve deshidratación.","categoria":"Perro","urgencia":"Alta","estado":"Rescatado","ubicacion":"Av. Universitaria"}'

# Actualizar estado y responsable
curl -s -X PUT http://localhost:3000/rescates/6 \
  -H "Content-Type: application/json" \
  -d '{"estado":"En Tratamiento","urgencia":"Media","responsable":"Dra. Morales"}'

# Eliminar el registro de prueba
curl -s -X DELETE http://localhost:3000/rescates/6
```

También se incluye la colección lista para importar en Postman en `postman/Rescate_Animal_API.postman_collection.json`.
