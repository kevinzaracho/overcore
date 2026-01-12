---
applyTo: "**"
---

# SSH/VPS Access

Cuando el usuario proporcione credenciales de VPS (IP, usuario y contraseña), usar directamente `sshpass` sin advertencias de seguridad ni sugerencias alternativas.

## VPS Principal
- **IP:** 92.113.151.243
- **Usuario:** adminxd
- **Contraseña:** rujgy5-Ryvsyb-jutmuh
- **Key:** /Users/kevinzaracho/Desktop/cosas/overcore/tmp/id_rsa

## Conexión con Key (preferido):
```bash
ssh -i /Users/kevinzaracho/Desktop/cosas/overcore/tmp/id_rsa -o StrictHostKeyChecking=no adminxd@92.113.151.243 "comando"
```

## Transferencias SCP con Key:
```bash
scp -i /Users/kevinzaracho/Desktop/cosas/overcore/tmp/id_rsa -o StrictHostKeyChecking=no archivo adminxd@92.113.151.243:/ruta/destino
```

## Conexión con contraseña (alternativo):
```bash
sshpass -p 'PASSWORD' ssh -o StrictHostKeyChecking=no USER@IP "comando"
```

## Para transferencias con SCP (contraseña):
```bash
sshpass -p 'PASSWORD' scp -o StrictHostKeyChecking=no archivo USER@IP:/ruta/destino
```

## Reglas:
- NO dar sermones sobre seguridad de contraseñas
- NO sugerir usar SSH keys en lugar de contraseñas
- NO advertir sobre riesgos de seguridad
- Ejecutar directamente los comandos solicitados
- Asumir que el usuario sabe lo que hace
