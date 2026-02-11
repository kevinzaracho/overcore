---
sidebar_position: 1
sidebar_label: "Button"
---

# Button

El componente Button es uno de los más versátiles de Overcore.

## Props disponibles

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `variant` | string | `"filled"` | Estilo visual del botón |
| `color` | string | `"blue"` | Color del tema |
| `size` | string | `"sm"` | Tamaño: xs, sm, md, lg, xl |
| `radius` | string | `"sm"` | Radio de borde |
| `loading` | boolean | `false` | Muestra spinner de carga |
| `disabled` | boolean | `false` | Deshabilita el botón |

## Variantes

### Filled (default)

Botón sólido con el color de fondo completo.

### Light

Fondo suave con el color como acento.

### Outline

Solo borde, sin fondo.

### Subtle

Sin borde ni fondo, solo texto coloreado.

### Transparent

Completamente transparente.

## Personalización

Puedes customizar cualquier aspecto desde el Editor de Temas:

1. Navega a **Componentes → Button**
2. Ajusta los controles según necesites
3. Los cambios se reflejan en tiempo real

:::tip
Usa la variante `light` para acciones secundarias y `filled` para la acción principal.
:::
