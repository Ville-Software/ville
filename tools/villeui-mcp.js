#!/usr/bin/env node
"use strict";
/**
 * tools/villeui-mcp.js — `@villeui/core/mcp` (`villeui-mcp`)
 *
 * Zero-dependency Model Context Protocol (MCP) JSON-RPC 2.0 stdio server exposing
 * live, deterministic Ville UI v1.0.0 (`Guadalupe`) design intelligence directly
 * from `@villeui/core` artifacts:
 *   - 260 Path B classes (`dist/esm/manifest.json` + live source JSDoc/properties/events/members)
 *   - Canonical design tokens & 2-tier theme foundry (`DESIGN_TOKENS.json`)
 *   - Calibrated Qooxdoo v7.9 migration map (`llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json`)
 *   - 3-Layer Origins Lineage lockfile (`ville-origins.lock.json`)
 *   - Backend Shapes contracts (`STRAT-CORE-15` / `llms/backend-integration.md`)
 *   - W3C Baseline 2025/2026 standards manifest (`tools/baseline-features.json`)
 *
 * Usage:
 *   npx villeui-mcp
 *   node tools/villeui-mcp.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PROTOCOL_VERSION = "2024-11-05";

function safeReadText(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf8");
}

function safeReadJson(relPath) {
  const txt = safeReadText(relPath);
  if (!txt) return null;
  try {
    return JSON.parse(txt);
  } catch (_) {
    return null;
  }
}

function extractBalancedSection(src, sectionName) {
  const re = new RegExp(`\\b${sectionName}\\s*:\\s*\\{`);
  const m = re.exec(src);
  if (!m) return null;
  const start = m.index + m[0].length - 1;
  let depth = 0;
  let inStr = null;
  let inLine = false;
  let inBlock = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    const nxt = src[i + 1] || "";
    if (inLine) {
      if (ch === "\n") inLine = false;
      continue;
    }
    if (inBlock) {
      if (ch === "*" && nxt === "/") {
        inBlock = false;
        i++;
      }
      continue;
    }
    if (inStr) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "/" && nxt === "/") {
      inLine = true;
      i++;
      continue;
    }
    if (ch === "/" && nxt === "*") {
      inBlock = true;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return src.slice(start + 1, i);
    }
  }
  return null;
}

function extractTopLevelKeys(blockBody) {
  if (!blockBody) return [];
  const keys = [];
  let depth = 0;
  let inStr = null;
  let inLine = false;
  let inBlock = false;
  let tokenStart = -1;

  for (let i = 0; i < blockBody.length; i++) {
    const ch = blockBody[i];
    const nxt = blockBody[i + 1] || "";
    if (inLine) {
      if (ch === "\n") inLine = false;
      continue;
    }
    if (inBlock) {
      if (ch === "*" && nxt === "/") {
        inBlock = false;
        i++;
      }
      continue;
    }
    if (inStr) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "/" && nxt === "/") {
      inLine = true;
      i++;
      continue;
    }
    if (ch === "/" && nxt === "*") {
      inBlock = true;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      if (depth === 0 && tokenStart === -1) {
        const end = blockBody.indexOf(ch, i + 1);
        if (end !== -1) {
          const after = blockBody.slice(end + 1).match(/^\s*[:(]/);
          if (after) keys.push(blockBody.slice(i + 1, end));
        }
      }
      inStr = ch;
      continue;
    }
    if (ch === "{" || ch === "(" || ch === "[") {
      if (depth === 0 && tokenStart !== -1 && ch === "(") {
        const name = blockBody.slice(tokenStart, i).trim().replace(/^async\s+/, "");
        if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name)) keys.push(name);
      }
      tokenStart = -1;
      depth++;
      continue;
    }
    if (ch === "}" || ch === ")" || ch === "]") {
      depth = Math.max(0, depth - 1);
      tokenStart = -1;
      continue;
    }
    if (depth === 0) {
      if (ch === ":") {
        if (tokenStart !== -1) {
          const name = blockBody.slice(tokenStart, i).trim();
          if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name)) keys.push(name);
        }
        tokenStart = -1;
      } else if (ch === "," || ch === ";" || ch === "\n") {
        tokenStart = -1;
      } else if (tokenStart === -1 && !/\s/.test(ch)) {
        tokenStart = i;
      }
    }
  }
  return Array.from(new Set(keys));
}

function inspectClassSource(className, relMod) {
  const srcPath = path.join(ROOT, "source/class/ville", relMod);
  if (!fs.existsSync(srcPath)) return null;
  const src = fs.readFileSync(srcPath, "utf8");

  const docMatch = src.match(/^\s*\/\*\*([\s\S]*?)\*\//);
  const summary = docMatch
    ? docMatch[1]
        .split("\n")
        .map((l) => l.replace(/^\s*\*\s?/, ""))
        .filter((l) => !l.trim().startsWith("@ignore"))
        .join("\n")
        .trim()
    : "";

  const extendMatch = src.match(/\bextend\s*:\s*([a-zA-Z0-9_$.]+)/);
  const typeMatch = src.match(/\btype\s*:\s*["']([^"']+)["']/);
  const includeMatch = src.match(/\binclude\s*:\s*\[([^\]]+)\]/);
  const implementMatch = src.match(/\bimplement\s*:\s*\[([^\]]+)\]/);

  const parseList = (m) =>
    m
      ? m[1]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const properties = extractTopLevelKeys(extractBalancedSection(src, "properties"));
  const events = extractTopLevelKeys(extractBalancedSection(src, "events"));
  const statics = extractTopLevelKeys(extractBalancedSection(src, "statics")).filter(
    (k) => !k.startsWith("__")
  );
  const members = extractTopLevelKeys(extractBalancedSection(src, "members")).filter(
    (k) => !k.startsWith("__")
  );

  return {
    className,
    sourceFile: `source/class/ville/${relMod}`,
    esmImport: `@villeui/core/esm/${relMod.replace(/\.js$/, "")}`,
    kind: src.includes("Mixin.define")
      ? "mixin"
      : src.includes("Interface.define")
        ? "interface"
        : src.includes("Theme.define")
          ? "theme"
          : "class",
    type: typeMatch ? typeMatch[1] : null,
    extend: extendMatch ? extendMatch[1] : null,
    include: parseList(includeMatch),
    implement: parseList(implementMatch),
    summary,
    properties,
    events,
    statics,
    publicMembers: members
  };
}

const BACKEND_SHAPE_GUIDES = {
  laravel: {
    stack: "PHP 8.3+ / Laravel 13 + Inertia v3 + Fortify",
    adapterPreset: "laravel",
    csrf: { csrfCookie: "XSRF-TOKEN", csrfHeader: "X-XSRF-TOKEN" },
    errorShape: "{ message: string, errors: Record<string, string[]> } (HTTP 422) or flat Inertia props.errors",
    pagination: "GET ?page=1&per_page=25&sort=-created_at&filter[search]=... -> { data, meta: { total, current_page, per_page } }",
    example: [
      `import { FetchStore, Form } from "@villeui/core";`,
      `const store = new FetchStore("/api/projects", null, { adapter: "laravel", csrfCookie: "XSRF-TOKEN", csrfHeader: "X-XSRF-TOKEN", useEtag: true });`,
      `form.applyServerErrors(response422, "laravel");`
    ].join("\n")
  },
  fastapi: {
    stack: "Python 3 / FastAPI + Pydantic v2",
    adapterPreset: "offset",
    csrf: null,
    errorShape: "{ detail: [{ loc: ['body', 'email'], msg: '...', type: '...' }] } (HTTP 422)",
    jsonSchema: "Pass OpenAPI 3.1 / Pydantic .model_json_schema() directly to Validator.fromJsonSchema(schema)",
    example: [
      `import { Form, Validator } from "@villeui/core";`,
      `form.setSchema(Validator.fromJsonSchema(openApiUserSchema));`,
      `const patch = form.toPatch({ keyCase: "snake" });`,
      `form.applyServerErrors(fastapi422, "fastapi");`
    ].join("\n")
  },
  drf: {
    stack: "Python 3 / Django REST Framework",
    adapterPreset: "drf",
    csrf: { csrfCookie: "csrftoken", csrfHeader: "X-CSRFToken" },
    errorShape: "{ field_name: ['...'], non_field_errors: ['...'] }",
    pagination: "GET ?page=1&page_size=25&ordering=-name&search=... -> { results, count, next, previous }",
    example: [
      `import { FetchStore } from "@villeui/core";`,
      `const store = new FetchStore("/api/items/", null, { adapter: "drf", csrfCookie: "csrftoken", csrfHeader: "X-CSRFToken" });`
    ].join("\n")
  },
  spring: {
    stack: "Java / Spring Boot + Spring Data Page",
    adapterPreset: "spring",
    csrf: { csrfCookie: "XSRF-TOKEN", csrfHeader: "X-XSRF-TOKEN" },
    errorShape: "RFC 9457 ProblemDetail ({ type, title, status, detail, errors/invalid_params })",
    pagination: "GET ?page=0&size=25&sort=name,asc (0-indexed automatically) -> { content, totalElements, number, size }",
    example: [
      `import { FetchStore } from "@villeui/core";`,
      `const store = new FetchStore("/api/orders", null, { adapter: "spring", useEtag: true });`
    ].join("\n")
  },
  rust: {
    stack: "Rust (Axum / Actix) & Go (net/http / Chi / Gin)",
    adapterPreset: "cursor",
    errorShape: "RFC 9457 Problem Details (application/problem+json)",
    streaming: "Transport preferEngine: 'sse' (EventSource) or 'ndjson' (ReadableStream line-delimited JSON)",
    example: [
      `import { FetchStore, Transport } from "@villeui/core";`,
      `const store = new FetchStore("/api/events", null, { adapter: "cursor", autoIdempotency: true, useEtag: true });`,
      `const stream = new Transport("/api/stream", { preferEngine: "ndjson" });`
    ].join("\n")
  },
  go: {
    aliasOf: "rust"
  },
  rfc9457: {
    aliasOf: "spring"
  },
  sse: {
    stack: "Server-Sent Events (`EventSource`)",
    example: `const t = new Transport("/api/events", { preferEngine: "sse" }); t.addListener("message", (e) => console.log(e.getData().data)); t.connect();`
  },
  ndjson: {
    stack: "Newline-Delimited JSON (`fetch` + `ReadableStream`)",
    example: `const t = new Transport("/api/stream.ndjson", { preferEngine: "ndjson" }); t.addListener("message", (e) => console.log(e.getData().data)); t.connect();`
  }
};

function createMcpContext() {
  const pkg = safeReadJson("package.json") || { name: "@villeui/core", version: "1.0.0" };
  const manifest = safeReadJson("dist/esm/manifest.json") || { version: pkg.version, classes: {} };
  const qxMap = safeReadJson("llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json") || { version: "1.2.0", classes: {} };
  const tokens = safeReadJson("DESIGN_TOKENS.json") || {};
  const origins = safeReadJson("ville-origins.lock.json") || { classes: {} };
  const baseline = safeReadJson("tools/baseline-features.json") || { targetBaselineYear: 2025, adopted: [], approvedExceptions: [], watchlist: [] };

  const RESOURCES = [
    {
      uri: "villeui://agents-guide",
      name: "Ville UI AGENTS.md",
      description: "Core architectural invariants, 5 Founding Tenets, WAP-01..WAP-08 patterns, and verification commands.",
      mimeType: "text/markdown",
      file: "AGENTS.md"
    },
    {
      uri: "villeui://build-and-deploy",
      name: "Source, Build & Deploy Guide",
      description: "Two-Gear delivery model, Qooxdoo compile.json lifecycle map, Vite 6, Turbopack, and Laravel integration.",
      mimeType: "text/markdown",
      file: "docs/BUILD_AND_DEPLOY.md"
    },
    {
      uri: "villeui://backend-integration",
      name: "Backend Integration Guide (STRAT-CORE-15)",
      description: "DataAdapter presets, Form server errors & dirty patches, JSON Schema validation, CSRF/ETag/Idempotency, and SSE/NDJSON.",
      mimeType: "text/markdown",
      file: "llms/backend-integration.md"
    },
    {
      uri: "villeui://design-tokens",
      name: "Canonical Design Tokens (W3C DTCG)",
      description: "Official Ville Software & Ville UI brand palette, OKLCH semantic light/dark tokens, and typography ramp.",
      mimeType: "application/json",
      file: "DESIGN_TOKENS.json"
    }
  ];

  const TOOLS = [
    {
      name: "list_classes",
      description: "List or filter @villeui/core Path B classes by namespace prefix (e.g. 'ville.ui.form') or keyword query.",
      inputSchema: {
        type: "object",
        properties: {
          namespace: { type: "string", description: "Optional dot-separated namespace prefix (e.g. 'ville.ui.overlay')." },
          query: { type: "string", description: "Optional case-insensitive substring filter." },
          limit: { type: "integer", description: "Maximum number of results to return (default 50)." }
        }
      }
    },
    {
      name: "get_class_spec",
      description: "Inspect a Ville UI class's live JSDoc summary, superclass, mixins, interfaces, properties, events, public methods, and ESM import path.",
      inputSchema: {
        type: "object",
        required: ["className"],
        properties: {
          className: { type: "string", description: "Full or short class name (e.g. 'ville.ui.form.Form' or 'DataAdapter')." }
        }
      }
    },
    {
      name: "get_theme_tokens",
      description: "Return Ville UI canonical design tokens and the 2-Tier Theme Foundry catalog (Tier 1 Core MIT + Tier 2 Ecosystem Compatibility presets).",
      inputSchema: {
        type: "object",
        properties: {
          theme: { type: "string", description: "Optional theme filter (ville, clean, fluent, carbon, mui, mantine, shadcn, graphite)." }
        }
      }
    },
    {
      name: "lookup_qx7_migration",
      description: "Look up Qooxdoo v7.9 -> Ville UI class migration mappings in the calibrated 198-symbol QX7_TO_VILLEUI_CLASS_MAP.json.",
      inputSchema: {
        type: "object",
        required: ["query"],
        properties: {
          query: { type: "string", description: "Exact Qooxdoo class name (e.g. 'qx.ui.form.Button') or keyword filter." }
        }
      }
    },
    {
      name: "trace_origin",
      description: "Trace 3-Layer Origins Lineage from ville-origins.lock.json by canonical 'ville.*' or sovereign '<ns>.*' class name.",
      inputSchema: {
        type: "object",
        required: ["className"],
        properties: {
          className: { type: "string", description: "Canonical (ville.ui.form.Button) or sovereign alias (ks.ui.form.Button)." }
        }
      }
    },
    {
      name: "get_backend_shape",
      description: "Get STRAT-CORE-15 backend integration patterns and code snippets for PHP/Laravel, Python/FastAPI, Django/DRF, Java/Spring, Rust, Go, RFC 9457, SSE, or NDJSON.",
      inputSchema: {
        type: "object",
        required: ["stack"],
        properties: {
          stack: { type: "string", description: "Backend stack key: laravel, fastapi, drf, spring, rust, go, rfc9457, sse, or ndjson." }
        }
      }
    },
    {
      name: "check_baseline_feature",
      description: "Check whether a Web Platform feature is adopted (Baseline <= 2025), an approved guarded exception (e.g. trusted-types, anchor-positioning), or on the watchlist.",
      inputSchema: {
        type: "object",
        required: ["query"],
        properties: {
          query: { type: "string", description: "Web feature ID or keyword (e.g. 'popover', 'trusted-types', 'dialog')." }
        }
      }
    }
  ];

  function callTool(name, args = {}) {
    if (name === "list_classes") {
      const ns = args.namespace ? String(args.namespace).trim().toLowerCase() : "";
      const q = args.query ? String(args.query).trim().toLowerCase() : "";
      const limit = Number.isInteger(args.limit) && args.limit > 0 ? args.limit : 50;
      const allNames = Object.keys(manifest.classes || {}).sort();
      const filtered = allNames.filter((cls) => {
        const low = cls.toLowerCase();
        if (ns && !low.startsWith(ns)) return false;
        if (q && !low.includes(q)) return false;
        return true;
      });
      return {
        totalIndexed: allNames.length,
        matched: filtered.length,
        classes: filtered.slice(0, limit).map((c) => ({
          className: c,
          esmImport: `@villeui/core/esm/${manifest.classes[c].replace(/\.js$/, "")}`
        }))
      };
    }

    if (name === "get_class_spec") {
      const raw = String(args.className || "").trim();
      const classes = manifest.classes || {};
      let target = classes[raw] ? raw : null;
      let otherMatches = [];
      if (!target) {
        const lower = raw.toLowerCase();
        const exactCi = Object.keys(classes).find((k) => k.toLowerCase() === lower);
        if (exactCi) {
          target = exactCi;
        } else {
          const shortMatches = Object.keys(classes).filter((k) => k.toLowerCase().endsWith("." + lower));
          if (shortMatches.length > 0) {
            // Prefer ville.ui.* widgets over controllers when resolving short names like "Form" or "List"
            shortMatches.sort((a, b) => {
              const aUi = a.startsWith("ville.ui.") ? 0 : 1;
              const bUi = b.startsWith("ville.ui.") ? 0 : 1;
              return aUi - bUi || a.localeCompare(b);
            });
            target = shortMatches[0];
            otherMatches = shortMatches.slice(1);
          }
        }
      }
      if (!target) {
        return { error: `Class "${raw}" not found in @villeui/core manifest (${Object.keys(classes).length} classes indexed).` };
      }
      const spec = inspectClassSource(target, classes[target]);
      if (!spec) return { error: `Source file missing for ${target}` };
      if (otherMatches.length > 0) spec.otherMatches = otherMatches;
      return spec;
    }

    if (name === "get_theme_tokens") {
      const themeCatalog = {
        tier1CoreMit: [
          { id: "ville", css: "@villeui/core/themes/ville.css", js: "@villeui/core/themes/ville", license: "MIT" },
          { id: "clean", css: "@villeui/core/themes/clean.css", js: "@villeui/core/themes/clean", license: "MIT", variants: ["Default", "Classic", "Raised"] }
        ],
        tier2EcosystemCompat: [
          { id: "fluent", css: "@villeui/core/themes/compat/fluent.css", js: "@villeui/core/themes/compat/fluent", license: "MIT (file-scoped)", target: "Fluent 2" },
          { id: "carbon", css: "@villeui/core/themes/compat/carbon.css", js: "@villeui/core/themes/compat/carbon", license: "Apache-2.0 (file-scoped)", target: "Carbon v11" },
          { id: "mui", css: "@villeui/core/themes/compat/mui.css", js: "@villeui/core/themes/compat/mui", license: "MIT (file-scoped)", target: "MUI v9" },
          { id: "mantine", css: "@villeui/core/themes/compat/mantine.css", js: "@villeui/core/themes/compat/mantine", license: "MIT (file-scoped)", target: "Mantine v9" },
          { id: "shadcn", css: "@villeui/core/themes/compat/shadcn.css", js: "@villeui/core/themes/compat/shadcn", license: "MIT (file-scoped)", target: "shadcn/ui (Tailwind v4 / OKLCH)" },
          { id: "graphite", css: "@villeui/core/themes/compat/graphite.css", js: "@villeui/core/themes/compat/graphite", license: "MIT (clean-room)", target: "Desktop Knowledge Workspace" }
        ]
      };
      const reqTheme = args.theme ? String(args.theme).trim().toLowerCase() : "";
      if (reqTheme) {
        const allThemes = [...themeCatalog.tier1CoreMit, ...themeCatalog.tier2EcosystemCompat];
        const hit = allThemes.find((t) => t.id === reqTheme);
        return {
          theme: hit || null,
          tokens: reqTheme === "ville" ? tokens : undefined,
          availableThemes: allThemes.map((t) => t.id)
        };
      }
      return {
        meta: tokens.meta || null,
        themeCatalog,
        color: tokens.color || null,
        typography: tokens.typography || null
      };
    }

    if (name === "lookup_qx7_migration") {
      const q = String(args.query || "").trim();
      const qLow = q.toLowerCase();
      const mapEntries = qxMap.classes || {};
      if (mapEntries[q]) {
        return { mapVersion: qxMap.version, exact: true, symbol: q, mapping: mapEntries[q] };
      }
      const matches = Object.entries(mapEntries)
        .filter(([k, v]) => {
          const target = typeof v === "string" ? v : v?.target || "";
          return k.toLowerCase().includes(qLow) || target.toLowerCase().includes(qLow);
        })
        .slice(0, 25)
        .map(([symbol, mapping]) => ({ symbol, mapping }));
      return {
        mapVersion: qxMap.version,
        totalMapped: Object.keys(mapEntries).length,
        matched: matches.length,
        matches
      };
    }

    if (name === "trace_origin") {
      const raw = String(args.className || "").trim();
      const entries = origins.classes || {};
      if (entries[raw]) {
        return { sovereignNamespace: origins.sovereignNamespace, alias: raw, lineage: entries[raw] };
      }
      const byCanonical = Object.entries(entries).find(([, v]) => v && v.canonical === raw);
      if (byCanonical) {
        return { sovereignNamespace: origins.sovereignNamespace, alias: byCanonical[0], lineage: byCanonical[1] };
      }
      return {
        sovereignNamespace: origins.sovereignNamespace || null,
        totalTracked: Object.keys(entries).length,
        error: `No Origins Lineage entry found for "${raw}".`
      };
    }

    if (name === "get_backend_shape") {
      const key = String(args.stack || "").trim().toLowerCase();
      let entry = BACKEND_SHAPE_GUIDES[key];
      if (entry && entry.aliasOf) entry = BACKEND_SHAPE_GUIDES[entry.aliasOf];
      if (!entry) {
        return {
          error: `Unknown stack "${key}".`,
          supportedStacks: Object.keys(BACKEND_SHAPE_GUIDES)
        };
      }
      return { stackKey: key, ...entry };
    }

    if (name === "check_baseline_feature") {
      const q = String(args.query || "").trim().toLowerCase();
      const matchFn = (item) =>
        String(item.id || "").toLowerCase().includes(q) ||
        String(item.usage || item.reason || "").toLowerCase().includes(q);
      return {
        targetBaselineYear: baseline.targetBaselineYear,
        adopted: (baseline.adopted || []).filter(matchFn),
        approvedExceptions: (baseline.approvedExceptions || []).filter(matchFn),
        watchlist: (baseline.watchlist || []).filter(matchFn)
      };
    }

    throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32601 });
  }

  function handleJsonRpcMessage(msg) {
    if (!msg || typeof msg !== "object") {
      return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
    }
    const { id, method, params } = msg;
    const isNotification = id === undefined;

    if (method === "notifications/initialized" || method === "notifications/cancelled") {
      return null;
    }

    try {
      if (method === "initialize") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false }
            },
            serverInfo: {
              name: "villeui-mcp",
              version: pkg.version || "1.0.0"
            }
          }
        };
      }

      if (method === "ping") {
        return { jsonrpc: "2.0", id, result: {} };
      }

      if (method === "tools/list") {
        return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
      }

      if (method === "tools/call") {
        const toolName = params && params.name;
        const toolArgs = (params && params.arguments) || {};
        const payload = callTool(toolName, toolArgs);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
            isError: Boolean(payload && payload.error)
          }
        };
      }

      if (method === "resources/list") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            resources: RESOURCES.map(({ uri, name, description, mimeType }) => ({
              uri,
              name,
              description,
              mimeType
            }))
          }
        };
      }

      if (method === "resources/read") {
        const uri = params && params.uri;
        const res = RESOURCES.find((r) => r.uri === uri);
        if (!res) {
          return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown resource URI: ${uri}` } };
        }
        const text = safeReadText(res.file) || "";
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [{ uri: res.uri, mimeType: res.mimeType, text }]
          }
        };
      }

      if (isNotification) return null;
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
    } catch (err) {
      if (isNotification) return null;
      return {
        jsonrpc: "2.0",
        id,
        error: { code: err.code || -32603, message: err.message || String(err) }
      };
    }
  }

  return {
    TOOLS,
    RESOURCES,
    handleJsonRpcMessage,
    callTool
  };
}

function startStdioServer() {
  const ctx = createMcpContext();
  let buffer = "";
  let useContentLength = false;

  function sendResponse(res) {
    if (!res) return;
    const json = JSON.stringify(res);
    if (useContentLength) {
      const byteLen = Buffer.byteLength(json, "utf8");
      process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
    } else {
      process.stdout.write(json + "\n");
    }
  }

  function processBuffer() {
    while (buffer.length > 0) {
      if (/^Content-Length:/i.test(buffer)) {
        useContentLength = true;
        const sepIdx = buffer.indexOf("\r\n\r\n");
        if (sepIdx === -1) return;
        const header = buffer.slice(0, sepIdx);
        const m = header.match(/Content-Length:\s*(\d+)/i);
        if (!m) {
          buffer = buffer.slice(sepIdx + 4);
          continue;
        }
        const len = Number.parseInt(m[1], 10);
        const bodyStart = sepIdx + 4;
        const restBuf = Buffer.from(buffer.slice(bodyStart), "utf8");
        if (restBuf.length < len) return;
        const bodyStr = restBuf.slice(0, len).toString("utf8");
        buffer = restBuf.slice(len).toString("utf8");
        try {
          sendResponse(ctx.handleJsonRpcMessage(JSON.parse(bodyStr)));
        } catch (err) {
          sendResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } });
        }
      } else {
        const nlIdx = buffer.indexOf("\n");
        if (nlIdx === -1) return;
        const line = buffer.slice(0, nlIdx).trim();
        buffer = buffer.slice(nlIdx + 1);
        if (!line) continue;
        try {
          sendResponse(ctx.handleJsonRpcMessage(JSON.parse(line)));
        } catch (err) {
          sendResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } });
        }
      }
    }
  }

  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buffer += chunk;
    processBuffer();
  });
}

if (require.main === module) {
  startStdioServer();
}

module.exports = {
  createMcpContext,
  inspectClassSource,
  startStdioServer,
  PROTOCOL_VERSION
};
