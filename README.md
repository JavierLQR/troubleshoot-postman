# Postman Collection - Flujo de Generación

## ¿Cómo se crean los endpoints?

### 1. Fuente de Verdad: OpenAPI (Swagger)

```
NestJS Controllers + Swagger Decorators → OpenAPI Spec → Postman Collection
```

### 2. Generación Automática

```bash
# Paso 1: Ejecutar el servidor NestJS
npm run start:dev

# Paso 2: Descargar OpenAPI spec
curl http://localhost:4000/api-json > openapi.json

# Paso 3: Generar Postman collection
npx openapi-to-postmanv2 -s openapi.json -o collection.json
```

### 3. Script de Sync (Automatizado)

```bash
# Usar el script proporcionado
node scripts/sync-postman.mjs
```

El script:

1. Lee `openapi.json` del servidor
2. Convierte a formato Postman v2.1
3. Agrega variables de entorno `{{baseUrl}}`
4. Sube a Postman Cloud (si hay API key)

---

## Flujo de Trabajo Recomendado

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Backend   │────▶│  OpenAPI    │────▶│   Postman   │
│   Changes   │     │   (auto)    │     │  (auto)     │
└─────────────┘     └─────────────┘     └─────────────┘
       │                                    │
       │ Manual                            │ Manual
       ▼                                    ▼
┌─────────────┐                    ┌─────────────┐
│   Tests     │                    │   Review    │
│   E2E       │                    │   Examples  │
└─────────────┘                    └─────────────┘
```

### Pasos Detallados:

**1. Cambio en Backend**

```typescript
// Agregar nuevo endpoint
@Post('login')
@ApiResponse({ status: 200, type: LoginResponseDto })
login(@Body() dto: LoginDto) {}
```

**2. Regenerar OpenAPI**

```bash
npm run build
node generate-openapi.js  # Exporta openapi.json
```

**3. Validar Cambios**

```bash
# Ver diff de OpenAPI
git diff openapi.json

# Detectar breaking changes
npx oasdiff changelog openapi-base.json openapi.json
```

**4. Generar Postman**

```bash
node scripts/sync-postman.mjs
```

**5. Verificar en Postman**

- Abrir Postman → Collections → MCP-NestJS-API
- Validar nuevo endpoint aparece
- Probar con "Send"

---

## Estructura del Collection

```
MCP-NestJS-API
├── Auth/
│   ├── POST /auth/login
│   ├── POST /auth/register
│   └── POST /auth/refresh
├── Users/
│   ├── GET  /users
│   ├── POST /users
│   └── GET  /users/:id
├── Plans/
│   └── ...
└── Environments/
    └── Development (baseUrl: http://localhost:4000/api)
```

---

## Variables de Entorno

| Variable    | Valor Local                 | Valor Prod                      |
| ----------- | --------------------------- | ------------------------------- |
| `baseUrl`   | `http://localhost:4000/api` | `https://api.tudominio.com/api` |
| `authToken` | (login response)            | (login response)                |

**Uso:**

```
GET {{baseUrl}}/users
Authorization: Bearer {{authToken}}
```

---

## Testing Automático en CI

```yaml
# .github/workflows/postman-tests.yml
- name: Run Postman tests
  run: |
    npm run start:dev &
    sleep 5
    npx newman run postman/collection.json \
      -e postman/environment.json
```

---

## Comandos Rápidos

```bash
# Full sync manual
npm run openapi:export && npm run postman:sync

# Solo generar desde OpenAPI
npx openapi-to-postmanv2 -s openapi.json -o postman/collection.json

# Importar a Postman (manual)
# Postman App → Import → Upload Files → collection.json
```
