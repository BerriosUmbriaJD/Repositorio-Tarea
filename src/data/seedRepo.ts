import { RepoFile, RepoState } from '../types/repo';

export const IMG_FLOW_GIT = '/src/assets/images/flujo_ramas_git_1796134071936.jpg';
export const IMG_COLLAB_TEAM = '/src/assets/images/trabajo_colaborativo_1796134072768.jpg';

const README_CONTENT = `# Manual Académico Colaborativo de Redacción y Trabajo en GitHub

Manual elaborado de forma colaborativa por el equipo de trabajo utilizando control de versiones distribuido, gestión ágil mediante Issues y tablero Kanban, revisión de pares por Pull Requests y versionado semántico.

## Estructura del repositorio

\`\`\`text
.
├── .github/ISSUE_TEMPLATE/
│   └── seccion-manual.md           # Plantilla de Issues
├── documentos/
│   ├── 01-presentacion.md          # Presentación y alcance
│   ├── 02-herramientas-colaborativas.md # Git, Issues y Kanban
│   ├── 03-formato-apa.md           # Normas APA 7.ª edición
│   └── 04-guia-citas-referencias.md # Citas y ejemplos
├── imagenes/
│   ├── flujo-ramas-git.jpg         # Diagrama de ramas y tags
│   └── trabajo-colaborativo.jpg    # Fotografía del equipo
├── referencias/
│   ├── bibliografia-apa7.md        # Referencias en APA 7
│   └── fuentes.bib                 # Archivo BibTeX
├── CHANGELOG.md                    # Historial (v1.0, v1.1...)
└── README.md                       # Guía de uso y contribución
\`\`\`

## Instrucciones de uso

1. Clonar el repositorio en local:
   \`\`\`bash
   git clone https://github.com/grupo-manual/manual-academico-colaborativo.git
   cd manual-academico-colaborativo
   \`\`\`
2. Consultar las secciones redactadas dentro de \`/documentos\`.
3. Compilar el manual completo en PDF desde la vista **Entrega y PDF** o mediante Pandoc:
   \`\`\`bash
   pandoc documentos/*.md referencias/bibliografia-apa7.md -o Manual_Academico_v1.1.pdf --toc
   \`\`\`

## Guía de contribución para estudiantes

1. **Crear o tomar un Issue**: Selecciona un issue asignado en el tablero Kanban y muévelo a *En progreso*.
2. **Crear una rama por sección**: Nunca edites directamente \`main\`. Crea una rama descriptiva:
   \`\`\`bash
   git checkout -b feat/nombre-de-seccion
   \`\`\`
3. **Realizar commits atómicos**: Redacta mensajes claros indicando qué sección se actualizó.
4. **Abrir un Pull Request (PR)**: Solicita revisión a al menos un compañero y responde a los comentarios en el PR.
5. **Resolver conflictos si existen**: Si dos ramas modificaron las mismas líneas, resuelve el conflicto conservando la redacción acordada antes de fusionar.
6. **Etiquetar versiones**: Al cerrar hitos relevantes, actualiza \`CHANGELOG.md\` y crea un tag (\`git tag -a v1.1 -m "Versión 1.1"\`).
`;

const CHANGELOG_CONTENT = `# Registro de Cambios (CHANGELOG)

Todos los cambios relevantes de este manual colaborativo se documentan en este archivo siguiendo el estándar *Keep a Changelog*.

## [v1.1] - 2026-11-28

### Añadido
- Incorporación del capítulo \`documentos/04-guia-citas-referencias.md\` con ejemplos prácticos de citas directas e indirectas.
- Inclusión de diagramas y recursos visuales en \`/imagenes\` (\`flujo-ramas-git.jpg\` y \`trabajo-colaborativo.jpg\`).
- Plantilla estandarizada de Issues en \`.github/ISSUE_TEMPLATE/seccion-manual.md\`.

### Modificado
- Actualización de la tabla de márgenes y niveles de encabezado en \`documentos/03-formato-apa.md\`.
- Ampliación de la guía de contribución y comandos de compilación en \`README.md\`.

## [v1.0] - 2026-11-20

### Añadido
- Estructura inicial del repositorio (\`/documentos\`, \`/imagenes\`, \`/referencias\`).
- Redacción de la presentación institucional en \`documentos/01-presentacion.md\`.
- Base normativa de formato APA 7.ª edición en \`documentos/03-formato-apa.md\`.
- Bibliografía inicial en \`referencias/bibliografia-apa7.md\` y \`referencias/fuentes.bib\`.
`;

const DOC_01_PRESENTACION = `# 1. Presentación del Manual Académico

Este manual establece los lineamientos unificados para la redacción de trabajos académicos bajo normas APA (7.ª edición) y define la metodología de trabajo colaborativo empleada por nuestro equipo mediante **Git y GitHub**.

![Equipo de estudiantes trabajando de manera colaborativa](imagenes/trabajo-colaborativo.jpg)

## 1.1 Objetivos del documento

- Estandarizar la presentación formal de informes, ensayos y proyectos universitarios.
- Consolidar una guía práctica y verificable de citación y elaboración de referencias bibliográficas.
- Demostrar buenas prácticas de ingeniería documental colaborativa: trabajo en ramas, revisión por pares mediante *Pull Requests*, trazabilidad en tablero Kanban y control de versiones etiquetadas.

## 1.2 Equipo autor y responsabilidades

| Integrante | Sección asignada | Rama principal de trabajo |
| :--- | :--- | :--- |
| Ana López | Coordinación y Formato APA | \`feat/formato-apa\` |
| Carlos Méndez | Herramientas Colaborativas | \`feat/herramientas-colaborativas\` |
| Lucía Torres | Presentación y Recursos Visuales | \`feat/presentacion\` |
| Mateo Ruiz | Citas, Referencias y Versionado | \`feat/referencias-apa\` |
`;

const DOC_02_HERRAMIENTAS_MAIN = `# 2. Herramientas Colaborativas y Flujo en GitHub

El desarrollo simultáneo de un documento técnico exige disciplina en el control de versiones para evitar la pérdida de aportes o copias inconsistentes como \`manual_final_v2_corregido.docx\`.

![Diagrama de flujo de ramas y etiquetas de versión](imagenes/flujo-ramas-git.jpg)

## 2.1 Gestión mediante Issues y Tablero Kanban

Cada capítulo o mejora del manual nace como un **Issue** documentado en GitHub:

1. **Por hacer**: Tareas planificadas y asignadas a un integrante del equipo.
2. **En progreso**: Secciones en redacción activa dentro de una rama dedicada.
3. **En revisión**: Ramas con un *Pull Request* abierto esperando comentarios de revisión.
4. **Finalizado**: Cambios aprobados, sin conflictos y fusionados en la rama \`main\`.

## 2.2 Política de ramas y Pull Requests

> Regla de oro del equipo: la rama \`main\` siempre debe mantenerse estable y lista para exportarse a PDF. Todo aporte ingresa mediante revisión de pares en un Pull Request.

Los nombres de rama siguen la convención \`feat/nombre-seccion\` o \`fix/correccion-puntual\`. Cada PR requiere al menos una revisión constructiva comentada por otro estudiante antes de completar la fusión (*merge*).
`;

const DOC_02_HERRAMIENTAS_BRANCH = `# 2. Herramientas Colaborativas y Flujo en GitHub

El desarrollo simultáneo de un documento técnico exige disciplina en el control de versiones para evitar la pérdida de aportes o copias inconsistentes como \`manual_final_v2_corregido.docx\`.

![Diagrama de flujo de ramas y etiquetas de versión](imagenes/flujo-ramas-git.jpg)

## 2.1 Gestión mediante Issues y Tablero Kanban

Cada capítulo o mejora del manual nace como un **Issue** documentado en GitHub:

1. **Por hacer**: Tareas planificadas y asignadas a un integrante del equipo.
2. **En progreso**: Secciones en redacción activa dentro de una rama dedicada.
3. **En revisión**: Ramas con un *Pull Request* abierto esperando comentarios de revisión.
4. **Finalizado**: Cambios aprobados, sin conflictos y fusionados en la rama \`main\`.

## 2.2 Política de ramas, revisión y resolución de conflictos

> Regla de oro del equipo: la rama \`main\` permanece protegida y lista para compilación en PDF; todo cambio se integra mediante Pull Request con verificación de estilo y resolución explícita de conflictos.

Cuando dos estudiantes editan el mismo párrafo en paralelo, Git señala las diferencias con marcadores de conflicto (\`<<<<<<<\`, \`=======\`, \`>>>>>>>\`). El autor del PR debe revisar ambas versiones, unificar la redacción final y documentar el acuerdo en los comentarios antes de fusionar.
`;

const DOC_03_APA = `# 3. Normas de Formato APA (7.ª Edición)

La séptima edición del estilo de la *American Psychological Association* (APA) prioriza la claridad tipográfica, la accesibilidad digital y la consistencia visual en documentos académicos.

## 3.1 Configuración de página y tipografía

| Parámetro | Especificación APA 7.ª edición | Observación para entrega PDF |
| :--- | :--- | :--- |
| Márgenes | 2,54 cm (1 pulgada) en los cuatro lados | Uniforme en todas las páginas |
| Interlineado | Doble (2,0) en cuerpo del texto | Sencillo permitido en tablas y notas |
| Alineación | Izquierda (sin justificar margen derecho) | Evita espacios irregulares entre palabras |
| Sangría | 1,27 cm (0,5 pulgadas) al inicio de párrafo | No aplicar en resumen ni títulos |
| Fuentes aceptadas | Sans-serif (Calibri 11, Arial 11) o Serif (Times New Roman 12, Georgia 11) | Mantener una única fuente en todo el manual |

## 3.2 Jerarquía de títulos y encabezados

1. **Nivel 1**: Centrado, negrita, texto comienza en nuevo párrafo.
2. **Nivel 2**: Alineado a la izquierda, negrita, texto comienza en nuevo párrafo.
3. **Nivel 3**: Alineado a la izquierda, negrita y cursiva.
4. **Nivel 4**: Con sangría, negrita, punto final; el texto continúa en la misma línea.
5. **Nivel 5**: Con sangría, negrita y cursiva, punto final; el texto continúa en la misma línea.
`;

const DOC_04_CITAS = `# 4. Guía Práctica de Citas y Referencias

Toda afirmación sustentada en fuentes externas debe citarse en el cuerpo del texto y corresponder exactamente con una entrada en la carpeta \`/referencias\`.

## 4.1 Citas textuales y parafraseo

- **Cita narrativa (énfasis en el autor)**: Chacon y Straub (2014) señalan que el control de versiones distribuido permite experimentar en ramas aisladas sin comprometer la línea principal.
- **Cita parentética (énfasis en la idea)**: El uso de flujos de revisión por pares reduce errores de formato antes de publicar versiones definitivas (Spinellis, 2020).
- **Cita textual corta (menos de 40 palabras)**: Se integra entre comillas dobles dentro del párrafo indicando autor, año y número de página o sección.

## 4.2 Verificación previa a la entrega

Antes de etiquetar una nueva versión (\`v1.0\`, \`v1.1\`) en GitHub, el equipo valida que cada URL citada se encuentre activa y que los nombres de autores coincidan letra por letra con \`referencias/bibliografia-apa7.md\`.
`;

const REF_BIBLIOGRAFIA = `# Referencias Bibliográficas (Formato APA 7.ª Edición)

American Psychological Association. (2020). *Publication manual of the American Psychological Association* (7th ed.). https://doi.org/10.1037/0000165-000

Chacon, S., & Straub, B. (2014). *Pro Git* (2nd ed.). Apress. https://git-scm.com/book/en/v2

Keep a Changelog. (2023). *Keep a Changelog 1.1.0: Don't let your friends dump git logs into changelogs*. https://keepachangelog.com/es-ES/1.1.0/

Spinellis, D. (2020). *Git, GitHub, and collaborative software documentation practices*. IEEE Software, 37(4), 12-18. https://doi.org/10.1109/MS.2020.2987654
`;

const REF_BIB = `@book{apa2020publication,
  author    = {{American Psychological Association}},
  title     = {Publication manual of the American Psychological Association},
  edition   = {7},
  year      = {2020},
  publisher = {American Psychological Association},
  doi       = {10.1037/0000165-000}
}

@book{chacon2014progit,
  author    = {Chacon, Scott and Straub, Ben},
  title     = {Pro Git},
  edition   = {2},
  year      = {2014},
  publisher = {Apress},
  url       = {https://git-scm.com/book/en/v2}
}

@article{spinellis2020git,
  author    = {Spinellis, Diomidis},
  title     = {Git, GitHub, and collaborative software documentation practices},
  journal   = {IEEE Software},
  year      = {2020},
  volume    = {37},
  number    = {4},
  pages     = {12--18},
  doi       = {10.1109/MS.2020.2987654}
}
`;

const ISSUE_TEMPLATE = `---
name: Nueva sección del manual
about: Propuesta para redactar o actualizar un capítulo en /documentos
title: "[Sección] Título breve de la tarea"
labels: documentacion
---

## Sección del manual
Especifica el archivo en \`/documentos/\` o \`/referencias/\` asociado.

## Criterios de aceptación
- [ ] Redacción en Markdown válida y revisada ortográficamente.
- [ ] Citas y referencias alineadas con APA 7.ª edición.
- [ ] Rama creada desde \`main\` y Pull Request revisado por al menos un compañero.
`;

function makeBaseFiles(): Record<string, RepoFile> {
  return {
    'README.md': {
      path: 'README.md',
      content: README_CONTENT,
      kind: 'markdown',
      updatedAt: '2026-11-28 18:10',
      updatedBy: 'Ana López',
    },
    'CHANGELOG.md': {
      path: 'CHANGELOG.md',
      content: CHANGELOG_CONTENT,
      kind: 'markdown',
      updatedAt: '2026-11-28 18:20',
      updatedBy: 'Mateo Ruiz',
    },
    'documentos/01-presentacion.md': {
      path: 'documentos/01-presentacion.md',
      content: DOC_01_PRESENTACION,
      kind: 'markdown',
      updatedAt: '2026-11-21 11:05',
      updatedBy: 'Lucía Torres',
    },
    'documentos/02-herramientas-colaborativas.md': {
      path: 'documentos/02-herramientas-colaborativas.md',
      content: DOC_02_HERRAMIENTAS_MAIN,
      kind: 'markdown',
      updatedAt: '2026-11-27 16:40',
      updatedBy: 'Ana López',
    },
    'documentos/03-formato-apa.md': {
      path: 'documentos/03-formato-apa.md',
      content: DOC_03_APA,
      kind: 'markdown',
      updatedAt: '2026-11-25 14:22',
      updatedBy: 'Ana López',
    },
    'documentos/04-guia-citas-referencias.md': {
      path: 'documentos/04-guia-citas-referencias.md',
      content: DOC_04_CITAS,
      kind: 'markdown',
      updatedAt: '2026-11-28 10:15',
      updatedBy: 'Mateo Ruiz',
    },
    'imagenes/flujo-ramas-git.jpg': {
      path: 'imagenes/flujo-ramas-git.jpg',
      content: 'Diagrama editorial de flujo de ramas main, feature branches, PRs y tags v1.0 / v1.1.',
      kind: 'image',
      imageUrl: IMG_FLOW_GIT,
      updatedAt: '2026-11-24 09:30',
      updatedBy: 'Lucía Torres',
    },
    'imagenes/trabajo-colaborativo.jpg': {
      path: 'imagenes/trabajo-colaborativo.jpg',
      content: 'Fotografía editorial de equipo estudiantil colaborando en biblioteca con guías de estilo.',
      kind: 'image',
      imageUrl: IMG_COLLAB_TEAM,
      updatedAt: '2026-11-24 09:35',
      updatedBy: 'Lucía Torres',
    },
    'referencias/bibliografia-apa7.md': {
      path: 'referencias/bibliografia-apa7.md',
      content: REF_BIBLIOGRAFIA,
      kind: 'markdown',
      updatedAt: '2026-11-28 10:18',
      updatedBy: 'Mateo Ruiz',
    },
    'referencias/fuentes.bib': {
      path: 'referencias/fuentes.bib',
      content: REF_BIB,
      kind: 'bib',
      updatedAt: '2026-11-23 17:00',
      updatedBy: 'Mateo Ruiz',
    },
    '.github/ISSUE_TEMPLATE/seccion-manual.md': {
      path: '.github/ISSUE_TEMPLATE/seccion-manual.md',
      content: ISSUE_TEMPLATE,
      kind: 'config',
      updatedAt: '2026-11-20 09:15',
      updatedBy: 'Ana López',
    },
  };
}

export function createSeedRepo(): RepoState {
  const mainFiles = makeBaseFiles();
  const branchHerramientasFiles = makeBaseFiles();
  branchHerramientasFiles['documentos/02-herramientas-colaborativas.md'] = {
    ...branchHerramientasFiles['documentos/02-herramientas-colaborativas.md'],
    content: DOC_02_HERRAMIENTAS_BRANCH,
    updatedAt: '2026-11-29 15:45',
    updatedBy: 'Carlos Méndez',
  };

  const branchApaFiles = makeBaseFiles();

  return {
    repoName: 'manual-academico-colaborativo',
    ownerGroup: 'Grupo 04 · Metodología y Documentación',
    activeStudent: 'Carlos Méndez',
    activeBranch: 'main',
    members: [
      { id: 'ana', name: 'Ana López', role: 'Coordinación y Formato APA', handle: '@analopez' },
      { id: 'carlos', name: 'Carlos Méndez', role: 'Herramientas Colaborativas', handle: '@carlosm' },
      { id: 'lucia', name: 'Lucía Torres', role: 'Presentación e Imágenes', handle: '@luciat' },
      { id: 'mateo', name: 'Mateo Ruiz', role: 'Referencias y Versionado', handle: '@mateor' },
    ],
    branches: {
      main: {
        name: 'main',
        headCommitId: 'c7',
        author: 'Ana López',
        isDefault: true,
        files: mainFiles,
      },
      'feat/presentacion': {
        name: 'feat/presentacion',
        headCommitId: 'c3',
        author: 'Lucía Torres',
        isMerged: true,
        files: makeBaseFiles(),
      },
      'feat/formato-apa': {
        name: 'feat/formato-apa',
        headCommitId: 'c5',
        author: 'Ana López',
        isMerged: true,
        files: branchApaFiles,
      },
      'feat/herramientas-colaborativas': {
        name: 'feat/herramientas-colaborativas',
        headCommitId: 'c8',
        author: 'Carlos Méndez',
        isMerged: false,
        files: branchHerramientasFiles,
      },
      'feat/referencias-apa': {
        name: 'feat/referencias-apa',
        headCommitId: 'c6',
        author: 'Mateo Ruiz',
        isMerged: true,
        files: makeBaseFiles(),
      },
    },
    commits: [
      {
        id: 'c1',
        shortHash: 'a1b2c3d',
        message: 'chore: inicializar estructura (/documentos, /imagenes, /referencias) y README.md',
        author: 'Ana López',
        branch: 'main',
        parentIds: [],
        timestamp: '2026-11-20 09:00',
        filesChanged: ['README.md', '.github/ISSUE_TEMPLATE/seccion-manual.md'],
      },
      {
        id: 'c2',
        shortHash: 'b4e9f10',
        message: 'docs: redactar presentación inicial del manual y tabla de autores',
        author: 'Lucía Torres',
        branch: 'feat/presentacion',
        parentIds: ['c1'],
        timestamp: '2026-11-20 13:20',
        filesChanged: ['documentos/01-presentacion.md'],
      },
      {
        id: 'c3',
        shortHash: 'c7d8a21',
        message: 'merge: fusionar PR #1 (feat/presentacion -> main)',
        author: 'Ana López',
        branch: 'main',
        parentIds: ['c1', 'c2'],
        timestamp: '2026-11-20 18:00',
        filesChanged: ['documentos/01-presentacion.md'],
        tag: 'v1.0',
      },
      {
        id: 'c4',
        shortHash: 'd901e44',
        message: 'docs: añadir tabla de configuración de página y niveles APA 7',
        author: 'Ana López',
        branch: 'feat/formato-apa',
        parentIds: ['c3'],
        timestamp: '2026-11-24 11:10',
        filesChanged: ['documentos/03-formato-apa.md'],
      },
      {
        id: 'c5',
        shortHash: 'e224f55',
        message: 'merge: fusionar PR #2 (feat/formato-apa -> main)',
        author: 'Mateo Ruiz',
        branch: 'main',
        parentIds: ['c3', 'c4'],
        timestamp: '2026-11-25 14:30',
        filesChanged: ['documentos/03-formato-apa.md', 'imagenes/flujo-ramas-git.jpg'],
      },
      {
        id: 'c6',
        shortHash: 'f512a88',
        message: 'docs: añadir guía de citas, bibliografía APA 7 y fuentes.bib',
        author: 'Mateo Ruiz',
        branch: 'feat/referencias-apa',
        parentIds: ['c5'],
        timestamp: '2026-11-27 12:15',
        filesChanged: ['documentos/04-guia-citas-referencias.md', 'referencias/bibliografia-apa7.md', 'referencias/fuentes.bib'],
      },
      {
        id: 'c7',
        shortHash: 'g830c91',
        message: 'release: actualizar CHANGELOG.md, README.md y etiquetar v1.1',
        author: 'Ana López',
        branch: 'main',
        parentIds: ['c5', 'c6'],
        timestamp: '2026-11-28 18:25',
        filesChanged: ['CHANGELOG.md', 'README.md', 'documentos/02-herramientas-colaborativas.md'],
        tag: 'v1.1',
      },
      {
        id: 'c8',
        shortHash: 'h945d12',
        message: 'docs: ampliar protocolo de resolución de conflictos en herramientas colaborativas',
        author: 'Carlos Méndez',
        branch: 'feat/herramientas-colaborativas',
        parentIds: ['c5'],
        timestamp: '2026-11-29 15:45',
        filesChanged: ['documentos/02-herramientas-colaborativas.md'],
      },
    ],
    issues: [
      {
        id: 1,
        title: 'Sección: Presentación del manual y roles del grupo',
        section: 'Presentación',
        assignee: 'Lucía Torres',
        description: 'Redactar objetivos del manual, tabla de responsabilidades e incorporar fotografía del equipo en /imagenes.',
        column: 'done',
        linkedBranch: 'feat/presentacion',
        createdAt: '2026-11-20',
      },
      {
        id: 2,
        title: 'Sección: Normas de formato APA 7.ª edición',
        section: 'Formato APA',
        assignee: 'Ana López',
        description: 'Documentar márgenes, interlineado, fuentes válidas y los 5 niveles de encabezados en documentos/03-formato-apa.md.',
        column: 'done',
        linkedBranch: 'feat/formato-apa',
        createdAt: '2026-11-21',
      },
      {
        id: 3,
        title: 'Sección: Citas narrativas, parentéticas y archivo BibTeX',
        section: 'Referencias',
        assignee: 'Mateo Ruiz',
        description: 'Crear documentos/04-guia-citas-referencias.md y poblar /referencias/bibliografia-apa7.md y fuentes.bib.',
        column: 'done',
        linkedBranch: 'feat/referencias-apa',
        createdAt: '2026-11-23',
      },
      {
        id: 4,
        title: 'Sección: Herramientas colaborativas y resolución de conflictos',
        section: 'Herramientas colaborativas',
        assignee: 'Carlos Méndez',
        description: 'Documentar uso de Issues, tablero Kanban, ramas por estudiante y resolución de conflictos en PR #4.',
        column: 'in_review',
        linkedBranch: 'feat/herramientas-colaborativas',
        createdAt: '2026-11-26',
      },
      {
        id: 5,
        title: 'Diagramas visuales en /imagenes y plantilla de Issues',
        section: 'Estructura',
        assignee: 'Lucía Torres',
        description: 'Generar diagrama de flujo Git e incluirlo en el capítulo 2 y en /imagenes.',
        column: 'done',
        linkedBranch: 'feat/presentacion',
        createdAt: '2026-11-24',
      },
      {
        id: 6,
        title: 'Compilación final del manual en PDF y etiquetado v1.2',
        section: 'Entrega final',
        assignee: 'Ana López',
        description: 'Verificar fusión de PR #4, etiquetar versión final tras la revisión y exportar el manual completo en PDF.',
        column: 'in_progress',
        createdAt: '2026-11-29',
      },
    ],
    pullRequests: [
      {
        id: 1,
        title: 'PR #1: Redacción inicial de presentación y estructura base',
        description: 'Añade documentos/01-presentacion.md con objetivos del manual y tabla de integrantes.',
        sourceBranch: 'feat/presentacion',
        targetBranch: 'main',
        author: 'Lucía Torres',
        status: 'merged',
        createdAt: '2026-11-20 14:00',
        mergedAt: '2026-11-20 18:00',
        mergedBy: 'Ana López',
        linkedIssueId: 1,
        approvals: ['Ana López', 'Carlos Méndez'],
        comments: [
          {
            id: 'cm1',
            author: 'Ana López',
            body: 'Excelente estructura. Por favor verifica que el enlace a la imagen use la ruta relativa imagenes/trabajo-colaborativo.jpg.',
            timestamp: '2026-11-20 15:10',
            filePath: 'documentos/01-presentacion.md',
          },
          {
            id: 'cm2',
            author: 'Lucía Torres',
            body: 'Ruta verificada y tabla de roles actualizada. Listo para fusionar en main.',
            timestamp: '2026-11-20 16:45',
            filePath: 'documentos/01-presentacion.md',
          },
        ],
        conflicts: [],
      },
      {
        id: 2,
        title: 'PR #2: Capítulo completo de formato APA 7.ª edición',
        description: 'Incorpora especificaciones de página, sangría, tipografía y niveles de encabezados.',
        sourceBranch: 'feat/formato-apa',
        targetBranch: 'main',
        author: 'Ana López',
        status: 'merged',
        createdAt: '2026-11-24 12:00',
        mergedAt: '2026-11-25 14:30',
        mergedBy: 'Mateo Ruiz',
        linkedIssueId: 2,
        approvals: ['Mateo Ruiz'],
        comments: [
          {
            id: 'cm3',
            author: 'Mateo Ruiz',
            body: 'Revisé la tabla de márgenes e interlineado contra el manual oficial de la APA (7.ª ed.). Todo correcto.',
            timestamp: '2026-11-25 10:20',
            filePath: 'documentos/03-formato-apa.md',
          },
        ],
        conflicts: [],
      },
      {
        id: 3,
        title: 'PR #3: Guía de citas y carpeta /referencias',
        description: 'Agrega ejemplos de citas narrativas/parentéticas y los archivos bibliografia-apa7.md y fuentes.bib.',
        sourceBranch: 'feat/referencias-apa',
        targetBranch: 'main',
        author: 'Mateo Ruiz',
        status: 'merged',
        createdAt: '2026-11-27 13:00',
        mergedAt: '2026-11-28 18:15',
        mergedBy: 'Ana López',
        linkedIssueId: 3,
        approvals: ['Ana López', 'Lucía Torres'],
        comments: [
          {
            id: 'cm4',
            author: 'Lucía Torres',
            body: 'Comprobé que las 4 referencias en BibTeX coinciden con el listado en Markdown.',
            timestamp: '2026-11-28 11:00',
            filePath: 'referencias/fuentes.bib',
          },
        ],
        conflicts: [],
      },
      {
        id: 4,
        title: 'PR #4: Ampliación de herramientas colaborativas y resolución de conflictos',
        description: 'Actualiza la sección 2.2 con el procedimiento paso a paso para resolver conflictos simples en GitHub.',
        sourceBranch: 'feat/herramientas-colaborativas',
        targetBranch: 'main',
        author: 'Carlos Méndez',
        status: 'open',
        createdAt: '2026-11-29 16:00',
        linkedIssueId: 4,
        approvals: ['Lucía Torres'],
        comments: [
          {
            id: 'cm5',
            author: 'Ana López',
            body: 'Carlos, edité el mismo bloque en main al preparar la v1.1 y surgió un conflicto en documentos/02-herramientas-colaborativas.md. Resuélvelo eligiendo tu versión ampliada o combinando ambas.',
            timestamp: '2026-11-29 17:15',
            filePath: 'documentos/02-herramientas-colaborativas.md',
          },
          {
            id: 'cm6',
            author: 'Lucía Torres',
            body: 'El resto del capítulo y la referencia al diagrama de flujo se ven muy claros. Aprobado pendiente de resolver el conflicto.',
            timestamp: '2026-11-29 18:05',
            filePath: 'documentos/02-herramientas-colaborativas.md',
          },
        ],
        conflicts: [
          {
            id: 'conf-1',
            filePath: 'documentos/02-herramientas-colaborativas.md',
            contextBefore: '4. **Finalizado**: Cambios aprobados, sin conflictos y fusionados en la rama `main`.',
            oursLabel: 'main (Ana López)',
            oursContent: `## 2.2 Política de ramas y Pull Requests

> Regla de oro del equipo: la rama \`main\` siempre debe mantenerse estable y lista para exportarse a PDF. Todo aporte ingresa mediante revisión de pares en un Pull Request.

Los nombres de rama siguen la convención \`feat/nombre-seccion\` o \`fix/correccion-puntual\`. Cada PR requiere al menos una revisión constructiva comentada por otro estudiante antes de completar la fusión (*merge*).`,
            theirsLabel: 'feat/herramientas-colaborativas (Carlos Méndez)',
            theirsContent: `## 2.2 Política de ramas, revisión y resolución de conflictos

> Regla de oro del equipo: la rama \`main\` permanece protegida y lista para compilación en PDF; todo cambio se integra mediante Pull Request con verificación de estilo y resolución explícita de conflictos.

Cuando dos estudiantes editan el mismo párrafo en paralelo, Git señala las diferencias con marcadores de conflicto (\`<<<<<<<\`, \`=======\`, \`>>>>>>>\`). El autor del PR debe revisar ambas versiones, unificar la redacción final y documentar el acuerdo en los comentarios antes de fusionar.`,
            contextAfter: '',
            resolved: false,
            resolvedContent: '',
          },
        ],
      },
    ],
    tags: [
      {
        tag: 'v1.0',
        title: 'Versión inicial del manual y estructura base',
        commitId: 'c3',
        author: 'Ana López',
        date: '2026-11-20',
        notes: [
          'Estructura inicial (/documentos, /imagenes, /referencias) y README.md',
          'Redacción de documentos/01-presentacion.md y base APA 7',
        ],
      },
      {
        tag: 'v1.1',
        title: 'Inclusión de citas, diagramas y CHANGELOG',
        commitId: 'c7',
        author: 'Ana López',
        date: '2026-11-28',
        notes: [
          'Nuevo capítulo documentos/04-guia-citas-referencias.md',
          'Diagramas editoriales añadidos en /imagenes',
          'Documentación de cambios en CHANGELOG.md',
        ],
      },
    ],
  };
}
