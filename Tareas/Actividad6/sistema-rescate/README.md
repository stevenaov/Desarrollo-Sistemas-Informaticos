# Sistema de Rescate y Adopción Animal — Diseño Adaptable (Actividad #6)

Integración del **UI Kit en CSS3 puro** creado en la Actividad #5 (`../../Actividad5/ui-kit/style.css`) con las tres páginas semánticas HTML5 desarrolladas en la Unidad 2 (`index.html`, `reportar.html` y `rescates.html`), sumando una hoja de layout adaptable (`assets/css/layout.css`) basada en **Flexbox**, **CSS Grid** y **Media Queries**.

## Estructura

```text
Tareas/Actividad6/sistema-rescate/
├── assets/
│   ├── css/
│   │   └── layout.css    # Layout responsivo (Flexbox, Grid y Media Queries)
│   └── img/
│       └── logo.svg      # Logo de huella del refugio
├── index.html            # Dashboard con resumen KPI y casos prioritarios
├── reportar.html         # Formulario validado en rejilla adaptable
├── rescates.html         # Tabla estilizada que se apila en tarjetas en móvil
└── README.md             # Documentación rápida
```

## Puntos de ruptura (breakpoints)

- **Escritorio (`>= 1024px`):** navegación horizontal fija, rejilla de 3 columnas para indicadores, 2 columnas en paneles y formulario, y tabla completa dentro de tarjeta.
- **Tablet (`768px – 1023px`):** rejilla de 2 columnas para indicadores, paneles secundarios apilados y celdas compactas.
- **Móvil (`< 768px`):** navegación vertical a todo ancho, formulario en una columna con controles táctiles (`min-height: 44px`) y tabla transformada en tarjetas apiladas con `data-label` + `::before` para eliminar el desplazamiento horizontal (`overflow-x`).

## Rama Git utilizada

- Desarrollo en `feature/responsive-layout` (a partir de `develop` con `feature/ui-kit` integrado).
