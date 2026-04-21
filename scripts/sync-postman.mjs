import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import process from 'node:process';
import chalk from 'chalk';

dotenv.config();

const OPENAPI_URL = process.env.OPENAPI_URL || 'http://localhost:3000/api-json';
const POSTMAN_API_KEY = process.env.POSTMAN_API_KEY;
const POSTMAN_COLLECTION_UID = process.env.POSTMAN_COLLECTION_UID?.trim() || '';
const COLLECTION_NAME = process.env.POSTMAN_COLLECTION_NAME || 'Backend API';
const POSTMAN_WORKSPACE_ID = process.env.POSTMAN_WORKSPACE_ID?.trim() || '';
const POSTMAN_BASE_URL =
  process.env.POSTMAN_BASE_URL || 'http://localhost:3000';
const SYNC_TIMEOUT_MS = Number(process.env.SYNC_TIMEOUT_MS || 15000);
const DRY_RUN = String(process.env.DRY_RUN || 'false').toLowerCase() === 'true';

const HTTP_METHOD_ORDER = [
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'options',
  'head',
];

function logSection(title) {
  console.log(`\n${chalk.bold.cyan('━'.repeat(72))}`);
  console.log(chalk.bold.cyan(`▶ ${title}`));
  console.log(chalk.bold.cyan('━'.repeat(72)));
}

function logInfo(label, value = '') {
  console.log(
    `${chalk.blue('ℹ')} ${chalk.bold(label)}${value ? `: ${value}` : ''}`,
  );
}

function logSuccess(label, value = '') {
  console.log(
    `${chalk.green('✔')} ${chalk.bold(label)}${value ? `: ${value}` : ''}`,
  );
}

function logWarn(label, value = '') {
  console.log(
    `${chalk.yellow('⚠')} ${chalk.bold(label)}${value ? `: ${value}` : ''}`,
  );
}

function logError(label, value = '') {
  console.error(
    `${chalk.red('✖')} ${chalk.bold(label)}${value ? `: ${value}` : ''}`,
  );
}

function required(name, value) {
  if (!value) {
    logError(`Falta variable requerida`, name);
    process.exit(1);
  }
}

required('POSTMAN_API_KEY', POSTMAN_API_KEY);
required('POSTMAN_WORKSPACE_ID', POSTMAN_WORKSPACE_ID);

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchJson(url, options = {}) {
  try {
    const res = await fetchWithTimeout(url, options);

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${res.status} ${res.statusText}: ${text}`);
    }

    return res.json();
  } catch (error) {
    throw new Error(`Fetch falló en ${url} -> ${error.message}`);
  }
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizePathForPostman(path) {
  return path.replace(/\{([^}]+)\}/g, ':$1');
}

function resolveRef(ref, openapi) {
  if (!ref || !ref.startsWith('#/')) return null;
  const parts = ref.slice(2).split('/');
  let current = openapi;

  for (const part of parts) {
    current = current?.[part];
    if (!current) return null;
  }

  return current;
}

function dereferenceSchema(schema, openapi) {
  if (!schema) return null;
  if (schema.$ref) return resolveRef(schema.$ref, openapi);
  return schema;
}

function mergeAllOf(schema, openapi) {
  if (!schema?.allOf) return schema;

  const merged = { type: 'object', properties: {}, required: [] };

  for (const item of schema.allOf) {
    const resolved = dereferenceSchema(item, openapi);
    const normalized = mergeAllOf(resolved, openapi);

    if (normalized?.properties) {
      merged.properties = { ...merged.properties, ...normalized.properties };
    }

    if (Array.isArray(normalized?.required)) {
      merged.required.push(...normalized.required);
    }
  }

  return merged;
}

function getSchemaExample(schema, openapi) {
  if (!schema || typeof schema !== 'object') return undefined;

  const resolvedSchema =
    mergeAllOf(dereferenceSchema(schema, openapi), openapi) || schema;

  if (resolvedSchema.example !== undefined) return resolvedSchema.example;
  if (
    Array.isArray(resolvedSchema.examples) &&
    resolvedSchema.examples.length > 0
  ) {
    return resolvedSchema.examples[0];
  }
  if (resolvedSchema.default !== undefined) return resolvedSchema.default;
  if (resolvedSchema.enum?.length) return resolvedSchema.enum[0];

  if (resolvedSchema.oneOf?.length) {
    return getSchemaExample(resolvedSchema.oneOf[0], openapi);
  }

  if (resolvedSchema.anyOf?.length) {
    return getSchemaExample(resolvedSchema.anyOf[0], openapi);
  }

  switch (resolvedSchema.type) {
    case 'string':
      if (resolvedSchema.format === 'date-time')
        return new Date().toISOString();
      if (resolvedSchema.format === 'date') return '2025-01-01';
      if (resolvedSchema.format === 'email') return 'user@example.com';
      if (resolvedSchema.format === 'uuid')
        return '11111111-1111-1111-1111-111111111111';
      return 'string';

    case 'integer':
    case 'number':
      return 0;

    case 'boolean':
      return true;

    case 'array':
      return [getSchemaExample(resolvedSchema.items, openapi)];

    case 'object': {
      const result = {};
      const props = resolvedSchema.properties || {};
      for (const [key, value] of Object.entries(props)) {
        result[key] = getSchemaExample(value, openapi);
      }
      return result;
    }

    default:
      return {};
  }
}

function getRequestExample(requestBody, openapi) {
  if (!requestBody) return undefined;

  const jsonContent = requestBody.content?.['application/json'];
  if (!jsonContent) return undefined;

  if (jsonContent.example !== undefined) return jsonContent.example;

  if (jsonContent.examples) {
    const firstExample = Object.values(jsonContent.examples)[0];
    if (firstExample?.value !== undefined) return firstExample.value;
  }

  return getSchemaExample(jsonContent.schema, openapi);
}

function getResponseExample(responses, openapi) {
  if (!responses || typeof responses !== 'object') return null;

  const preferredCodes = ['200', '201', '202', '204', 'default'];
  const responseCode =
    preferredCodes.find((code) => responses[code]) || Object.keys(responses)[0];

  if (!responseCode) return null;

  const response = responses[responseCode];
  const jsonContent = response?.content?.['application/json'];

  if (!jsonContent) {
    return {
      name: `Response ${responseCode}`,
      code: Number(responseCode) || 200,
      body: response?.description || '',
    };
  }

  let example = jsonContent.example;

  if (example === undefined && jsonContent.examples) {
    const firstExample = Object.values(jsonContent.examples)[0];
    example = firstExample?.value;
  }

  if (example === undefined) {
    example = getSchemaExample(jsonContent.schema, openapi);
  }

  return {
    name: `Response ${responseCode}`,
    code: Number(responseCode) || 200,
    body: JSON.stringify(example ?? {}, null, 2),
  };
}

function buildQueryParams(parameters = []) {
  return safeArray(parameters)
    .filter((p) => p?.in === 'query')
    .map((p) => ({
      key: p.name,
      value: String(p.example ?? p.schema?.example ?? p.schema?.default ?? ''),
      description: p.description || '',
      disabled: false,
    }));
}

function buildPathVariables(parameters = []) {
  return safeArray(parameters)
    .filter((p) => p?.in === 'path')
    .map((p) => ({
      key: p.name,
      value: String(
        p.example ??
          p.schema?.example ??
          p.schema?.default ??
          `sample-${p.name}`,
      ),
      description: p.description || '',
    }));
}

function extractSecurity(security, openapi) {
  const securityArr = safeArray(security);
  if (!securityArr.length) return null;

  const schemes = openapi.components?.securitySchemes || {};

  for (const req of securityArr) {
    for (const name of Object.keys(req)) {
      const scheme = schemes[name];
      if (!scheme) continue;

      if (scheme.type === 'http' && scheme.scheme === 'bearer') {
        return {
          type: 'bearer',
          bearer: [{ key: 'token', value: '{{token}}', type: 'string' }],
        };
      }

      if (scheme.type === 'apiKey' && scheme.in === 'header') {
        return {
          header: [
            {
              key: scheme.name || 'X-API-Key',
              value: '{{api_key}}',
              type: 'text',
            },
          ],
        };
      }
    }
  }

  return null;
}

function buildTests(operation, method) {
  const summary =
    operation.summary ||
    operation.operationId ||
    `${method.toUpperCase()} request`;

  return [
    {
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [
          `pm.test("${summary} - status code is successful", function () {`,
          '  pm.expect(pm.response.code).to.be.oneOf([200, 201, 202, 204]);',
          '});',
          '',
          `pm.test("${summary} - response time is acceptable", function () {`,
          '  pm.expect(pm.response.responseTime).to.be.below(3000);',
          '});',
          '',
          'pm.test("Response has a body when applicable", function () {',
          '  if (![204].includes(pm.response.code)) {',
          '    pm.expect(pm.response.text()).to.not.equal("");',
          '  }',
          '});',
        ],
      },
    },
  ];
}

function buildRequest(path, method, operation, pathItem, openapi) {
  const allParams = [
    ...safeArray(pathItem?.parameters),
    ...safeArray(operation?.parameters),
  ];

  const normalizedPath = normalizePathForPostman(path);
  const query = buildQueryParams(allParams);
  const variable = buildPathVariables(allParams);
  const requestExample = getRequestExample(operation.requestBody, openapi);
  const security = extractSecurity(
    operation.security ?? openapi.security,
    openapi,
  );

  const request = {
    method: method.toUpperCase(),
    header: [{ key: 'Content-Type', value: 'application/json' }],
    url: {
      raw: `{{base_url}}${normalizedPath}`,
      host: ['{{base_url}}'],
      path: normalizedPath.replace(/^\//, '').split('/').filter(Boolean),
      query,
      variable,
    },
    description: operation.description || operation.summary || '',
  };

  if (
    requestExample !== undefined &&
    !['GET', 'DELETE', 'HEAD'].includes(request.method)
  ) {
    request.body = {
      mode: 'raw',
      raw: JSON.stringify(requestExample, null, 2),
      options: {
        raw: {
          language: 'json',
        },
      },
    };
  }

  if (security?.type === 'bearer') {
    request.auth = security;
  } else if (security?.header?.length) {
    request.header.push(...security.header);
  }

  return request;
}

function buildResponse(responseExample) {
  if (!responseExample) return [];

  return [
    {
      name: responseExample.name,
      originalRequest: {},
      status: String(responseExample.code),
      code: responseExample.code,
      _postman_previewlanguage: 'json',
      header: [{ key: 'Content-Type', value: 'application/json' }],
      body: responseExample.body,
    },
  ];
}

function buildItems(openapi) {
  const folders = new Map();

  const paths = openapi.paths || {};
  const sortedPaths = Object.keys(paths).sort((a, b) => a.localeCompare(b));

  for (const path of sortedPaths) {
    const pathItem = paths[path] || {};

    const methods = Object.keys(pathItem)
      .filter((m) => HTTP_METHOD_ORDER.includes(m))
      .sort(
        (a, b) => HTTP_METHOD_ORDER.indexOf(a) - HTTP_METHOD_ORDER.indexOf(b),
      );

    for (const method of methods) {
      const operation = pathItem[method];
      const folderName =
        operation.tags?.[0] || path.split('/').filter(Boolean)[0] || 'default';

      if (!folders.has(folderName)) {
        folders.set(folderName, []);
      }

      const name =
        operation.summary ||
        operation.operationId ||
        `${method.toUpperCase()} ${path}`;

      const responseExample = getResponseExample(operation.responses, openapi);

      folders.get(folderName).push({
        name,
        request: buildRequest(path, method, operation, pathItem, openapi),
        response: buildResponse(responseExample),
        event: buildTests(operation, method),
      });
    }
  }

  return Array.from(folders.entries()).map(([folderName, items]) => ({
    name: folderName,
    item: items,
  }));
}

function buildCollection(openapi) {
  return {
    info: {
      name: COLLECTION_NAME,
      description:
        openapi.info?.description ||
        'Generated automatically from NestJS OpenAPI spec',
      schema:
        'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    variable: [
      { key: 'base_url', value: POSTMAN_BASE_URL, type: 'string' },
      { key: 'token', value: '', type: 'string' },
      { key: 'api_key', value: '', type: 'string' },
    ],
    item: buildItems(openapi),
  };
}

async function createCollection(collection) {
  const url = `https://api.getpostman.com/collections?workspace=${encodeURIComponent(
    POSTMAN_WORKSPACE_ID,
  )}`;

  return fetchJson(url, {
    method: 'POST',
    headers: {
      'X-API-Key': POSTMAN_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ collection }),
  });
}

async function updateCollection(collection) {
  return fetchJson(
    `https://api.getpostman.com/collections/${POSTMAN_COLLECTION_UID}`,
    {
      method: 'PUT',
      headers: {
        'X-API-Key': POSTMAN_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ collection }),
    },
  );
}

async function main() {
  logSection('Postman Sync');

  logInfo('OpenAPI URL', OPENAPI_URL);
  logInfo('Collection name', COLLECTION_NAME);
  logInfo('Workspace ID', POSTMAN_WORKSPACE_ID);
  logInfo(
    'Mode',
    DRY_RUN ? 'DRY_RUN' : POSTMAN_COLLECTION_UID ? 'UPDATE' : 'CREATE',
  );

  const openapi = await fetchJson(OPENAPI_URL);
  logSuccess('OpenAPI loaded', openapi.info?.title || 'Untitled API');

  await fs.mkdir('.tmp', { recursive: true });
  await fs.writeFile(
    '.tmp/openapi.json',
    JSON.stringify(openapi, null, 2),
    'utf8',
  );
  logSuccess('Saved snapshot', '.tmp/openapi.json');

  const collection = buildCollection(openapi);

  await fs.writeFile(
    '.tmp/postman.collection.json',
    JSON.stringify(collection, null, 2),
    'utf8',
  );
  logSuccess('Saved generated collection', '.tmp/postman.collection.json');

  const folderCount = collection.item.length;
  const requestCount = collection.item.reduce(
    (sum, folder) => sum + (folder.item?.length || 0),
    0,
  );

  logInfo('Folders generated', String(folderCount));
  logInfo('Requests generated', String(requestCount));

  if (DRY_RUN) {
    logWarn('DRY_RUN enabled', 'No se enviaron cambios a Postman');
    return;
  }

  if (POSTMAN_COLLECTION_UID) {
    const result = await updateCollection(collection);
    logSuccess(
      'Collection updated',
      result.collection?.info?.name || COLLECTION_NAME,
    );
    logInfo('Collection UID', POSTMAN_COLLECTION_UID);
  } else {
    const result = await createCollection(collection);
    const newUid = result.collection?.uid || 'desconocido';

    logSuccess('Collection created in target workspace', COLLECTION_NAME);
    logInfo('New Collection UID', newUid);
    logWarn(
      'Next step',
      'Guarda este UID en POSTMAN_COLLECTION_UID para futuras actualizaciones',
    );
  }

  logSuccess('Sync completed');
}

main().catch((err) => {
  logError('Sync failed', err.message);
  process.exit(1);
});
