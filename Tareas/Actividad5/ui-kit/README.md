# UI Kit — Sistema de Control de Rescate y Adopción Animal

Biblioteca base de componentes visuales desarrollada en **CSS3 puro** (sin frameworks) para la **Actividad #5** de la asignatura *Desarrollo de Sistemas Informáticos* (UTM, 5to Semestre).

## Estructura

```text
Tareas/Actividad5/ui-kit/
├── assets/
│   └── img/
│       └── logo.svg      # Huella del refugio (reutilizada de la Unidad 2)
├── index.html            # Página de demostración de todos los componentes
├── style.css             # Tokens (:root) y clases reutilizables del UI Kit
└── README.md             # Guía rápida de uso
```

## Cómo vincular la hoja de estilos

```html
<link rel="stylesheet" href="style.css">
```

En páginas ubicadas en otra subcarpeta (como `Tareas/Actividad6/sistema-rescate/`), se importa mediante ruta relativa sin duplicar código:

```html
<link rel="stylesheet" href="../../Actividad5/ui-kit/style.css">
```

## Variables CSS principales (`:root`)

| Variable | Valor | Uso |
| :--- | :--- | :--- |
| `--color-primario` | `#1f6f54` | Encabezado, acciones principales y enlaces |
| `--color-secundario` | `#3b556e` | Acciones secundarias y etiquetas neutras |
| `--color-exito` | `#1e7447` | Urgencia baja, estado *Adoptado* y confirmaciones |
| `--color-advertencia` | `#945604` | Urgencia media, *En Tratamiento* y advertencias |
| `--color-error` | `#b32626` | Urgencia alta, botón de peligro y estado *Reportado* |
| `--color-info` | `#1b5c85` | Estado *Rescatado* y avisos informativos |

## Clases disponibles

- **Botones:** `.btn` combinado con `.btn-primario`, `.btn-secundario`, `.btn-peligro` o `.btn-contorno` (incluyen `:hover`, `:focus`, `:active` y `:disabled`).
- **Formularios:** `.grupo-fieldset`, `.grupo-campo`, `.campo-etiqueta`, `.campo-control` (`input`, `select`, `textarea`), `.campo-ayuda`, `.opciones-radio` y `.opcion-radio`.
- **Tarjetas:** `.card` (opcional `.card-interactiva` o `.card-kpi`), `.card-encabezado`, `.card-cuerpo`, `.card-lista-datos` y `.card-pie`.
- **Badges:** `.badge` con `.badge-alta`, `.badge-media`, `.badge-baja`, `.badge-info` o `.badge-neutro`.
- **Alertas:** `.alerta` con `.alerta-error`, `.alerta-advertencia`, `.alerta-info` o `.alerta-exito`.
- **Tablas:** `.tabla-envoltura` y `.tabla`.

## Rama Git utilizada

- Desarrollo en `feature/ui-kit` y fusión hacia `develop`.
