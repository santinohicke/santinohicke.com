/* @ts-self-types="./icarus_wasm.d.ts" */

/**
 * A classical controller (autopilot) that flies a [`WasmSim`] through the
 * same quantized interface as a player. Its decisions are bit-identical to
 * the native and Python builds.
 */
export class WasmController {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmControllerFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmcontroller_free(ptr, 0);
    }
    /**
     * Quantized commands `[throttle, gimbal, rcs]` for the sim's current tick.
     * Call exactly once per tick, before `sim.step`.
     * @param {WasmSim} sim
     * @returns {Uint8Array}
     */
    act(sim) {
        _assertClass(sim, WasmSim);
        const ret = wasm.wasmcontroller_act(this.__wbg_ptr, sim.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * A controller by name (`"pid"`) for a vehicle configuration.
     * @param {string} controller
     * @param {string} config
     */
    constructor(controller, config) {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(controller, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(config, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.wasmcontroller_new(ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmControllerFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Forgets the internal state, for a new episode.
     */
    reset() {
        wasm.wasmcontroller_reset(this.__wbg_ptr);
    }
}
if (Symbol.dispose) WasmController.prototype[Symbol.dispose] = WasmController.prototype.free;

/**
 * Plays a replay back tick by tick.
 */
export class WasmReplay {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmReplayFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmreplay_free(ptr, 0);
    }
    /**
     * Vehicle configuration name.
     * @returns {string}
     */
    config() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmreplay_config(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * `true` when every input has been played or the episode ended.
     * @returns {boolean}
     */
    isDone() {
        const ret = wasm.wasmreplay_isDone(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Quantized inputs `[throttle, gimbal, rcs]` of the last played tick
     * (neutral before the first one), for displaying the pilot's commands.
     * @returns {Uint8Array}
     */
    lastInput() {
        const ret = wasm.wasmreplay_lastInput(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Decodes and validates a replay string.
     * @param {string} encoded
     */
    constructor(encoded) {
        const ptr0 = passStringToWasm0(encoded, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmreplay_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmReplayFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Outcome code (0 while running).
     * @returns {number}
     */
    outcome() {
        const ret = wasm.wasmreplay_outcome(this.__wbg_ptr);
        return ret;
    }
    /**
     * Score (0 unless landed).
     * @returns {number}
     */
    score() {
        const ret = wasm.wasmreplay_score(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Seed (`BigInt`).
     * @returns {bigint}
     */
    seed() {
        const ret = wasm.wasmreplay_seed(this.__wbg_ptr);
        return BigInt.asUintN(64, ret);
    }
    /**
     * Advances one recorded tick. Returns `true` when the playback is over.
     * @returns {boolean}
     */
    step() {
        const ret = wasm.wasmreplay_step(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Every observable quantity; see [`telemetry_fields`].
     * @returns {Float64Array}
     */
    telemetry() {
        const ret = wasm.wasmreplay_telemetry(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * Ticks played so far.
     * @returns {number}
     */
    tick() {
        const ret = wasm.wasmreplay_tick(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Number of recorded ticks.
     * @returns {number}
     */
    totalTicks() {
        const ret = wasm.wasmreplay_totalTicks(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Static vehicle and scenario values; see [`vehicle_info_fields`].
     * @returns {Float64Array}
     */
    vehicleInfo() {
        const ret = wasm.wasmreplay_vehicleInfo(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
}
if (Symbol.dispose) WasmReplay.prototype[Symbol.dispose] = WasmReplay.prototype.free;

/**
 * A recorded, interactive simulation.
 */
export class WasmSim {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmSimFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmsim_free(ptr, 0);
    }
    /**
     * Jams the gimbal at `angle` radians (clamped to the gimbal range).
     * @param {number} angle
     * @returns {boolean}
     */
    injectGimbalStuck(angle) {
        const ret = wasm.wasmsim_injectGimbalStuck(this.__wbg_ptr, angle);
        return ret !== 0;
    }
    /**
     * Adds a discrete gust.
     * @param {number} amplitude
     * @param {number} duration
     * @returns {boolean}
     */
    injectGust(amplitude, duration) {
        const ret = wasm.wasmsim_injectGust(this.__wbg_ptr, amplitude, duration);
        return ret !== 0;
    }
    /**
     * Reduces max thrust to `factor` (clamped to `[0, 1]`).
     * @param {number} factor
     * @returns {boolean}
     */
    injectThrustLoss(factor) {
        const ret = wasm.wasmsim_injectThrustLoss(this.__wbg_ptr, factor);
        return ret !== 0;
    }
    /**
     * Starts a run. `config` is a configuration name (`"easy"`, `"storm"`, ...); `seed` is a
     * `BigInt` on the JS side.
     * @param {string} config
     * @param {bigint} seed
     */
    constructor(config, seed) {
        const val2 = BigInt.asIntN(64, seed);
        const ptr0 = passStringToWasm0(config, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmsim_new(ptr0, len0, val2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmSimFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Outcome name (empty while running).
     * @returns {string}
     */
    outcomeName() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmsim_outcomeName(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Outcome code (0 while running).
     * @returns {number}
     */
    outcome() {
        const ret = wasm.wasmsim_outcome(this.__wbg_ptr);
        return ret;
    }
    /**
     * The recorded run as a URL-safe replay string.
     * @returns {string}
     */
    replay() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmsim_replay(this.__wbg_ptr);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Score (0 unless landed).
     * @returns {number}
     */
    score() {
        const ret = wasm.wasmsim_score(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Seed of the run (`BigInt`).
     * @returns {bigint}
     */
    seed() {
        const ret = wasm.wasmsim_seed(this.__wbg_ptr);
        return BigInt.asUintN(64, ret);
    }
    /**
     * Advances one tick with quantized inputs (`0..=254`, 127 = neutral).
     * Returns the outcome code (0 while running).
     * @param {number} throttle
     * @param {number} gimbal
     * @param {number} rcs
     * @returns {number}
     */
    step(throttle, gimbal, rcs) {
        const ret = wasm.wasmsim_step(this.__wbg_ptr, throttle, gimbal, rcs);
        return ret;
    }
    /**
     * Every observable quantity; see [`telemetry_fields`].
     * @returns {Float64Array}
     */
    telemetry() {
        const ret = wasm.wasmsim_telemetry(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * Ticks simulated so far.
     * @returns {number}
     */
    tick() {
        const ret = wasm.wasmsim_tick(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Static vehicle and scenario values; see [`vehicle_info_fields`].
     * @returns {Float64Array}
     */
    vehicleInfo() {
        const ret = wasm.wasmsim_vehicleInfo(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
}
if (Symbol.dispose) WasmSim.prototype[Symbol.dispose] = WasmSim.prototype.free;

/**
 * Name of an outcome code (empty for 0 or unknown codes).
 * @param {number} code
 * @returns {string}
 */
export function outcomeName(code) {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.outcomeName(code);
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * Physics version of this build.
 * @returns {number}
 */
export function physicsVersion() {
    const ret = wasm.physicsVersion();
    return ret;
}

/**
 * Names of the telemetry values, in array order.
 * @returns {string[]}
 */
export function telemetryFields() {
    const ret = wasm.telemetryFields();
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * Names of the vehicle-info values, in array order.
 * @returns {string[]}
 */
export function vehicleInfoFields() {
    const ret = wasm.vehicleInfoFields();
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_208446807d0d1e30: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./icarus_wasm_bg.js": import0,
    };
}

const WasmControllerFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmcontroller_free(ptr, 1));
const WasmReplayFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmreplay_free(ptr, 1));
const WasmSimFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmsim_free(ptr, 1));

function _assertClass(instance, klass) {
    if (!(instance instanceof klass)) {
        throw new Error(`expected instance of ${klass.name}`);
    }
}

function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('icarus_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
