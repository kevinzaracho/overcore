---
sidebar_position: 2
sidebar_label: "Card"
---

# Card

Contenedor con bordes redondeados, sombra opcional y múltiples secciones.

## Props disponibles

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `shadow` | string | `"sm"` | Nivel de sombra: xs, sm, md, lg, xl |
| `radius` | string | `"md"` | Radio de borde |
| `padding` | string | `"lg"` | Padding interno |
| `withBorder` | boolean | `false` | Muestra borde |

## Secciones

El Card puede contener secciones especiales:

- **Card.Section**: Sección que ignora el padding del card
- Con imágenes, se extiende hasta los bordes

## Variaciones comunes

### Card simple

Solo texto y acciones, sin imagen.

### Card con imagen

Imagen en la parte superior usando Card.Section.

### Card interactivo

Con `component="a"` o como botón para hacerlo clickeable.

:::info
El Card se adapta automáticamente al color scheme (light/dark).
:::
