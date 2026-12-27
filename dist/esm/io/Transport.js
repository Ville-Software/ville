import { ville, qx } from "../kernel.js";

export const Transport = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.io?.Transport) {
/**
 * First-Class 2-Tier Real-Time Transport Client (`ville.io.Transport` — `STRAT-EXC-03`).
 *
 * Uses the W3C **WebTransport API** (`window.WebTransport` over HTTP/3 QUIC, Approved
 * Exception `STRAT-EXC-03`) as its Tier 1 transport when
 * `ville.core.Environment.get("webapi.webTransport")` is `true`, and automatically
 * falls back to the HTML5 **WebSocket API** (`window.WebSocket`, Tier 2 Baseline
 * Widely Available) when `WebTransport` is unavailable in the browser, when a
 * `ws://` / `wss://` endpoint is used, or when an HTTP/3 UDP handshake is blocked
 * by a network firewall (`autoFallback: true`).
 *
 * Key capabilities:
 *  - **Unified Engine-Agnostic API**: Application code calls `connect()`, `send(payload)`,
 *    `sendDatagram(payload)`, and listens to `message`, `open`, `close`, `fallback`, and
 *    reactive `state` / `engine` properties without caring whether the underlying wire
 *    protocol is HTTP/3 QUIC (`"webtransport"`) or TCP (`"websocket"`).
 *  - **Dual Channel Support (`"stream"` vs. `"datagram"`)**:
 *    * `send(data)` writes over a reliable, ordered bidirectional stream in WebTransport
 *      (or a standard frame in WebSocket).
 *    * `sendDatagram(data)` writes over `transport.datagrams.writable` in WebTransport for
 *      ultra-low-latency, head-of-line-unblocked telemetry, and degrades gracefully to a
 *      tagged datagram frame over WebSocket when in Tier 2 fallback mode.
 *  - **Local Loopback / Echo Telemetry Mode (`"loopback://..."`)**: Built-in zero-server
 *    loopback simulator that exercises the full `TextEncoder` / `TextDecoder` binary framing,
 *    stream/datagram routing, and Tier 1 $\rightarrow$ Tier 2 fallback handshake in local
 *    demos and unit tests.
 *  - **Deterministic Cleanup & Reconnection**: Integrates with `this.getDestroySignal()`
 *    (`AbortController`) and supports exponential-backoff auto-reconnection.
 *
 * @ignore(WebTransport, WebSocket, EventSource, fetch, AbortController, TextEncoder, TextDecoder)
 */
ville.Class.define("ville.io.Transport", {
  extend: ville.core.Object,

  /**
   * @param {string|null} [url=null] Target endpoint (`"https://..."`, `"wss://..."`, `"loopback://..."`, `"loopback-sse://..."`, or `"loopback-ndjson://..."`).
   * @param {{ autoReconnect?: boolean, autoFallback?: boolean, preferEngine?: "auto"|"webtransport"|"websocket"|"sse"|"ndjson", webTransportOptions?: Object, protocols?: string|string[], withCredentials?: boolean, headers?: Object<string, string>, method?: string, body?: any, fetchImpl?: Function, eventSourceImpl?: Function }} [options={}]
   */
  construct(url = null, options = {}) {
    this.base(arguments);

    const opts = options || {};
    this.__encoder =
      typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
    this.__decoder =
      typeof TextDecoder !== "undefined" ? new TextDecoder() : null;
    this.__webTransportOptions = opts.webTransportOptions || {};
    this.__protocols = opts.protocols || undefined;
    this.__withCredentials = Boolean(opts.withCredentials);
    this.__fetchHeaders = opts.headers ? Object.assign({}, opts.headers) : null;
    this.__fetchMethod = opts.method ? String(opts.method).toUpperCase() : "GET";
    this.__fetchBody = opts.body !== undefined ? opts.body : undefined;
    this.__fetchImpl = typeof opts.fetchImpl === "function" ? opts.fetchImpl : null;
    this.__eventSourceImpl =
      typeof opts.eventSourceImpl === "function" ? opts.eventSourceImpl : null;

    if (url) {
      this.setUrl(url);
    }
    if (opts.autoReconnect !== undefined) {
      this.setAutoReconnect(Boolean(opts.autoReconnect));
    }
    if (opts.autoFallback !== undefined) {
      this.setAutoFallback(Boolean(opts.autoFallback));
    }
    if (opts.preferEngine) {
      this.setPreferEngine(opts.preferEngine);
    }
  },

  events: {
    /** Fired when the transport connection is established. Data: `{ engine, url }` */
    open: "ville.event.type.Data",

    /** Fired when the transport connection closes. Data: `{ engine, code, reason, clean }` */
    close: "ville.event.type.Data",

    /**
     * Fired when a message arrives over either a reliable stream or a datagram channel.
     * Data: `{ data: any, raw: Uint8Array|string, channel: "stream"|"datagram", engine: "webtransport"|"websocket", latencyMs: number|null, timestamp: number }`
     */
    message: "ville.event.type.Data",

    /**
     * Fired when Tier 1 (`WebTransport`) automatically falls back to Tier 2 (`WebSocket`).
     * Data: `{ from: "webtransport", to: "websocket", reason: string, fallbackUrl: string }`
     */
    fallback: "ville.event.type.Data",

    /** Fired on transport error. Data: `{ engine, error, message }` */
    error: "ville.event.type.Data"
  },

  properties: {
    /**
     * Endpoint URL (`"https://host:port/path"`, `"wss://host:port/path"`, or `"loopback://wtx-telemetry"`).
     */
    url: {
      check: "String",
      nullable: true,
      init: null,
      event: "changeUrl"
    },

    /**
     * Optional explicit fallback WebSocket URL. When `null`, automatically derives
     * `wss://...` (or `ws://...`) from the `https://` / `http://` URL.
     */
    fallbackUrl: {
      check: "String",
      nullable: true,
      init: null
    },

    /**
     * Preferred transport tier (`"auto"` chooses `"webtransport"` when `webapi.webTransport`
     * is `true`, otherwise `"websocket"`; `"sse"` uses Server-Sent Events `EventSource`;
     * `"ndjson"` streams newline-delimited JSON via `fetch()` + `ReadableStream`).
     */
    preferEngine: {
      check: ["auto", "webtransport", "websocket", "sse", "ndjson"],
      init: "auto",
      event: "changePreferEngine"
    },

    /**
     * Active negotiated transport engine (`"webtransport"`, `"websocket"`, `"sse"`, `"ndjson"`, or `"none"`).
     */
    engine: {
      check: ["none", "webtransport", "websocket", "sse", "ndjson"],
      init: "none",
      event: "changeEngine"
    },

    /**
     * Connection lifecycle state (`"disconnected"`, `"connecting"`, `"connected"`, `"reconnecting"`).
     */
    state: {
      check: ["disconnected", "connecting", "connected", "reconnecting"],
      init: "disconnected",
      event: "changeState"
    },

    /**
     * Whether a failed Tier 1 `WebTransport` HTTP/3 handshake should automatically
     * downgrade and retry via Tier 2 `WebSocket`.
     */
    autoFallback: {
      check: "Boolean",
      init: true
    },

    /**
     * Whether unexpected disconnects should trigger exponential-backoff reconnection.
     */
    autoReconnect: {
      check: "Boolean",
      init: false
    },

    /**
     * Maximum reconnection attempts when `autoReconnect` is `true`.
     */
    maxReconnectAttempts: {
      check: "Integer",
      init: 5
    },

    /** Total number of outbound messages/datagrams sent in this session. */
    messagesSent: {
      check: "Integer",
      init: 0,
      event: "changeMessagesSent"
    },

    /** Total number of inbound messages/datagrams received in this session. */
    messagesReceived: {
      check: "Integer",
      init: 0,
      event: "changeMessagesReceived"
    },

    /** Most recent measured round-trip latency in milliseconds. */
    lastLatencyMs: {
      check: "Number",
      nullable: true,
      init: null,
      event: "changeLastLatencyMs"
    }
  },

  members: {
    /** @type {TextEncoder|null} @private */
    __encoder: null,

    /** @type {TextDecoder|null} @private */
    __decoder: null,

    /** @type {Object} @private */
    __webTransportOptions: null,

    /** @type {string|string[]|undefined} @private */
    __protocols: undefined,

    /** @type {any} Active `WebTransport` instance @private */
    __wt: null,

    /** @type {WritableStreamDefaultWriter|null} Reliable bidirectional stream writer @private */
    __wtStreamWriter: null,

    /** @type {WebSocket|null} Active `WebSocket` instance @private */
    __ws: null,

    /** @type {EventSource|null} Active `EventSource` (SSE) instance @private */
    __sse: null,

    /** @type {ReadableStreamDefaultReader|null} Active NDJSON stream reader @private */
    __ndjsonReader: null,

    /** @type {boolean} Whether credentials/cookies are sent for SSE/NDJSON @private */
    __withCredentials: false,

    /** @type {Object<string, string>|null} Optional headers for NDJSON fetch @private */
    __fetchHeaders: null,

    /** @type {string} HTTP method for NDJSON fetch @private */
    __fetchMethod: "GET",

    /** @type {*} Optional body payload for NDJSON fetch @private */
    __fetchBody: undefined,

    /** @type {Function|null} Injectable `fetch` implementation for NDJSON testing @private */
    __fetchImpl: null,

    /** @type {Function|null} Injectable `EventSource` constructor for SSE testing @private */
    __eventSourceImpl: null,

    /** @type {boolean} Whether active connection uses local loopback simulator @private */
    __isLoopback: false,

    /**
     * Injects a custom `fetch(url, init)` implementation (for offline NDJSON unit testing
     * or custom interceptor pipelines).
     *
     * @param {Function|null} fn
     * @returns {this}
     * @protected
     */
    _setFetchImpl(fn) {
      this.__fetchImpl = typeof fn === "function" ? fn : null;
      return this;
    },

    /**
     * Public alias for `_setFetchImpl(fn)`.
     *
     * @param {Function|null} fn
     * @returns {this}
     */
    setFetchImpl(fn) {
      return this._setFetchImpl(fn);
    },

    /**
     * Injects a custom `EventSource` constructor (for offline SSE unit testing).
     *
     * @param {Function|null} ctor
     * @returns {this}
     * @protected
     */
    _setEventSourceImpl(ctor) {
      this.__eventSourceImpl = typeof ctor === "function" ? ctor : null;
      return this;
    },

    /**
     * Public alias for `_setEventSourceImpl(ctor)`.
     *
     * @param {Function|null} ctor
     * @returns {this}
     */
    setEventSourceImpl(ctor) {
      return this._setEventSourceImpl(ctor);
    },

    /** @type {AbortController|null} Per-connection abort controller @private */
    __connAbort: null,

    /** @type {boolean} Whether `disconnect()` was explicitly requested by caller @private */
    __manualClose: false,

    /** @type {number} Current reconnect attempt counter @private */
    __reconnectAttempts: 0,

    /** @type {any} Reconnect timer ID @private */
    __reconnectTimer: null,

    /**
     * Determines which transport tier (`"webtransport"`, `"websocket"`, `"sse"`, or `"ndjson"`)
     * should be used based on `preferEngine`, URL scheme, and `ville.core.Environment.get("webapi.webTransport")`.
     *
     * @param {string} targetUrl
     * @returns {"webtransport"|"websocket"|"sse"|"ndjson"}
     */
    resolveTargetEngine(targetUrl) {
      const pref = this.getPreferEngine();
      if (pref === "sse" || /^loopback-sse:/i.test(targetUrl)) {
        return "sse";
      }
      if (pref === "ndjson" || /^loopback-ndjson:/i.test(targetUrl)) {
        return "ndjson";
      }

      const wtSupported = Boolean(
        ville.core.Environment.get("webapi.webTransport")
      );

      if (pref === "websocket") {
        return "websocket";
      }
      if (/^wss?:/i.test(targetUrl)) {
        return "websocket";
      }
      if (pref === "webtransport") {
        if (wtSupported) {
          return "webtransport";
        }
        return "websocket";
      }
      return wtSupported ? "webtransport" : "websocket";
    },

    /**
     * Converts an `https://` / `http://` WebTransport endpoint URL into a `wss://` / `ws://`
     * WebSocket fallback URL.
     *
     * @param {string} rawUrl
     * @returns {string}
     * @protected
     */
    _deriveWebSocketUrl(rawUrl) {
      if (this.getFallbackUrl()) {
        return this.getFallbackUrl();
      }
      if (!rawUrl) return "";
      if (/^loopback:/i.test(rawUrl)) {
        return rawUrl;
      }
      if (/^wss?:/i.test(rawUrl)) {
        return rawUrl;
      }
      if (/^https:/i.test(rawUrl)) {
        return rawUrl.replace(/^https:/i, "wss:");
      }
      if (/^http:/i.test(rawUrl)) {
        return rawUrl.replace(/^http:/i, "ws:");
      }
      return `wss://${rawUrl.replace(/^\/+/, "")}`;
    },

    /**
     * Opens a connection to `url` (or `this.getUrl()`) using Tier 1 `WebTransport`
     * when supported, or automatically falling back to Tier 2 `WebSocket`.
     *
     * @param {string} [overrideUrl] Optional URL overriding `this.getUrl()`.
     * @returns {Promise<"webtransport"|"websocket">} Resolves with the active negotiated engine.
     */
    async connect(overrideUrl) {
      if (overrideUrl) {
        this.setUrl(overrideUrl);
      }
      const targetUrl = (this.getUrl() || "").trim();
      if (!targetUrl) {
        throw new Error("ville.io.Transport.connect(): No endpoint URL configured.");
      }

      this.disconnect();
      this.__manualClose = false;
      this.__connAbort =
        typeof AbortController !== "undefined" ? new AbortController() : null;

      this.setState("connecting");

      const chosenEngine = this.resolveTargetEngine(targetUrl);
      const wtSupported = Boolean(
        ville.core.Environment.get("webapi.webTransport")
      );

      // If caller requested webtransport (or auto) but browser lacks WebTransport,
      // emit the fallback event immediately before connecting via WebSocket.
      if (
        this.getPreferEngine() === "webtransport" &&
        !wtSupported &&
        this.getAutoFallback()
      ) {
        const wsUrl = this._deriveWebSocketUrl(targetUrl);
        this.fireDataEvent("fallback", {
          from: "webtransport",
          to: "websocket",
          reason: "Browser does not support window.WebTransport (webapi.webTransport === false)",
          fallbackUrl: wsUrl
        });
      }

      // Built-in local loopback telemetry modes ("loopback://...", "loopback-sse://...", "loopback-ndjson://...")
      if (/^loopback-sse:\/\//i.test(targetUrl)) {
        return this._connectLoopback(targetUrl, "sse");
      }
      if (/^loopback-ndjson:\/\//i.test(targetUrl)) {
        return this._connectLoopback(targetUrl, "ndjson");
      }
      if (/^loopback:\/\//i.test(targetUrl)) {
        return this._connectLoopback(targetUrl, chosenEngine);
      }

      if (chosenEngine === "sse") {
        return await this._connectSse(targetUrl);
      }

      if (chosenEngine === "ndjson") {
        return await this._connectNdjson(targetUrl);
      }

      if (chosenEngine === "webtransport") {
        try {
          return await this._connectWebTransport(targetUrl);
        } catch (wtErr) {
          if (!this.getAutoFallback() || this.__manualClose) {
            this.setState("disconnected");
            this.setEngine("none");
            this.fireDataEvent("error", {
              engine: "webtransport",
              error: wtErr,
              message: wtErr && wtErr.message ? wtErr.message : String(wtErr)
            });
            throw wtErr;
          }

          const wsUrl = this._deriveWebSocketUrl(targetUrl);
          this.fireDataEvent("fallback", {
            from: "webtransport",
            to: "websocket",
            reason:
              wtErr && wtErr.message
                ? wtErr.message
                : "WebTransport HTTP/3 QUIC handshake failed",
            fallbackUrl: wsUrl
          });
          return await this._connectWebSocket(wsUrl);
        }
      }

      return await this._connectWebSocket(this._deriveWebSocketUrl(targetUrl));
    },

    /**
     * Connects via Tier 1 W3C `WebTransport` over HTTP/3 QUIC.
     *
     * @param {string} url
     * @returns {Promise<"webtransport">}
     * @protected
     */
    async _connectWebTransport(url) {
      // @ts-ignore
      const wt = new WebTransport(url, this.__webTransportOptions || {});
      this.__wt = wt;

      await wt.ready;

      this.setEngine("webtransport");
      this.setState("connected");
      this.__reconnectAttempts = 0;

      // Open primary bidirectional stream for reliable `send()` messages
      const biStream = await wt.createBidirectionalStream();
      this.__wtStreamWriter = biStream.writable.getWriter();
      this._pumpReadableStream(biStream.readable, "stream", "webtransport");

      // Listen for incoming server-initiated bidirectional streams
      if (wt.incomingBidirectionalStreams) {
        this._pumpIncomingStreams(wt.incomingBidirectionalStreams);
      }

      // Listen for incoming QUIC datagrams
      if (wt.datagrams && wt.datagrams.readable) {
        this._pumpReadableStream(
          wt.datagrams.readable,
          "datagram",
          "webtransport"
        );
      }

      // Monitor connection closure
      wt.closed
        .then((closeInfo) => {
          this._handleTransportClosed(
            "webtransport",
            (closeInfo && closeInfo.closeCode) || 1000,
            (closeInfo && closeInfo.reason) || "WebTransport closed cleanly",
            true
          );
        })
        .catch((err) => {
          if (!this.__manualClose) {
            this.fireDataEvent("error", {
              engine: "webtransport",
              error: err,
              message: err && err.message ? err.message : String(err)
            });
          }
          this._handleTransportClosed(
            "webtransport",
            1006,
            err && err.message ? err.message : "WebTransport closed abnormally",
            false
          );
        });

      this.fireDataEvent("open", { engine: "webtransport", url });
      return "webtransport";
    },

    /**
     * Connects via Tier 2 HTML5 `WebSocket`.
     *
     * @param {string} wsUrl
     * @returns {Promise<"websocket">}
     * @protected
     */
    _connectWebSocket(wsUrl) {
      return new Promise((resolve, reject) => {
        if (!ville.core.Environment.get("webapi.webSocket")) {
          const err = new Error("WebSocket API is not available in this runtime.");
          this.setState("disconnected");
          reject(err);
          return;
        }

        let settled = false;
        const ws = this.__protocols
          ? new WebSocket(wsUrl, this.__protocols)
          : new WebSocket(wsUrl);
        ws.binaryType = "arraybuffer";
        this.__ws = ws;

        ws.onopen = () => {
          settled = true;
          this.setEngine("websocket");
          this.setState("connected");
          this.__reconnectAttempts = 0;
          this.fireDataEvent("open", { engine: "websocket", url: wsUrl });
          resolve("websocket");
        };

        ws.onmessage = (evt) => {
          this._handleRawInbound(evt.data, "stream", "websocket");
        };

        ws.onerror = (evt) => {
          const err = new Error(`WebSocket connection error (${wsUrl})`);
          this.fireDataEvent("error", {
            engine: "websocket",
            error: evt,
            message: err.message
          });
          if (!settled) {
            settled = true;
            this.setState("disconnected");
            this.setEngine("none");
            reject(err);
          }
        };

        ws.onclose = (evt) => {
          this._handleTransportClosed(
            "websocket",
            evt.code || 1000,
            evt.reason || "",
            Boolean(evt.wasClean)
          );
        };
      });
    },

    /**
     * Connects via Server-Sent Events (`EventSource`) for unidirectional HTTP event streams
     * (`STRAT-CORE-15`). Auto-parses JSON payloads and emits `"message"` events with
     * `{ data, raw, channel: "sse", engine: "sse", timestamp }`.
     *
     * @param {string} url
     * @returns {Promise<"sse">}
     * @protected
     */
    _connectSse(url) {
      return new Promise((resolve, reject) => {
        const EventSourceCtor =
          this.__eventSourceImpl ||
          (typeof EventSource === "function" ? EventSource : null);
        if (!EventSourceCtor) {
          const err = new Error("EventSource API is not available in this runtime.");
          this.setState("disconnected");
          this.setEngine("none");
          reject(err);
          return;
        }

        let settled = false;
        const es = this.__withCredentials
          ? new EventSourceCtor(url, { withCredentials: true })
          : new EventSourceCtor(url);
        this.__sse = es;

        es.onopen = () => {
          if (this.isDisposed() || this.__sse !== es) return;
          settled = true;
          this.setEngine("sse");
          this.setState("connected");
          this.__reconnectAttempts = 0;
          this.fireDataEvent("open", { engine: "sse", url });
          resolve("sse");
        };

        es.onmessage = (evt) => {
          if (this.isDisposed() || this.__sse !== es) return;
          const raw = evt && evt.data !== undefined ? evt.data : "";
          let parsed = raw;
          if (typeof raw === "string" && raw.length > 0) {
            try {
              parsed = JSON.parse(raw);
            } catch (_) {
              parsed = raw;
            }
          }
          this.setMessagesReceived(this.getMessagesReceived() + 1);
          this.fireDataEvent("message", {
            data: parsed,
            raw,
            channel: "sse",
            engine: "sse",
            latencyMs: null,
            timestamp: Date.now()
          });
        };

        es.onerror = (evt) => {
          const err = new Error(`EventSource connection error (${url})`);
          this.fireDataEvent("error", {
            engine: "sse",
            error: evt,
            message: err.message
          });
          if (!settled) {
            settled = true;
            try {
              es.close();
            } catch (_) {}
            if (this.__sse === es) {
              this.__sse = null;
            }
            this.setState("disconnected");
            this.setEngine("none");
            reject(err);
          } else if (es.readyState === 2 && !this.__manualClose) {
            this._handleTransportClosed(
              "sse",
              1006,
              "EventSource connection closed",
              false
            );
          }
        };
      });
    },

    /**
     * Connects to a newline-delimited JSON (`application/x-ndjson`) HTTP stream using
     * native `fetch()` + `AbortController` + `ReadableStream` + streaming `TextDecoder`
     * (`STRAT-CORE-15`).
     *
     * @param {string} url
     * @returns {Promise<"ndjson">}
     * @protected
     */
    async _connectNdjson(url) {
      const fetchFn =
        this.__fetchImpl ||
        (typeof globalThis.fetch === "function" ? globalThis.fetch : null);
      if (!fetchFn) {
        const err = new Error("Fetch API is not available in this runtime.");
        this.setState("disconnected");
        this.setEngine("none");
        throw err;
      }

      const headers = Object.assign(
        { Accept: "application/x-ndjson, application/ndjson, application/json" },
        this.__fetchHeaders || {}
      );
      const init = {
        method: this.__fetchMethod || "GET",
        headers,
        signal: this.__connAbort ? this.__connAbort.signal : undefined
      };
      if (this.__withCredentials) {
        init.credentials = "include";
      }
      if (
        this.__fetchBody !== undefined &&
        init.method !== "GET" &&
        init.method !== "HEAD"
      ) {
        init.body =
          typeof this.__fetchBody === "string"
            ? this.__fetchBody
            : JSON.stringify(this.__fetchBody);
        if (!Object.keys(headers).some((k) => k.toLowerCase() === "content-type")) {
          headers["Content-Type"] = "application/json";
        }
      }

      const response = await fetchFn(url, init);
      if (this.isDisposed() || this.__manualClose) {
        return "ndjson";
      }
      if (!response || response.ok === false) {
        const status = response && response.status != null ? response.status : "network";
        const err = new Error(`NDJSON stream failed with HTTP status ${status} (${url})`);
        this.setState("disconnected");
        this.setEngine("none");
        this.fireDataEvent("error", {
          engine: "ndjson",
          error: response || err,
          message: err.message
        });
        throw err;
      }
      if (!response.body || typeof response.body.getReader !== "function") {
        const err = new Error(`NDJSON response body is not a ReadableStream (${url})`);
        this.setState("disconnected");
        this.setEngine("none");
        this.fireDataEvent("error", {
          engine: "ndjson",
          error: err,
          message: err.message
        });
        throw err;
      }

      this.setEngine("ndjson");
      this.setState("connected");
      this.__reconnectAttempts = 0;
      this.fireDataEvent("open", { engine: "ndjson", url });

      this._pumpNdjsonStream(response.body);
      return "ndjson";
    },

    /**
     * Reads UTF-8 byte chunks from an NDJSON `ReadableStream`, preserving partial lines
     * and multi-byte UTF-8 code points across arbitrary chunk boundaries.
     *
     * @param {ReadableStream} readable
     * @protected
     */
    async _pumpNdjsonStream(readable) {
      const reader = readable.getReader();
      this.__ndjsonReader = reader;
      const decoder =
        typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8") : null;
      const connAbort = this.__connAbort;
      let buffer = "";

      const emitLine = (rawLine) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return;
        let parsed = trimmed;
        try {
          parsed = JSON.parse(trimmed);
        } catch (_) {
          parsed = trimmed;
        }
        this.setMessagesReceived(this.getMessagesReceived() + 1);
        this.fireDataEvent("message", {
          data: parsed,
          raw: trimmed,
          channel: "ndjson",
          engine: "ndjson",
          latencyMs: null,
          timestamp: Date.now()
        });
      };

      const isAborted = () =>
        this.isDisposed() ||
        this.__manualClose ||
        Boolean(connAbort && connAbort.signal && connAbort.signal.aborted);

      try {
        while (!isAborted()) {
          const { value, done } = await reader.read();
          if (done) {
            if (decoder) {
              buffer += decoder.decode();
            }
            break;
          }
          if (value !== undefined && value !== null) {
            const chunkText =
              typeof value === "string"
                ? value
                : decoder
                ? decoder.decode(value, { stream: true })
                : String(value);
            buffer += chunkText;

            let nlIdx;
            while ((nlIdx = buffer.indexOf("\n")) !== -1) {
              const line = buffer.slice(0, nlIdx);
              buffer = buffer.slice(nlIdx + 1);
              emitLine(line);
              if (isAborted()) {
                break;
              }
            }
          }
        }

        if (!isAborted() && buffer.trim()) {
          emitLine(buffer);
          buffer = "";
        }

        if (!isAborted() && this.getEngine() === "ndjson") {
          this._handleTransportClosed(
            "ndjson",
            1000,
            "NDJSON stream ended",
            true
          );
        }
      } catch (err) {
        if (!isAborted() && err?.name !== "AbortError") {
          this.fireDataEvent("error", {
            engine: "ndjson",
            error: err,
            message: err && err.message ? err.message : String(err)
          });
          this._handleTransportClosed(
            "ndjson",
            1006,
            err && err.message ? err.message : "NDJSON stream error",
            false
          );
        }
      } finally {
        if (this.__ndjsonReader === reader) {
          this.__ndjsonReader = null;
        }
        try {
          reader.releaseLock();
        } catch (_) {}
      }
    },

    /**
     * Connects to the built-in local loopback telemetry responder (`"loopback://..."`)
     * so `WebTransport` vs. `WebSocket` behavior can be tested interactively in the browser
     * without an external HTTP/3 QUIC daemon.
     *
     * @param {string} url
     * @param {"webtransport"|"websocket"} engine
     * @returns {Promise<"webtransport"|"websocket">}
     * @protected
     */
    async _connectLoopback(url, engine) {
      await new Promise((r) => setTimeout(r, 18));
      this.__isLoopback = true;
      this.setEngine(engine);
      this.setState("connected");
      this.__reconnectAttempts = 0;
      this.fireDataEvent("open", { engine, url });
      return engine;
    },

    /**
     * Continuously reads chunks from a WebTransport `ReadableStream` (either a
     * bidirectional stream or `transport.datagrams.readable`).
     *
     * @param {ReadableStream} readable
     * @param {"stream"|"datagram"} channel
     * @param {"webtransport"|"websocket"} engine
     * @protected
     */
    async _pumpReadableStream(readable, channel, engine) {
      if (!readable || typeof readable.getReader !== "function") return;
      const reader = readable.getReader();
      try {
        while (!this.isDisposed() && !this.__manualClose) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value !== undefined) {
            this._handleRawInbound(value, channel, engine);
          }
        }
      } catch (_) {
        // Stream aborted on disconnect
      } finally {
        try {
          reader.releaseLock();
        } catch (_) {}
      }
    },

    /**
     * Pumps server-initiated incoming bidirectional streams on a `WebTransport` session.
     *
     * @param {ReadableStream} streamsReadable
     * @protected
     */
    async _pumpIncomingStreams(streamsReadable) {
      const reader = streamsReadable.getReader();
      try {
        while (!this.isDisposed() && !this.__manualClose) {
          const { value: biStream, done } = await reader.read();
          if (done) break;
          if (biStream && biStream.readable) {
            this._pumpReadableStream(
              biStream.readable,
              "stream",
              "webtransport"
            );
          }
        }
      } catch (_) {
      } finally {
        try {
          reader.releaseLock();
        } catch (_) {}
      }
    },

    /**
     * Sends a reliable, ordered message over the active transport (`WebTransport`
     * bidirectional stream in Tier 1, or `WebSocket.send()` in Tier 2).
     *
     * @param {string|Object|Uint8Array|ArrayBuffer} payload
     * @returns {Promise<boolean>}
     */
    async send(payload) {
      return this._transmit(payload, "stream");
    },

    /**
     * Sends a low-latency datagram over `WebTransport.datagrams.writable` in Tier 1,
     * or transparently wraps the datagram in a WebSocket frame in Tier 2 fallback mode.
     *
     * @param {string|Object|Uint8Array|ArrayBuffer} payload
     * @returns {Promise<boolean>}
     */
    async sendDatagram(payload) {
      return this._transmit(payload, "datagram");
    },

    /**
     * Internal transmission dispatcher for both `"stream"` and `"datagram"` channels.
     *
     * @param {string|Object|Uint8Array|ArrayBuffer} payload
     * @param {"stream"|"datagram"} channel
     * @returns {Promise<boolean>}
     * @protected
     */
    async _transmit(payload, channel) {
      if (this.getState() !== "connected") {
        throw new Error(
          `ville.io.Transport: Cannot send over '${channel}' while state is '${this.getState()}'.`
        );
      }

      const sentAt =
        typeof performance !== "undefined" ? performance.now() : Date.now();
      const engine = this.getEngine();
      const effectiveChannel =
        engine === "sse" || engine === "ndjson" ? engine : channel;

      let wireString = null;
      let wireBytes = null;

      if (payload instanceof Uint8Array) {
        wireBytes = payload;
      } else if (payload instanceof ArrayBuffer) {
        wireBytes = new Uint8Array(payload);
      } else if (typeof payload === "object" && payload !== null) {
        const enriched = Object.assign({}, payload, {
          __villeChannel: effectiveChannel,
          __villeSentAt: sentAt
        });
        wireString = JSON.stringify(enriched);
      } else {
        wireString = String(payload ?? "");
      }

      if (!wireBytes && this.__encoder && wireString !== null) {
        wireBytes = this.__encoder.encode(wireString);
      }

      this.setMessagesSent(this.getMessagesSent() + 1);

      // 1. Local Loopback Echo Mode
      if (this.__isLoopback) {
        const simulatedDelayMs =
          engine === "webtransport"
            ? channel === "datagram"
              ? 1.2
              : 2.4
            : 4.8;
        setTimeout(() => {
          if (this.isDisposed() || this.getState() !== "connected") return;
          this._handleRawInbound(
            wireBytes || wireString,
            effectiveChannel,
            engine,
            sentAt
          );
        }, simulatedDelayMs);
        return true;
      }

      // 2. Live Tier 1 WebTransport (HTTP/3 QUIC)
      if (engine === "webtransport" && this.__wt) {
        const bytesToSend =
          wireBytes ||
          (this.__encoder
            ? this.__encoder.encode(wireString || "")
            : new Uint8Array(0));
        if (
          channel === "datagram" &&
          this.__wt.datagrams &&
          this.__wt.datagrams.writable
        ) {
          const dgWriter = this.__wt.datagrams.writable.getWriter();
          try {
            await dgWriter.write(bytesToSend);
          } finally {
            dgWriter.releaseLock();
          }
          return true;
        }
        if (this.__wtStreamWriter) {
          await this.__wtStreamWriter.write(bytesToSend);
          return true;
        }
      }

      // 3. Live Tier 2 WebSocket Fallback
      if (engine === "websocket" && this.__ws && this.__ws.readyState === 1) {
        this.__ws.send(wireString !== null ? wireString : wireBytes);
        return true;
      }

      return false;
    },

    /**
     * Decodes raw inbound bytes or text frames, calculates RTT latency when a
     * timestamp is present, updates metrics, and fires the `"message"` event.
     *
     * @param {Uint8Array|ArrayBuffer|string} rawData
     * @param {"stream"|"datagram"} defaultChannel
     * @param {"webtransport"|"websocket"} engine
     * @param {number} [loopbackSentAt]
     * @protected
     */
    _handleRawInbound(rawData, defaultChannel, engine, loopbackSentAt) {
      const now =
        typeof performance !== "undefined" ? performance.now() : Date.now();
      let text = null;

      if (typeof rawData === "string") {
        text = rawData;
      } else if (rawData instanceof ArrayBuffer && this.__decoder) {
        text = this.__decoder.decode(new Uint8Array(rawData));
      } else if (rawData instanceof Uint8Array && this.__decoder) {
        text = this.__decoder.decode(rawData);
      }

      let parsed = text !== null ? text : rawData;
      let channel = defaultChannel;
      let sentAt = loopbackSentAt || null;

      if (typeof text === "string" && text.startsWith("{")) {
        try {
          const obj = JSON.parse(text);
          if (obj && typeof obj === "object") {
            if (obj.__villeChannel) {
              channel = obj.__villeChannel;
              delete obj.__villeChannel;
            }
            if (typeof obj.__villeSentAt === "number") {
              sentAt = obj.__villeSentAt;
              delete obj.__villeSentAt;
            }
            parsed = obj;
          }
        } catch (_) {}
      }

      let latencyMs = null;
      if (typeof sentAt === "number") {
        latencyMs = Number(Math.max(0.1, now - sentAt).toFixed(2));
        this.setLastLatencyMs(latencyMs);
      }

      this.setMessagesReceived(this.getMessagesReceived() + 1);
      this.fireDataEvent("message", {
        data: parsed,
        raw: rawData,
        channel,
        engine,
        latencyMs,
        timestamp: Date.now()
      });
    },

    /**
     * Handles connection closure and triggers exponential-backoff auto-reconnect if enabled.
     *
     * @param {"webtransport"|"websocket"} engine
     * @param {number} code
     * @param {string} reason
     * @param {boolean} clean
     * @protected
     */
    _handleTransportClosed(engine, code, reason, clean) {
      this.__wt = null;
      this.__wtStreamWriter = null;
      this.__ws = null;
      this.__sse = null;
      this.__ndjsonReader = null;
      this.__isLoopback = false;

      if (
        !this.__manualClose &&
        this.getAutoReconnect() &&
        this.__reconnectAttempts < this.getMaxReconnectAttempts()
      ) {
        this.__reconnectAttempts++;
        this.setState("reconnecting");
        const delayMs = Math.min(15000, 500 * Math.pow(2, this.__reconnectAttempts - 1));
        this.__reconnectTimer = setTimeout(() => {
          if (!this.isDisposed() && !this.__manualClose) {
            this.connect().catch(() => {});
          }
        }, delayMs);
        return;
      }

      this.setState("disconnected");
      this.setEngine("none");
      this.fireDataEvent("close", { engine, code, reason, clean });
    },

    /**
     * Cleanly closes any active `WebTransport` or `WebSocket` session and cancels
     * pending reconnection timers.
     *
     * @param {number} [code=1000]
     * @param {string} [reason="Client disconnect"]
     */
    disconnect(code = 1000, reason = "Client disconnect") {
      this.__manualClose = true;

      if (this.__reconnectTimer) {
        clearTimeout(this.__reconnectTimer);
        this.__reconnectTimer = null;
      }

      if (this.__connAbort) {
        this.__connAbort.abort();
        this.__connAbort = null;
      }

      const prevEngine = this.getEngine();
      const wasConnected =
        this.getState() === "connected" || this.getState() === "connecting";

      if (this.__wtStreamWriter) {
        try {
          this.__wtStreamWriter.close();
        } catch (_) {}
        this.__wtStreamWriter = null;
      }

      if (this.__wt) {
        try {
          this.__wt.close({ closeCode: code, reason });
        } catch (_) {}
        this.__wt = null;
      }

      if (this.__ws) {
        try {
          this.__ws.close(code, reason);
        } catch (_) {}
        this.__ws = null;
      }

      if (this.__sse) {
        try {
          this.__sse.close();
        } catch (_) {}
        this.__sse = null;
      }

      if (this.__ndjsonReader) {
        try {
          this.__ndjsonReader.cancel(reason);
        } catch (_) {}
        this.__ndjsonReader = null;
      }

      this.__isLoopback = false;
      this.setState("disconnected");
      this.setEngine("none");

      if (wasConnected && prevEngine !== "none") {
        this.fireDataEvent("close", {
          engine: prevEngine,
          code,
          reason,
          clean: true
        });
      }
    }
  },

  destruct() {
    this.disconnect(1000, "Transport disposed");
    this.__encoder = null;
    this.__decoder = null;
    this.__fetchHeaders = null;
    this.__fetchBody = undefined;
    this.__fetchImpl = null;
    this.__eventSourceImpl = null;
  }
});

  }
  return globalThis.ville?.io?.Transport;
})();
export default Transport;
