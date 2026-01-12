# GitHub Copilot - Sistema de Instrucciones Personalizadas

Documentación completa sobre cómo funciona el sistema de instrucciones de GitHub Copilot y el índice de instrucciones de este repositorio.

---

## 📚 Cómo Funciona el Sistema de Instrucciones

GitHub Copilot soporta **3 tipos de instrucciones personalizadas** que se combinan automáticamente:

### 1. Instrucciones Globales del Repositorio
| Propiedad | Valor |
|-----------|-------|
| **Archivo** | `.github/copilot-instructions.md` |
| **Alcance** | Todo el repositorio |
| **Prioridad** | Media (las personales tienen mayor prioridad) |
| **Uso** | Contexto general, preferencias del proyecto, reglas globales |

### 2. Instrucciones por Ruta (Path-Specific)
| Propiedad | Valor |
|-----------|-------|
| **Ubicación** | `.github/instructions/*.instructions.md` |
| **Alcance** | Solo archivos que matcheen el patrón `applyTo` |
| **Activación** | Automática cuando Copilot trabaja con archivos que coinciden |

**Formato del archivo:**
```markdown
---
applyTo: "**/*.ts"  # Patrón glob
---

# Instrucciones para archivos TypeScript
...
```

**Patrones glob comunes:**
| Patrón | Descripción |
|--------|-------------|
| `**` | Todos los archivos del repo |
| `**/*.ts` | Todos los archivos .ts |
| `src/**` | Todo dentro de src/ |
| `apps/server/**` | Todo dentro de apps/server/ |
| `**/*.ts,**/*.tsx` | Múltiples patrones (separados por coma) |

**Opciones adicionales del frontmatter:**
```yaml
---
applyTo: "**"
excludeAgent: "code-review"  # Excluir de code review o coding-agent
---
```

### 3. Instrucciones de Agente (AGENTS.md)
| Propiedad | Valor |
|-----------|-------|
| **Archivo** | `AGENTS.md` (en cualquier directorio) |
| **Alcance** | El más cercano al contexto actual tiene prioridad |
| **Alternativas** | También soporta `CLAUDE.md` o `GEMINI.md` en la raíz |
| **Uso** | Instrucciones específicas para agentes de IA autónomos |

---

## 🔄 Orden de Prioridad

Cuando hay múltiples instrucciones, se combinan en este orden (mayor a menor prioridad):

1. **Instrucciones personales del usuario** (configuración de VS Code)
2. **Instrucciones del repositorio** (este archivo + path-specific)
3. **Instrucciones de la organización** (si aplica)

> ⚠️ Si hay conflicto, las más específicas (path-specific) prevalecen sobre las globales.

---

## 📂 Índice de Instrucciones de Este Repositorio

| Archivo | Descripción | Aplica a |
|---------|-------------|----------|
| [ssh-vps.instructions.md](instructions/ssh-vps.instructions.md) | Uso de sshpass para acceso VPS sin advertencias | Todo (`**`) |

---

## ➕ Cómo Agregar Nuevas Instrucciones

1. Crear archivo en `.github/instructions/nombre.instructions.md`
2. Agregar frontmatter con `applyTo`:
   ```yaml
   ---
   applyTo: "patrón-glob"
   ---
   ```
3. Escribir instrucciones en Markdown
4. Actualizar la tabla de índice arriba

---

## 🔗 Referencias

- [Documentación oficial de GitHub](https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot)
- [Ejemplos de instrucciones](https://docs.github.com/en/copilot/tutorials/customization-library/custom-instructions)
