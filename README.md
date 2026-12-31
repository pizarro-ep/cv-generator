# CV Dinámico (`cv-generador`)

Aplicación web 100 % client-side (sin backend) para editar, previsualizar en formato A4, paginar automáticamente y exportar a PDF mediante impresión (`window.print()`) un currículum vitae con cuatro plantillas intercambiables.

## Características principales

- **Editor en tiempo real por pestañas:** Personal, Diseño, Experiencia, Estudios (educación y certificaciones) y Skills (tecnologías, software y idiomas), con acordeones, reordenamiento (`↑`/`↓`) y eliminación de ítems.
- **4 diseños de CV:** Clásico (`classic`), Ejecutivo (`executive`), Minimalista (`minimal`) y Moderno (`modern`), con paletas predefinidas y selectores de color (`primary`, `surface`, `text`, `accent`).
- **Foto de perfil local:** Carga de imagen en base64 vía `FileReader` sin subir archivos a un servidor.
- **Paginación A4 automática:** Medición de bloques en un contenedor oculto (`measure-box`) con soporte de encabezados de continuación `(cont.)` y pie geométrico SVG.
- **Persistencia y portabilidad:** Guardado automático con *debounce* en `localStorage` (`cv_dinamico_vue_v4`), además de exportar e importar datos en formato JSON.
- **Exportación a PDF:** Optimizado para `@media print` en tamaño A4 vertical (`210mm x 297mm`) sin márgenes de navegador.

## Estructura del proyecto

```text
cv-generador/
├── assets/
│   ├── css/
│   │   └── all.css              # Estilos de Font Awesome (locales)
│   ├── js/
│   │   ├── fontawesome/
│   │   │   ├── all.js
│   │   │   └── all.min.js
│   │   ├── 3.4.17.js            # Tailwind CSS (bundle local)
│   │   └── vue.global.prod.js   # Vue 3 (build de producción local)
├── css/
│   └── styles.css               # Estilos base, temas, paginación y @media print
├── js/
│   └── app.js                   # Estado reactivo, paginación A4, JSON y localStorage
└── index.html                   # Interfaz del editor, toolbar y vista previa multipágina