# ManualGit — Plataforma Colaborativa para Manual Académico en GitHub

Aplicación web interactiva para diseñar, gestionar y compilar un manual académico colaborativo siguiendo buenas prácticas de control de versiones en GitHub: estructura estándar de carpetas, gestión mediante Issues y tablero Kanban, flujo de ramas y Pull Requests con resolución de conflictos, versionado con etiquetas (`v1.0`, `v1.1`...) y exportación final a PDF y archivo `.zip`.

## Funcionalidades principales

- **Repositorio y editor Markdown (`/documentos`, `/imagenes`, `/referencias`)**: Explora la estructura completa del manual, crea nuevos archivos, edita capítulos en Markdown con vista previa en vivo y registra commits sobre la rama activa.
- **Issues y Tablero Kanban**: Crea Issues por sección del manual, filtra por responsable o texto y mueve tarjetas entre *Por hacer*, *En progreso*, *En revisión* y *Finalizado*.
- **Ramas, Pull Requests y resolución de conflictos**: Crea ramas por estudiante, abre Pull Requests con visor de diferencias línea a línea, añade comentarios de revisión entre pares, resuelve conflictos simples antes de fusionar e integra cambios en `main`.
- **Historial, Tags y `CHANGELOG.md`**: Visualiza el grafo de commits y ramas, crea nuevas etiquetas de versión (`v1.0`, `v1.1`, `v1.2`...) y actualiza automáticamente `CHANGELOG.md`.
- **Entrega final (PDF y `.zip`)**: Lista de verificación automática de requisitos de entrega, compilación del manual completo en vista imprimible para guardar como PDF y descarga del repositorio empaquetado en `.zip` listo para subir a GitHub.

## Estructura del proyecto

```text
.
├── index.html                    # Entrada HTML y tipografías
├── metadata.json                 # Metadatos de la aplicación
├── package.json                  # Dependencias y scripts de Vite/React
├── README.md                     # Documentación principal del repositorio
└── src/
    ├── App.tsx                   # Contenedor principal y persistencia local
    ├── index.css                 # Estilos base, tipografía editorial y @media print
    ├── main.tsx                  # Punto de montaje de React
    ├── assets/images/            # Recursos gráficos generados para el manual
    ├── components/               # Vistas modulares (Repositorio, Kanban, PRs, Versiones, Entrega)
    ├── data/seedRepo.ts          # Datos iniciales del manual académico colaborativo
    ├── lib/                      # Motor Git puro, pruebas unitarias y exportador ZIP
    └── types/repo.ts             # Definiciones de tipos TypeScript
```

## Requisitos e instalación

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
2. Inicia el servidor de desarrollo en el puerto `3000`:
   ```bash
   npm run dev
   ```
3. Ejecuta la verificación de tipos y la compilación de producción:
   ```bash
   npm run lint
   npm run build
   ```
4. Ejecuta las pruebas unitarias del motor de repositorio:
   ```bash
   npx --yes tsx --test src/lib/repoEngine.test.ts
   ```

## Guía rápida de uso y contribución

1. Selecciona tu perfil de estudiante y la rama de trabajo en la barra superior (`Rama` / `Estudiante`) o crea una rama nueva (`feat/nombre-seccion`).
2. Edita cualquier documento dentro de `/documentos` o `/referencias` y guarda un commit descriptivo.
3. Abre un Pull Request hacia `main`, revisa las diferencias, comenta o resuelve conflictos si existen y completa la fusión.
4. Actualiza las tarjetas del tablero Kanban hasta *Finalizado*, etiqueta la versión en **Versiones** y exporta el manual final desde **Entrega y PDF**.
