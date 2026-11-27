// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/error.js
/**
* Thrown by a tracked read whose value is currently pending (an async memo /
* `createSignal(asyncFn)` / projection / store derivation that hasn't settled
* yet). Surfacing through the reactive graph is what suspends the consumer
* scope — the nearest enclosing `<Loading>` boundary catches the throw and
* renders its fallback until the source resolves.
*
* App code rarely catches this directly; `<Loading>` is the canonical
* handler. The error type is exposed for advanced cases — e.g. interop layers
* that bridge Solid's pending-throw protocol to a different async strategy,
* or tests that want to assert on the suspension shape.
*
* @example
* ```ts
* // Advanced: distinguish "not ready yet" from a real error in custom
* // boundary plumbing. App code should rely on `<Loading>` / `<Errored>`.
* try {
*   const value = readReactiveSource();
* } catch (err) {
*   if (err instanceof NotReadyError) throw err; // re-throw to suspend
*   reportError(err);
* }
* ```
*/
var NotReadyError = class extends Error {
	constructor(r) {
		const o = Error;
		const t = o.stackTraceLimit;
		if (t) o.stackTraceLimit = 0;
		super();
		if (t) o.stackTraceLimit = t;
		this.source = r;
	}
};
var StatusError = class extends Error {
	constructor(r, o) {
		try {
			var t = String(o instanceof Error ? o.message : o);
		} catch {}
		super(t, { cause: o });
		this.source = r;
	}
};
/** Return the user's error from an internal status wrapper. */ function unwrapStatusError(r) {
	return r instanceof StatusError ? r.cause : r;
}
var NoOwnerError = class extends Error {
	constructor() {
		super("");
	}
};
var ContextNotFoundError = class extends Error {
	constructor() {
		super("");
	}
};
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/constants.js
var REACTIVE_MANUAL_WRITE = 1024;
/** L2, rule 3 — the node's LAST pass was a render effect's read of the
* future as committed (`frameRead`): the frame shows the committed world
* beside a future it also derives from, and re-derives at the landing.
* Survives its own pass's wipe; the next pass's wipe clears it (a pass that
* re-derived the frame — in the future, or without the held read — owes the
* landing nothing). The landing consumes it (the transaction's `_reruns`). */ var REACTIVE_FRAME_READ = 2048;
/**
* A dependency write landed while this subscriber was mid-recompute — a
* nested pull committed beneath one of its reads (#3037). The heap refuses
* RECOMPUTING nodes, so recompute's tail consumes this latch and reschedules:
* values the pass read before the nested commit are stale. Only set for
* links validated this pass (gen-current): a write to an untouched link is
* either re-read later in the pass (fresh) or trimmed with it (not a dep).
*/ var REACTIVE_MISSED_WAKE = 4096;
/** A `refresh()` asked this node to re-ask its question (A19 exc. 2, A24):
* consumed by the next pass, which — going pending — classifies its flight
* quiet (`_x._reask`). */ var REACTIVE_REASK = 8192;
/** The pass was served a node's ambient staging — written this flush, not
* held. If the flush parks, the pass is the frame's with it (the same sync
* frame as the async): a verdict read cannot break it out. Per pass. */ var REACTIVE_STAGED_READ = 16384;
/** The pass entered a verdict window (`isPending`/`latest`). Per pass: a
* pass that did not keeps CONFIG_VERDICT no longer — the frame-reader
* posture lasts exactly as long as the probing does. */ var REACTIVE_PROBED = 32768;
/** Lanes — the node (a lane's member) was dirtied by the lane's own
* re-staging (a re-guess, lane work re-derived): its next pass is the
* lane's from the start (`recompute`), not a stale reader's re-run by an
* unrelated write (#3460). Consumed by the pass. */ var REACTIVE_LANE_DIRTY = 65536;
/** Lanes (plan sec. 28) — the pass read a lane's value as lane work (`enterLane`): a
* tracked derivation's read of displayed optimism, a verdict read routed
* into the holder's verdict lane. A pass in a lane's seat that read none of
* its world has left the lane (`recompute`'s tail). Per pass. */ var REACTIVE_LANE_READ = 1 << 17;
/** Lanes (plan sec. 28) — a render effect in the frame's seat was served the screen
* for a lane's node (`laneRead`: a stale reader of a lane that has not
* shown). Its pass computing exactly what it last applied has nothing to
* run — an effect has no comparator, and the guess's notification is not a
* change it can see. Per pass. */ var REACTIVE_SCREEN_READ = 1 << 18;
/** A verdict reader whose probe was answered before the flush had a
* transaction (verdict.ts `watchVerdict`): the seam re-runs it even if a
* later read of the same pass routed it into a verdict lane — that was not
* the probe's answer (lanes.ts). Per pass. */ var REACTIVE_PROBE_UNANSWERED = 1 << 19;
/** The pass opened a verdict window of its own (`isPending`/`latest`) — not
* only read a verdict memo (F-6, core.ts `read`). An async memo whose pass
* did not is D-25's hold work while its flight is up (verdict.ts
* `holdWork`). Per pass. */ var REACTIVE_WINDOW = 1 << 21;
/** #4544: a render effect born into a hold read a settled verdict reader's
* value this pass (core.ts `read`). Per pass: `recompute`'s tail keeps it as
* CONFIG_AHEAD. */ var REACTIVE_AHEAD = 1 << 20;
/** An observation-lifecycle node found unobserved by a settle (#2934) while
* a pass of it was already queued — a source's landing re-enqueued the
* `_blocked` reader it walks (`settlePendingSource`). The release waits for
* that pass: a memo nobody read has still produced what the flushes it
* missed gave it (D-22, #4474), so the queued pass runs, then `recompute`'s
* tail releases the node. Survives the head wipe; the tail consumes it. */ var REACTIVE_RELEASE_AFTER = 1 << 22;
/** A computed its own owner reads (a memo reading the memo it created): the
* owner sits below it (heights put owners first), so a wake of it wakes the
* owner too — the owner's pass re-creates it and is what its readers see. */ var REACTIVE_OWNER_READS = 1 << 23;
/** A member of the uncommitted frame a held pass built (ruling A): set at
* the park seam on every computed under a staged node (`holdFrame`). Never
* shown, it has no screen: its reads are its transaction's, whichever flush
* runs it (`bornInto`, #4010). Cleared by its commit. */ var CONFIG_HELD_FRAME = 1 << 20;
/** A15's reveal corollary (#3305): a commit published this flight's inputs
* beneath it — the node was pending, nothing staged, when it committed — so
* its committed value is torn against the visible frame. A render effect
* revealing it cannot be a stale reader: it observes the flight (pends,
* holds) instead of showing the pre-flight value. Outlives the flight that
* earned it for as long as the node stays pending, and no longer: the
* commit that lands a value clears it. */ var CONFIG_INPUTS_PUBLISHED = 1024;
/** D-41: the staged value in `_pendingValue` is an error — an
* answer of the held frame, published at its landing like a value. */ var CONFIG_STAGED_ERROR = 1 << 21;
/** The node's pass read a verdict (`isPending`/`latest`): a dependency going
* pending is a question for its next pass — the verdict changed — so the
* propagation re-derives it instead of marking it pending (as a kept-tail
* link does, A30). Set at the window, never cleared: a reader that stopped
* asking re-derives once and goes pending through its own read. The same
* bit as REACTIVE_PROBED: a pass's probe (or a read of a verdict memo,
* core.ts `read`) carries into the config at its end without a shift. */ var CONFIG_VERDICT = 32768;
/** A dependency's status is a question for this node's pass, not a fact
* about its current one: the propagation re-derives it instead of marking
* it, for errors as for pending (as CONFIG_VERDICT). A boundary's output
* (show the content, or the fallback) and its `on` node (boundaries.ts); a
* promise over an expression (`resolve`/`until`, signals.ts: the pass reads
* the error and rejects, or re-asks a pending source). */ var CONFIG_REDERIVE = 16384;
/** A28 (4): the node was written inside a recompute that ran OUTSIDE a flush
* (a creation-time compute — boundary machinery, a mapArray's first run). Such
* a write is promoted at that recompute's end: readers in the same block see
* it. Cleared when the next flush begins; set only on that rare path. */ var CONFIG_PROMOTED = 1 << 22;
/** The frame (rule 3, D-3): a render effect (set at creation, as
* `EFFECT_RENDER << 23` — keep the two in step), and a boundary's tree and
* output (boundaries.ts) — structure between the content and the render
* effect that shows it, not a user derivation of the content. Outside a
* hold's own flush it reads that hold's values as committed and is
* re-derived at its landing, and a re-pass of it publishes mainline: it
* joins nothing, so two mounts under one boundary made in separate flushes
* keep their holds apart (D-4, S-5 rows 1′–3′, #4283). */ var CONFIG_FRAME = 1 << 23;
/** A render effect created by a pass that probed (`isPending`/`latest`) —
* the mount a display-ahead `Show` opens (S-46, D-25). Stamped at its first
* pass; its first read of a hold's staging or flight is born held, not a
* D-3 leaf of the screen, and the verdict lane that opened it reveals with
* the landing (lanes.ts `mountPending`). */ var CONFIG_MOUNT_AHEAD = 1 << 24;
/** The node's last answering pass registered a flight: an async memo. Kept
* by the verdict engine alone (verdict.ts `holdWork`), which reads it. */ var CONFIG_ASYNC = 1 << 29;
var NOT_PENDING = {};
var NO_SNAPSHOT = {};
var SUPPORTS_PROXY = typeof Proxy === "function";
var defaultContext = {};
/**
* Brand symbol used by `Refreshable<T>` values (projection stores, async
* memos) to expose their underlying computation to `refresh()`. Not part of
* the user-facing API.
*
* @internal
*/ var $REFRESH = Symbol("refresh");
var NewSet = Set;
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/owner.js
function markDisposal(e) {
	let n = e.pe;
	while (n) {
		n.R |= 32;
		markDisposal(n);
		n = n.Ge;
	}
}
function dispose(e) {
	e.l &= -33;
	unobserved(e);
}
var cleanupError;
/** Runs a cleanup or `unobserved` hook; a throw is collected, not raised. @internal */ function runCleanup(e) {
	try {
		e();
	} catch (e) {
		cleanupError ||= [e];
		schedule();
	}
}
/** Rethrows the error `runCleanup` collected, once; `drop` discards it. @internal */ function rethrowCleanupError(e) {
	const n = cleanupError;
	cleanupError = void 0;
	if (n && !e) throw n[0];
}
function disposeChildren(e, n = false, r) {
	const t = e.R;
	if (t & 64) return;
	if (n) {
		if (!r && e.T !== null && (e.T.me !== null || e.T.Le !== null)) disposeChildren(e, false, true);
		e.R = t | 64;
		if (e.X) {
			clearInFlight(e);
			if (e.m & 1 && e.T?.Re != null || t & 2048 || pendingNodes.length) schedule();
		}
	}
	let l = r ? e.T.me : e.pe;
	if (r) e.T.me = null;
	else e.pe = null;
	while (l) {
		l.l &= -33;
		deleteFromHeap(l, dirtyQueue);
		clearDeps(l);
		l.Me = l;
		disposeChildren(l, true);
		l = l.Ge;
	}
	if (!r) e.be = 0;
	if (n && !r && !(t & 32) && e._parent !== null && !(e._parent.R & 64)) {
		const n = e.Me;
		const r = e.Ge;
		if (n !== null) n.Ge = r;
		else e._parent.pe = r;
		if (r !== null) r.Me = n;
		e.Me = null;
	}
	runDisposal(e, r);
	if (n && e.ze) {
		const n = e.ze;
		e.ze = void 0;
		runCleanup(n);
	}
}
function linkChild(e, n) {
	const r = e.pe;
	n.Me = null;
	n.Ge = r;
	if (r !== null) r.Me = n;
	e.pe = n;
}
function runDisposal(e, n) {
	const r = n ? e.T.Le : e.ke;
	if (!r) return;
	if (n) e.T.Le = null;
	else e.ke = null;
	if (Array.isArray(r)) for (let e = r.length - 1; e >= 0; e--) runCleanup(r[e]);
	else runCleanup(r);
}
function childId(e, n) {
	while (e.l & 4 && e._parent) e = e._parent;
	if (e.id != null) return formatId(e.id, n ? e.be++ : e.be);
	throw new Error();
}
/**
* Allocates and returns the next stable child id for `owner`. Used by
* hydration plumbing and `createUniqueId`. Not part of the user-facing API.
*
* @internal
*/ function getNextChildId(e) {
	return childId(e, true);
}
/**
* The id a freshly-created node inherits: an explicit `options.id` wins;
* transparent nodes share their parent's id; otherwise the parent's next
* child id is consumed (or `undefined` outside an id-carrying tree).
*/ function inheritId(e, n, r) {
	return e?.id ?? (n ? r?.id : r?.id != null ? getNextChildId(r) : void 0);
}
function formatId(e, n) {
	const r = n.toString(36), t = r.length - 1;
	return e + (t ? String.fromCharCode(64 + t) : "") + r;
}
/**
* Returns the current reactive **owner** — the lifecycle node that the next
* `cleanup()` / `onCleanup()` / `createSignal()` etc. will be attached to.
*
* Returns `null` if called outside any owner. Capture the owner with
* `getOwner()` and re-enter it later with `runWithOwner(owner, fn)` to attach
* disposables created from a callback (event handler, async resolution, etc.)
* back to a component's lifecycle.
*
* @example
* ```ts
* function defer<T>(fn: () => T) {
*   const owner = getOwner();
*   queueMicrotask(() => runWithOwner(owner, fn));
* }
* ```
*/ function getOwner() {
	return context;
}
/**
* Low-level: registers `fn` as a disposal callback on the current owner.
* Most code should use `onCleanup()` from `solid-js`, which adds dev-mode
* checks. `cleanup()` is the unchecked primitive used by internals; `owner`
* (internal) targets a specific owner's disposal list instead of the ambient
* one.
*/ function cleanup(e, n = context) {
	if (!n) return e;
	if (!n.ke) n.ke = e;
	else if (Array.isArray(n.ke)) n.ke.push(e);
	else n.ke = [n.ke, e];
	return e;
}
function disposeRootSelf(e = true) {
	disposeChildren(this, e);
	if (cleanupError && !globalQueue.Y) rethrowCleanupError();
}
/**
* Creates a fresh owner attached as a child of the current owner (or as a
* detached root if there is none). Used by framework internals to group
* cleanups; app code should use `createRoot()` (host a reactive scope outside
* a component) or `runWithOwner()` (re-enter a captured owner).
*
* @internal
*/ function createOwner(e) {
	const n = context;
	const r = e?.transparent ?? false;
	const t = {
		id: inheritId(e, r, n),
		l: r ? 4 : 0,
		R: 0,
		Qe: true,
		Ke: n?.Qe ? n.Ke : n,
		pe: null,
		Ge: null,
		Me: null,
		ke: null,
		A: n?.A || defaultContext,
		be: 0,
		T: null,
		_parent: n,
		dispose: disposeRootSelf
	};
	if (n) linkChild(n, t);
	return t;
}
/**
* Creates a reactive root — an owner scope with its own `dispose()`. A root
* created inside an existing owner is owned by it and is disposed when the
* parent is disposed; call `dispose()` to tear it down earlier. To create a
* root that outlives its creator, detach explicitly:
* `runWithOwner(null, () => createRoot(...))`. Pass `id` to seed hydration
* ids for the tree it owns.
*
* `dispose()` tears down every signal, memo, effect, and `onCleanup`
* registered inside the root.
*
* Use this to host long-lived reactive scopes outside of a component (custom
* controllers, app bootstrapping, tests). Inside a component, prefer
* letting Solid's component lifecycle own things.
*
* @example
* ```ts
* // At module level there is no owner, so this root lives until disposed.
* const dispose = createRoot(dispose => {
*   const [n, setN] = createSignal(0);
*   createEffect(() => n(), value => console.log(value));
*   setInterval(() => setN(x => x + 1), 1000);
*   return dispose;
* });
*
* // Later, to tear everything down:
* dispose();
*
* // Inside an owner (component, effect, another root), detach explicitly
* // if the root must outlive its creator:
* const detached = runWithOwner(null, () => createRoot(d => d));
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/advanced/owner-introspection/create-root
*/ function createRoot$1(e, n) {
	const r = createOwner(n);
	return runWithOwner(r, () => e(disposeRootSelf.bind(r, true)));
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/scheduler.js
var laneReadHook = null;
var laneStageHook = null;
var laneOutcomeHook = null;
var laneWriteHook = null;
var applyGuessesHook = null;
var laneSeamsHook = null;
var laneCorrectionsHook = null;
var endLanesHook = null;
var lanesBlockedHook = null;
/** R5 (verdict.ts: the seam parks a frame flight of a reader that reads
* ahead): the landing's re-derive of the reader adopts the flight instead
* (`adoptParked`; true: adopted, nothing to queue). */ var laneAdoptHook = null;
/** core.ts `frameRead` served lane work or a verdict reader a held node's
* committed value (lanes.ts `laneServed`). */ var laneServedHook = null;
/** A guess was written (guesses.ts `optimisticWrite`): the arms only a guess
* reaches (CONFIG_GUESS) — a build without `createOptimistic` or
* `createOptimisticStore` never sets it, and its bundler folds them. */ var guessing = false;
var catchHook = null;
var freshHook = null;
var hiddenHook = null;
var boundarySeamHook = null;
var heldRunHook = null;
function installBoundaryHooks(e, o, n, t, l) {
	catchHook = e;
	freshHook = o;
	hiddenHook = n;
	boundarySeamHook = t;
	heldRunHook = l;
}
/** `@solidjs/web`'s head registry: told when a boundary swaps between its
* fallback and its content, and asks whether a registration's node is
* behind a fallback — content there is not on screen (F-3), nor are its
* head tags (#4873). Never set without the registry. */ var swapHook = null;
/** Store (store/store.ts): `park` — the flush parked into `t`: the store
* materializes and holds the container node of every staging that had none
* (a staging needs the node as its home only when something can read the
* frame through it; a hold can); `commit` — fold the pending backings whose
* container nodes this flush committed (the owned-raw model's one mutation
* point). */ var storeParkHook = null;
var storeCommitHook = null;
/** `affects()` marks (affects.ts): the releases at a landing and at the seam
* (ambient marks). */ var releaseMarksHook = null;
var releaseAmbientMarksHook = null;
/** Verdicts (verdict.ts). */ var observeFlightHook = null;
/** D-25's hold work (verdict.ts `holdWork`): on `source` going pending,
* whether verdict reader `n` waits on it instead of re-deriving. */ var holdWorkHook = null;
/** D-41's staged-error mark (verdict.ts `stageMark`): the settle walk's
* reached node `n` carries staged error source `el`'s staging. */ var stageMarkHook = null;
/** #4417 (verdict.ts `keepReaders`); a landing's held re-derivation run (verdict.ts `attachWaits`). */ var keepReadersHook = null;
var attachHook = null;
/** #4544 (verdict.ts). Null without the verdict engine. */ var holdStagingHook = null;
/** D-8 (verdict engine), at the flush: the readers a tick netting to its
* starting value woke are let go (verdict.ts `revert`). */ var revertHook = null;
/** Verdict engine, a pass's head (D-22, D-41: the held error `latest` keeps
* showing) and, with `tail`, its end
* (A19 exc. 2: whether it asked the committed question again). */ var passHook = null;
/** External-source bridge (wired by enableExternalSource(); undefined while
* no config is active — including after _resetExternalSourceConfig()). */ var wireExternalSourceHook = void 0;
var externalUntrackHook = void 0;
/** Live transactions — opened, unmerged, not landed. Scanned at every seam
* while non-empty; nothing on the plain path. */ var transactions = [];
/** A transaction (listed here) or a lane (lanes.ts lists its own). */ function newTransaction(e, o = null) {
	const n = {
		ln: [],
		rn: [[], []],
		fn: [],
		eo: null,
		_parent: o,
		P: e,
		Pe: null,
		tt: 0,
		nt: false,
		nn: null,
		Ue: false,
		un: false,
		I: null
	};
	if (!e) transactions.push(n);
	return n;
}
/** The lane the running pass is work of; set at `recompute`'s head from the
* node, moved by a derivation's lane read, saved and restored around the
* pass. */ var passLane = null;
function setPassLane(e) {
	passLane = e;
}
/** The transaction this flush parks into: set by the first join, merged
* with every further one. Consumed at the seam. A join outside a flush (a
* mount's pending observer, a write to a held node, an action opening)
* schedules the seam that consumes it: membership is the tick's — the same
* synchronous frame — and the next tick's writes are not this one's. */ var flushTransaction = null;
/** The transaction the passes running OUTSIDE a flush this tick derive from
* (a mainline mount, a mainline re-pass): the passes' own (A29, creation-
* time form — "the entry is the pass's alone"): their results are staged
* into it, and nothing else in the tick is — a write made after the mount
* is a mainline write, a render effect mounted beside it a stale reader.
* Inside a flush, or in a tick that already has its transaction (an
* action's body), the frame joins instead (`flushTransaction`) — except a
* first pass a loading boundary that has not shown content catches (`own`,
* A29's boundary exemption, #3540): it is the boundary's, not the tick's,
* and a flush that has joined nothing keeps it pass-scoped as outside one.
* Cleared by the flush the join schedules, and at the end of a flush that
* set it. */ var passTx = null;
function joinPassTx(e, o) {
	if (globalQueue.Y && !o || flushTransaction !== null) return joinFuture(e);
	if (passTx === null) passTx = resolveTx(e);
	else merge$1(resolveTx(e), passTx);
	schedule();
}
/** The transaction holding a node (CONFIG_HELD set), resolved through
* merges; the path is compressed. */ function txOf(e) {
	return e.T.Re = resolveTx(e.T.Re);
}
/** `t` resolved through merges while it is still parked or open; null once
* it has landed. */ function liveTx(e) {
	e = resolveTx(e);
	return transactions.indexOf(e) !== -1 ? e : null;
}
function resolveTx(e) {
	while (e.eo !== null) e = e.eo;
	return e;
}
function joinFuture(e) {
	if (laneStageHook && e?.P) return;
	const o = flushTransaction;
	if (o === null) flushTransaction = e === null ? newTransaction(false) : resolveTx(e);
	else if (e !== null) merge$1(resolveTx(e), o);
	if (!globalQueue.Y) schedule();
}
/** `t` merges into `f`: the work that touched both entangles them (A15).
* A lane never merges: it is a sub-frame, not a peer — its work is routed
* per pass (`passLane`). */
/** #4777: the merges made since a pass adopted the flush's hold (core.ts
* `adopter`), as [t, f._acted before]: a restart gives them back too. */ var adopted = [];
function merge$1(e, o) {
	e = resolveTx(e);
	o = resolveTx(o);
	if (e === o || e.P || o.P) return;
	if (observeFlightHook && adopter) adopted.push(e, o.nt);
	e.eo = o;
	o.tt += e.tt;
	o.nt ||= e.nt;
	append(o.ln, e.ln);
	append(o.rn[0], e.rn[0]);
	append(o.rn[1], e.rn[1]);
	append(o.fn, e.fn);
	if (e.I !== null) append(o.I ??= [], e.I);
	transactions.splice(transactions.indexOf(e), 1);
}
/** A15: a hold is a property of the async node — observed pending by a
* render reader. A transaction is blocked while a node it holds, in flight,
* has one: a pending render effect (the frame itself), or a pending held
* node a render effect reads. A stale reader served the committed value
* never went pending, but derives from the flight all the same (#3494) and
* is still linked to it; a memo between them is pending, and held, too — so
* one hop of `_subs` is the chain. Reads of the reader's LAST pass only (the
* link's generation is the pass's): a tail kept for A30 — the committed
* frame's dependency, awaiting the run that retires it — is not a read of
* the flight, and a reader that stopped reading releases it (O3, #3494).
* An errored pass (NotReady included) did not stop: it never got there, and
* its full list stands (A30) — the reads it did not reach still observe. A
* flight nobody renders holds nothing (A29). Only the nodes `t` still owns
* count: one a lane took over since is the lane's to wait on. A guess whose
* own truth is in flight blocks the lane's parent, not the lane — it stands
* in for the flight (A17: "visible until its own fetch settles"). */ function blocked(e) {
	const o = judge;
	judge ??= e;
	const n = e.tt !== 0 || blockedBy(e.ln, e) || !!lanesBlockedHook?.(e);
	judge = o;
	return n;
}
var judge = null;
/** A source the pending node waits on that is `t`'s (held by it, or by no
* one) — not another transaction's or lane's work. Itself, when it is the
* source. */ function ownSource(e, o) {
	const n = e.T?.se;
	if (n === void 0) return true;
	for (const e of n) {
		const n = e.T?.Re;
		if (n == null || resolveTx(n) === o) return true;
	}
	return false;
}
function blockedBy(e, o, n = false) {
	for (let t = 0; t < e.length; t++) {
		const l = e[t];
		if (!(l.m & 1) || l.R & 64 || l.l & 8192 || l.T.Re !== null && txOf(l) !== o || n && !ownSource(l, o) || guessing && o.P && l.T.se && reasks(l)) continue;
		if (l.i === 1) {
			if (!(observeFlightHook && l.l & -2147483648 && !o.P) && onScreen(l, judge ?? o)) return true;
			continue;
		}
		for (let e = l.o; e !== null; e = e.t) {
			const n = e.u;
			if ((n.i === 1 && n.m & 1 && !(observeFlightHook && n.l & -2147483648 && !o.P) || n.R & 2048 || n.l & 16384 && n.m === 1) && (e.Ne === n.de || n.T?.U != null) && !(n.R & 64) && onScreen(n, judge ?? o)) return true;
		}
	}
	return false;
}
/** A frame reader whose say counts for `t`'s hold — `t` the transaction
* being judged: not a zombie whose removal `t` stages (A15 #3463: a re-ask
* in the unmount frame lands its pending on the zombie it unmounts — the
* compiled <Show> of #3372; a zombie blocks every other judgment while it
* is visible, a lane's reveal included: only the commit that disposes it
* makes its say moot), and not behind a fallback (A33: a boundary showing its fallback is the display of
* everything under it, so a reader there is not on screen and holds
* nothing — boundaries.ts). */ function onScreen(e, o) {
	return !hiddenHook?.(e) && !(e.R & 32 && removalStagedBy(e, o));
}
/** A15 (#3463): a reader whose removal is staged — a zombie, parked by a
* pass awaiting its commit — is still on screen and live for every hold,
* except the transaction staging its removal: for that one its say is moot
* (done, and the commit disposes it; not done, and it stays parked). The
* staging transaction is the one holding the pass that parked the frame:
* the nearest non-zombie ancestor. */ function removalStagedBy(e, o) {
	while (e?.R & 32) e = e._parent;
	return e?.l & 256 && e.T?.Re != null && txOf(e) === resolveTx(o);
}
/** Unchanged passes this flush whose stale dependency tail awaits the
* flush's verdict (A30, #3469): trimmed when the flush commits, kept when
* it parks — the committed frame still derives from the previous pass's
* dependencies, and a write to one of them must reach the node until a
* committing pass replaces it. */ var heldTrims = [];
function heldTrim(e) {
	heldTrims.push(e);
}
/** Zombies popped from the dirty heap this flush (`deferZombie`). The seam
* decides their fate: a park cancels them (the writes that dirtied them are
* held with it); a commit runs the survivors — the ones whose owner is still
* awaiting its commit — in height order, after the commits that would have
* disposed them (#3546). No second heap: the list is the deferral. */ var deferredZombies = [];
function deferZombie(e) {
	deleteFromHeap(e, dirtyQueue);
	e.R &= -4;
	deferredZombies.push(e);
}
/** Put a staged node in a transaction: flagged, stamped, on its landing
* list. */ function holdNode(e, o) {
	e.l |= 256;
	list(e, o);
}
/** Put a node on a transaction's list, once: a node's `_transaction` is the
* transaction whose `_nodes` it is on (every site that sets one does the
* other), so a re-pass, a re-landing or a re-staging adds nothing. */ function list(e, o) {
	const n = ext(e);
	if (n.Re === o) return;
	n.Re = o;
	o.ln.push(e);
}
/** Hold the (uncommitted) frame under a held pass: every computed in the
* live child chain, recursively. Plain owners are walked through, not held
* — nothing reads or re-passes them. Once per park, over the parked frames
* only; recomputes pay nothing for it. A lane's node in the frame (listed on
* a lane: a verdict reader broken out of this very hold — display-ahead — or
* a derivation of a guess, CONFIG_OVERRIDE; a lane pass's effect) is the
* lane's, as the seam's own loop has it: "lane work never makes its node
* transaction work" (A15, #3698). Re-listed here it would carry the lane's
* value on the transaction's list, where the landing nulls its transaction
* and `dissolveLane` no longer finds it — a lane node with no lane, which the
* next read of it trips over (`laneRead` → `txOf`). Its frame is the lane's
* too (ruling A: a lane pass's children are the lane's), revealed and
* retired at the lane's seam. */ function holdFrame(e, o) {
	for (let n = e.pe; n !== null; n = n.Ge) {
		if (n.T?.Re?.P) continue;
		if (n.X !== void 0) {
			if (!(n.l & 256)) holdNode(n, o);
			n.l |= CONFIG_HELD_FRAME;
		}
		holdFrame(n, o);
	}
}
/** The nodes under `owner` a transaction other than `t` holds (boundaries.ts:
* what an earlier hold staged under a re-armed boundary). */ function heldUnder(e, o, n) {
	for (let t = e.pe; t !== null; t = t.Ge) {
		if ((t.l & 2304) === 256 && txOf(t) !== o) n(t);
		heldUnder(t, o, n);
	}
}
/** `n` leaves the hold it was staged in: its next pass publishes mainline. */ function unhold(e) {
	e.T.Re = null;
	e.l &= -257;
}
var dirtyQueue = {
	et: new Array(2e3).fill(void 0),
	p: false,
	Fe: 0,
	Et: 0
};
var clock = 0;
var scheduled = false;
var halted = false;
var haltNotified = false;
var syncDepth = 0;
/** @internal Action bodies on the stack (action.ts): `flush()` is refused
* inside one — the body's writes are its transaction's and commit when it
* settles; a drain mid-step cannot reveal them, and dev says so. Read live
* by `@solidjs/web`'s server function transport: a call made while it is
* nonzero is the action's mutation (#4913). */ var actionDepth = 0;
/** Provenance (A18, #3331): the question being asked — an action's
* sequence while a slice of its body and the flush that carries it run, 0
* otherwise. A guess is stamped with it (lanes.ts; a mainline guess takes a
* fresh sequence: the newest intent), a flight with the question that
* started it (async.ts; mainline is always the current question). An
* answer from an older question than the guess it lands on is stale: held
* silently, it does not move the graph. */ var question = 0;
function schedule() {
	if (halted) {
		notifyHalted();
		return;
	}
	if (scheduled) return;
	scheduled = true;
	if (!syncDepth && !globalQueue.Y) queueMicrotask(flush);
}
/**
* Permanently halts the reactive system. Called when a user error escapes
* every boundary — app state is undefined at that point, so scheduling stops
* entirely rather than limping along with a half-applied update.
*/
/**
* The key a root owner carries its client error hook under (`render`'s
* `onError`) — registered, so a runtime writes it with no import of the hook
* module (core/error-hooks.ts) and no property mangling in the way. Defined
* HERE, not there: a runtime that only writes the key must not retain the
* hook machinery (pay-for-use).
*/ var ROOT_ERROR_HOOK = Symbol.for("solid-js/root-error-hook");
var HALTED = "[REACTIVITY_HALTED]";
function haltReactivity(e) {
	if (halted) return;
	halted = true;
	rethrowCleanupError(true);
	let o = HALTED;
	const n = e !== void 0 && globalThis.reportError;
	n || e === void 0 ? console.error(o) : console.error(o, e);
	n && n(e);
}
function notifyHalted() {
	if (haltNotified) return;
	haltNotified = true;
	console.error(HALTED);
}
var GlobalQueue = class GlobalQueue {
	rn = [[], []];
	Y = false;
	flush() {
		if (this.Y) return;
		this.Y = true;
		resyncUnflushedCompanions();
		passLane = null;
		passTx = null;
		try {
			sweepDormant();
			if (revertHook) revertHook();
			runHeap(dirtyQueue, GlobalQueue._e);
			this.settle();
			clock++;
			scheduled = dirtyQueue.Et >= dirtyQueue.Fe || pendingNodes.length !== 0;
			this.run(1);
			this.run(2);
		} finally {
			this.Y = false;
			passTx = null;
		}
	}
	/** L2 — the seam: end of the pure phase. Commit this flush's staged nodes,
	* or park them with the transaction the flush joined; then land every
	* transaction no frame is waiting on. The landing flush is an ordinary
	* flush: the settle walk (async.ts) re-ran the parked readers in its pure
	* phase, and here no flight the transaction holds has a frame deriving
	* from it (`blocked`). */ settle() {
		if (laneCorrectionsHook?.()) runHeap(dirtyQueue, GlobalQueue._e);
		const e = flushTransaction;
		flushTransaction = null;
		applyGuessesHook?.(e);
		const o = e !== null && !e.P ? resolveTx(e) : null;
		if (o !== null) {
			const e = pendingNodes.length;
			for (let n = 0; n < e; n++) {
				const e = pendingNodes[n];
				if (!(e.l & 2304) && (e.T === null || e.T.Re === null || !e.T.Re.P)) {
					if (e.ue === NOT_PENDING && e.m & 4 && e.i !== 1) continue;
					if (e.ue !== NOT_PENDING && !(e.m & 5) && e.T?.me == null && e.T?.Le == null && !e.T?.Te && isSame(e, e.le, e.ue)) {
						e.ue = NOT_PENDING;
						e.l &= -129;
						continue;
					}
					holdNode(e, o);
				}
				if (e.l & 128) holdFrame(e, o);
			}
			pendingNodes.length = 0;
			storeParkHook?.(o);
			const n = deferredZombies.splice(0);
			if (observeFlightHook) {
				n.sort((e, o) => e.he - o.he);
				for (let e = 0; e < n.length; e++) if ((n[e].R & 96) === 32 && n[e].l & 32768) recompute(n[e]);
			}
		} else {
			commitPendingNodes();
			for (let e = 0; e < heldTrims.length; e++) {
				const o = heldTrims[e];
				if (o.T?.U == null && !o.Ae) trimStaleDeps(o);
			}
		}
		if (heldTrims.length) heldTrims.length = 0;
		const n = this.rn;
		let t = null;
		if (laneSeamsHook) {
			this.rn = t = [[], []];
			laneSeamsHook(o);
			if (stagedReaders.length) stagedReaders.length = 0;
		}
		this.rn = [[], []];
		for (let e = transactions.length - 1; e >= 0; e--) {
			const o = transactions[e];
			if (blocked(o)) continue;
			transactions.splice(e, 1);
			endLanesHook?.(o);
			land(o);
			e = transactions.length;
		}
		storeCommitHook?.();
		const l = o && liveTx(o);
		releaseAmbientMarksHook?.(l);
		const s = l !== null;
		for (let e = 0; e < 2; e++) {
			if (s) append(l.rn[e], n[e]);
			this.rn[e] = s || t?.[e].length || this.rn[e].length ? (t ? t[e] : []).concat(s ? [] : n[e], this.rn[e]) : n[e];
		}
		if (deferredZombies.length !== 0) {
			const e = deferredZombies.splice(0).sort((e, o) => e.he - o.he);
			for (let o = 0; o < e.length; o++) if (!(e[o].R & 64)) recompute(e[o]);
		}
		boundarySeamHook?.();
	}
	run(e) {
		const o = this.rn[e - 1];
		if (o.length) {
			this.rn[e - 1] = [];
			runQueue(o, e);
		}
	}
	enqueue(e, o, n = passLane) {
		if (e) (n?.P ? n : this).rn[e - 1].push(o);
		schedule();
	}
	/** Status reaching the root: pending is absorbed (the root mount defers —
	* dev records it for the ASYNC_OUTSIDE_LOADING_BOUNDARY FYI); an error is
	* unhandled (`false` → the caller halts).
	*
	* L2: this is where a transaction is registered. Pending that reaches an
	* observer (a render effect: the frame) is a frame that cannot show — the
	* flush parks, and the transaction waits on the flight while a frame
	* derives from it (`blocked`). Pending nobody observes holds nothing: a
	* memo in flight that no frame reads is not a frame waiting. (Base: the
	* queue's `_asyncReporters`, INV-3's one registration site.)
	*
	* A boundary between the observer and the root (boundaries.ts) is asked
	* first: a fallback catches what is not ready under it, and the root
	* never hears of it. */ notify(e, o, n, t) {
		if (catchHook?.(e, n & o, t)) return true;
		if (o & 1) {
			if (n & 1) {
				if (passLane === null) joinFuture(null);
			}
			return true;
		}
		return false;
	}
};
/** A15's stale readers: a frame whose LAST pass read a held node as
* committed re-derives on the landed world — next round, after the commits.
* One re-derived since (any later pass cleared the bit: in the transaction,
* or without the held read) owes nothing. A run this transaction stashed
* for it is void (#3322: an effect has one value slot, and the stale pass
* overwrote the value that run was for) — the re-derivation's run replaces
* it. Truthy when an effect re-derives (`land`). */ function reruns(e) {
	let o;
	for (let n = 0; n < e.fn.length; n++) {
		const t = e.fn[n];
		const l = t.T?.U?.source;
		if (t.R & 64 || t.m & 2 && (t.i || !(t.l & 8388608)) && l !== t && (l?.m ?? 2) & 2) continue;
		if (t.R & 2048 || observeFlightHook && t.l & 32768) {
			o = 1;
			if (!e.P) t.R &= ~REACTIVE_FRAME_READ;
			t.Ae = false;
			for (let e = t.pe; e !== null; e = e.Ge) if (e.i) e.Ae = false;
			laneAdoptHook?.(t);
			enqueueSub(t);
		}
	}
	e.fn.length = 0;
	return o;
}
/** The landing: the held frame becomes the frame. */ function land(e) {
	const o = reruns(e);
	if (releaseMarksHook && e.I !== null) releaseMarksHook(e.I);
	for (let o = 0; o < e.ln.length; o++) {
		const n = e.ln[o];
		if (n.T.Re === null || txOf(n) !== e) continue;
		n.T.Re = null;
		commitPendingNode(n);
	}
	if (flushTransaction === e) flushTransaction = null;
	if (o) globalQueue.rn[1].push(() => releaseQueues(e));
	else releaseQueues(e);
}
/** The held runs join this flush's effect phase after its own runs (the
* landing's re-passes, in height order): the frame's effects run as one
* pass would have queued them — a shell re-derived at the landing before a
* boundary swap held since the write (#3540's log order). */ function releaseQueues(e) {
	for (let o = 0; o < 2; o++) {
		append(globalQueue.rn[o], e.rn[o]);
		e.rn[o] = [];
	}
}
/** `a.push(...b)` without the argument-count limit. */ function append(e, o) {
	for (let n = 0; n < o.length; n++) e.push(o[n]);
}
/** Nodes staged this flush (`_pendingValue` set), committed at its end. */ var pendingNodes = [];
/** Held slots rewritten since the last flush, with the verdict engine (D-8: `revertHook`). */ var heldRewrites = [];
/** Passes that read a staging of this flush as the screen — lane work
* (core.ts `stagedRead`), a verdict reader before the frame's verdict
* (verdict.ts): if the frame parks they read a held write — re-derived next
* round (lanes.ts; a lane's runs wait that round). */ var stagedReaders = [];
/** A15's stale reader: `c` was served the committed value of a node `t`
* holds (a render effect, a verdict reader, lane work) and is re-derived
* after `t`'s landing (`_reruns`). Called per read of a held node, so `t`'s
* list holds one entry per such read, not one per pass: `reruns` re-runs the
* reader at its first entry and skips the rest by the cleared flag. (A dedupe
* here costs ~17-30 B minified in every client bundle, which the 10 KB
* compiled floor cannot take; the repeats are inert and short-lived — the
* list empties at the landing.) */ function staleReader(e, o) {
	o.fn.push(e);
	e.R |= REACTIVE_FRAME_READ;
}
function queuePendingNode(e) {
	pendingNodes.push(e);
	if (!globalQueue.Y) markUnflushedStaged();
}
/** §12d: bumped by every recompute and every new subscriber edge. A node's
* staged-rewrite skip is sound only while NOTHING recomputed or linked since
* its last notify — a mid-batch pull can clean a marked subscriber, and a
* skipped re-write would leave it stale. */ var notifyEpoch = 0;
function bumpNotifyEpoch() {
	notifyEpoch++;
}
function insertSubs(e) {
	e.we = notifyEpoch;
	const n = (e.l & 512) !== 0 && e.T?.De !== void 0;
	for (let o = e.o; o !== null; o = o.t) {
		const t = o.u;
		if (t.R & 4 && o.Ne === t.de && (o !== t._ || !e.X)) t.R |= REACTIVE_MISSED_WAKE;
		if (n && t.l & 8) {
			t.R |= 256;
			continue;
		}
		enqueueSub(t);
		if (t.R & 8388608) markNode(t._parent, 1);
	}
}
/** Every flight `c` waits on is a `refresh()` re-ask (`_reask`): its own,
* with no sources, or each source's, through a source that waits on
* another's flight (a projection over the re-asked memo, #4824). */ function reasks(e) {
	return [...e.T.se ?? [e]].every((o) => o === e ? o.T.Ve : reasks(o));
}
/** Lane work re-staged (lanes.ts; `recompute`): the node's subscribers are
* notified (`insertSubs`), and the lane's members among them re-derive as
* the lane's work (REACTIVE_LANE_DIRTY), their runs held with it — not as
* stale readers republishing the committed view (#3460). `l` is a lane, so
* it has a parent. A render effect on no lane is marked too: inert for its
* pass (`recompute` seats a lane only from its own `_x`), it is a live
* write if the effect becomes a zombie later this flush — an
* on-screen reader whose removal an adopted write stages follows the lane
* (the lane-membership ruling, 2026-10-05; `_update`).
*
* A render effect re-run by a verdict memo's change (`createMemo(() =>
* latest(x))`, CONFIG_VERDICT) is the verdict reader the same read inline
* makes it, for that pass (F-6; D-26 `[s(), L()]`, #4284): a frame reader
* of its other reads — a staging's screen, a flight's committed value. One
* an earlier propagation this flush seated in another lane leaves that
* seat: its pass starts from the frame's, as the inline effect's does, and
* `laneRead` re-derives it on the screen if that lane holds (`entered`). */ function laneDirty(e, o) {
	insertSubs(e);
	if (e.l & 4096) GlobalQueue.lo?.(e, o);
	for (let n = e.o; n !== null; n = n.t) {
		const t = n.u;
		let l = t.T?.Re, s = t.i === 1, u;
		if ((t.m & 5) === 1 && (l ? (t.l & 2304) === 256 : s) && (u = !!l && resolveTx(l) === resolveTx(o._parent), t.i ? s && !u && reasks(t) : u || reasks(t))) list(t, l = o);
		if (s && e.l & 32768) t.l |= CONFIG_VERDICT, t.R &= ~REACTIVE_LANE_DIRTY;
		if (l?.P ? sameLane(l, o) : t.i) t.R |= REACTIVE_LANE_DIRTY;
	}
}
/** An effect owes a run: marked, and its bound runner queued in its phase. */ function queueEffectRun(e) {
	e.Ae = true;
	globalQueue.enqueue(e.i, e.W ??= GlobalQueue.q.bind(null, e));
}
/** One lane, or two of one link group (#3335): one reveal unit. */ function sameLane(e, o) {
	return e === o || e.nn !== null && e.nn === o.nn;
}
/** A staged value becomes the node's value: truthy when one was staged. */ function applyStaged(e) {
	return e.ue !== NOT_PENDING && (e.le = e.ue, e.ue = NOT_PENDING);
}
function superseded(e) {
	return !(e.m & 4) && !!e.T?.Ee && !e.T.Ve && (e.ue = NOT_PENDING, true);
}
function commitPendingNode(e) {
	if (!e.X) {
		e.l &= -385;
		applyStaged(e);
		return;
	}
	const o = (e.m & 1) !== 0 && (e.ue === NOT_PENDING || superseded(e));
	const n = e.l & CONFIG_STAGED_ERROR;
	if (!o && e.T) e.T.Te = null;
	e.l = o ? e.l & -1048833 | CONFIG_INPUTS_PUBLISHED : e.l & -3147137;
	if (n) {
		const o = e.ue;
		e.ue = NOT_PENDING;
		e.ie = clock + 1;
		notifyStatus(e, 2, o);
	} else if (applyStaged(e)) {
		e.m &= -5;
		if (e.T != null) e.T.Ve = false, e.T.je = NOT_PENDING;
		if (e.i && e.i !== 3) queueEffectRun(e);
	}
	e.Ie = false;
	e.R &= ~REACTIVE_MANUAL_WRITE;
	if (e.T?.U == null) trimStaleDeps(e);
	if (!(e.m & 1)) e.m &= -5;
	if (!o && e.T != null && (e.T.me !== null || e.T.Le !== null)) GlobalQueue.Ce(e, false, true);
}
function commitPendingNodes() {
	for (let e = 0; e < pendingNodes.length; e++) {
		const o = pendingNodes[e];
		if (!(o.l & 2304)) commitPendingNode(o);
	}
	pendingNodes.length = 0;
}
var globalQueue = new GlobalQueue();
function flush(e) {
	if (actionDepth > 0) return e ? e() : void 0;
	if (e) {
		syncDepth++;
		try {
			return e();
		} finally {
			try {
				flush();
			} finally {
				syncDepth--;
			}
		}
	}
	if (globalQueue.Y) return;
	if (halted) return;
	while (scheduled) globalQueue.flush();
	rethrowCleanupError();
}
function runQueue(e, o) {
	for (let n = 0; n < e.length; n++) e[n](o);
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/heap.js
/**
* Schedule one subscriber to re-run on the next flush: inserted into the
* dirty heap with the `_min` cursor pulled down. Tracked effects ride the
* heap too — the heap visit is their (empty) compute phase, which hands the
* callback to the user queue once the pass has committed (see
* GlobalQueue._update, #3291).
*/ function enqueueSub(e) {
	if (dirtyQueue.Fe > e.he) dirtyQueue.Fe = e.he;
	insertIntoHeap(e, dirtyQueue);
}
function actualInsertIntoHeap(e, t) {
	const E = (e._parent?.Qe ? e._parent.Ke?.he : e._parent?.he) ?? -1;
	if (E >= e.he) e.he = E + 1;
	const n = e.he;
	const I = t.et[n];
	if (I === void 0) t.et[n] = e;
	else {
		const t = I.We;
		t.ve = e;
		e.We = t;
		I.We = e;
	}
	if (n > t.Et) t.Et = n;
}
function insertIntoHeap(e, t) {
	let E = e.R;
	if (E & 12) return;
	if (E & 1) e.R = E & -4 | 10;
	else {
		e.R = E | 8;
		if (t.p) markNode(e);
	}
	if (!(E & 16)) actualInsertIntoHeap(e, t);
}
function insertIntoHeapHeight(e, t) {
	let E = e.R;
	if (E & 28) return;
	e.R = E | 16;
	actualInsertIntoHeap(e, t);
}
function deleteFromHeap(e, t) {
	const E = e.R;
	if (!(E & 24)) return;
	e.R = E & -25;
	const n = e.he;
	if (e.We === e) t.et[n] = void 0;
	else {
		const E = e.ve;
		const I = t.et[n];
		const i = E ?? I;
		if (e === I) t.et[n] = E;
		else e.We.ve = E;
		i.We = e.We;
	}
	e.We = e;
	e.ve = void 0;
}
function markHeap(e) {
	if (e.p) return;
	e.p = true;
	for (let t = 0; t <= e.Et; t++) for (let E = e.et[t]; E !== void 0; E = E.ve) if (E.R & 8) markNode(E);
}
function markNode(e, t = 2) {
	const E = e.R;
	if ((E & 3) >= t) return;
	e.R = E & -4 | t;
	for (let t = e.o; t !== null; t = t.t) markNode(t.u, 1);
}
function runHeap(e, t) {
	e.p = false;
	for (e.Fe = 0; e.Fe <= e.Et; e.Fe++) {
		let E = e.et[e.Fe];
		while (E !== void 0) {
			if (E.R & 8) t(E);
			else adjustHeight(E, e);
			E = e.et[e.Fe];
		}
	}
	e.Et = 0;
}
function adjustHeight(e, t) {
	deleteFromHeap(e, t);
	let E = e.he;
	for (let t = e.C; t; t = t.G) {
		const e = t.S;
		if (e.X && e.he >= E) E = e.he + 1;
	}
	if (e.he !== E) {
		e.he = E;
		liftOwned(e, E);
		for (let E = e.o; E !== null; E = E.t) if (E.u !== e._parent) insertIntoHeapHeight(E.u, t);
	}
}
/**
* A raised node's owned computations (through roots) move above it (#4848).
* The heap places a node above its direct owner only, at insert, so an owner
* raised after its children's birth left a grandchild at or below it, to run
* before the owner whose run disposes it. Paid when a height changes, never
* per insert. A child waiting in the heap keeps its seat this pass (its next
* insert lifts it above its owner); what it owns moves either way.
*/ function liftOwned(e, t) {
	for (let E = e.pe; E; E = E.Ge) if (E.Qe) liftOwned(E, t);
	else if (E.he <= t) {
		const e = E.R & 24;
		deleteFromHeap(E, dirtyQueue);
		E.he = t + 1;
		if (e) (e & 8 ? insertIntoHeap : insertIntoHeapHeight)(E, dirtyQueue);
		liftOwned(E, t + 1);
	}
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/graph.js
/** The store's shared slot-node release handler (store/store.ts installs it
* once) — a live binding read directly by the sweep site: no wrapper frame,
* no null check (a CONFIG_SLOT_NODE node existing implies the store module
* loaded and registered it). */ var slotUnobservedHook;
function unlinkSubs(e) {
	const n = e.S;
	const l = e.G;
	const o = e.t;
	const s = e.en;
	if (o !== null) o.en = s;
	else n.Ze = s;
	if (s !== null) s.t = o;
	else {
		n.o = o;
		if (o === null) {
			if (n.l & 4096) slotUnobservedHook(n);
			else if (n.T?.Ye) runCleanup(n.T.Ye);
			n.X && n.l & 32 && !(n.R & 32) && !(n.m & 1) && (deferredReleases ? deferredReleases.push(n) : unobserved(n));
		}
	}
	return l;
}
function trimStaleDeps(e) {
	const n = e._;
	let l = n !== null ? n.G : e.C;
	if (l !== null) {
		do
			l = unlinkSubs(l);
		while (l !== null);
		if (n !== null) n.G = null;
		else e.C = null;
	}
}
function clearDeps(e) {
	if (e.C) {
		e._ = null;
		trimStaleDeps(e);
	}
}
/**
* Last-one-out releases held back while a pass tears down the frame of an
* earlier pass that never committed (#4142). The pass is about to rebuild
* the same children, which read the same lazy nodes again. Released on the
* spot, a lazy async memo whose only reader was the old frame's child memo
* was torn down, re-ran on the new child's read, went pending, and the cycle
* repeated forever. `recompute` collects them around that teardown and
* releases what is still unobserved when the pass ends.
*/ var deferredReleases = null;
var deferReleases = (e) => deferredReleases = e;
function unobserved(e) {
	deleteFromHeap(e, dirtyQueue);
	clearDeps(e);
	disposeChildren(e, true);
}
/**
* Deferred dormancy for never-observed auto-dispose computeds (#3078).
*
* An untracked top-level read of a subscriber-less observation-lifecycle memo
* used to call unobserved() inline at the end of read(). That kept the leak
* closed (the compute links the memo into its deps' sub lists — without a
* teardown point a never-observed memo is retained by its sources forever;
* upstream alien-signals has exactly this retention), but it made reads
* destructive: each read disposed the node, the next read revived it with a
* full recompute in whatever ambient transition/lane context happened to be
* current, so consecutive reads could return different answers with no write
* in between.
*
* Instead, reads queue the node here and the scheduler sweeps at the top of
* the next flush (before runHeap, so a same-tick dirtying is reclaimed
* instead of recomputed). Reads become idempotent within a tick (the node
* stays alive and serves its cache, uniform with observed memos) while
* reclamation still happens within one microtask — the enqueue site arms
* schedule(), so a flush is guaranteed even when no other work is queued.
*/ var dormantNodes = new NewSet();
function sweepDormant() {
	if (dormantNodes.size === 0) return;
	for (const e of dormantNodes) if (!e.o && e.l & 32 && !(e.m & 1) && !(e.R & 96)) unobserved(e);
	dormantNodes.clear();
}
function link(e, n) {
	const l = n._;
	if (l !== null && l.S === e) return;
	let o = null;
	const s = n.R & 4;
	if (s) {
		o = l !== null ? l.G : n.C;
		if (o !== null && o.S === e) {
			o.Ne = n.de;
			n._ = o;
			return;
		}
	}
	const r = e.Ze;
	if (r !== null && r.u === n && (!s || r.Ne === n.de)) return;
	const t = n._ = e.Ze = {
		S: e,
		u: n,
		G: o,
		en: r,
		t: null,
		Ne: n.de
	};
	if (l !== null) l.G = t;
	else n.C = t;
	if (r !== null) r.t = t;
	else e.o = t;
	bumpNotifyEpoch();
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/async.js
function addPendingSource(e, n) {
	if (e.T?.se?.has(n)) return false;
	(ext(e).se ??= new NewSet()).add(n);
	return true;
}
function removePendingSource(e, n) {
	const t = e.T?.se;
	if (!t?.delete(n)) return false;
	if (!t.size) e.T.se = void 0;
	return true;
}
function clearInFlight(e) {
	if (e.T !== null) e.T.Ee = null;
}
function clearPendingSources(e) {
	if (e.T !== null) e.T.se = void 0;
}
function retryReaches(e, n) {
	for (let t = e.C; t; t = t.G) {
		const e = t.S;
		if (e === n || e.T?.se?.has(n)) return true;
	}
	return false;
}
/**
* A loading-window node hit an unready source (sync throw in recompute, or a
* NotReadyError-rejected flight): register for the source's settle — the
* settlePendingSource walk runs off `_pendingSources` + `_blocked` alone —
* with NO read-visible pending status and no downstream propagation. Commit
* #0 keeps serving.
*/ function parkLoadingWindow(e, n) {
	ext(e).fe = true;
	if (n.source) addPendingSource(e, n.source);
	if (!(e.m & 2)) setPendingError(e, n.source, n);
}
function setPendingError(e, n, t) {
	if (!n) {
		if (e.T !== null) e.T.U = null;
		return;
	}
	const r = t instanceof NotReadyError && t.source === n ? t : e.T?.U;
	ext(e).U = r instanceof NotReadyError && r.source === n ? r : new NotReadyError(n);
}
function forEachDependent(e, n) {
	for (let t = e.o; t !== null; t = t.t) n(t.u, t);
}
/** Each dependent reachable from `el`, depth first. `fn` sees every arrival,
* `seen` when an earlier branch already walked the node (a diamond); the
* node's dependents are walked once, on its first arrival unless `fn`
* returns false (then it stays unmarked: a later branch may walk it). */ function walkDependents(e, n) {
	const t = new NewSet();
	const visit = (e) => {
		const r = t.has(e);
		if (n(e, r) !== false && !r) {
			t.add(e);
			forEachDependent(e, visit);
		}
	};
	forEachDependent(e, visit);
}
function releaseIfSettledUnobserved(e) {
	if (e.X && e.l & 32 && !e.o && !(e.R & 32) && !(e.m & 1)) e.R & 8 ? e.R |= REACTIVE_RELEASE_AFTER : unobserved(e);
}
function releaseSettledDependents(e) {
	let n;
	walkDependents(e, (e, t) => {
		if (!t && !e.o && e.l & 32) (n ??= []).push(e);
	});
	if (n) for (const e of n) releaseIfSettledUnobserved(e);
}
/** D-41: an error a pass of a held node found is an answer of
* that frame — it ends the wait like a value and shows when a value would.
* Staged like one: `_pendingValue` carries it (CONFIG_STAGED_ERROR), readers
* in the hold derive from it (`serve` throws it), and the commit publishes
* it through the ordinary error path (`commitPendingNode` → `notifyStatus`),
* dependents included. Not for a lane pass, nor a node with no shown value
* (born held — its error has no frame to wait behind): those publish now,
* as before. Returns whether the error was staged. */ function stageError(e, n, t) {
	if (!(e.l & 256 || t && e.R & 16384 && globalQueue.Y && !e.rr) || passLane) return false;
	clearPendingSources(e);
	if (e.T) e.T.fe = false;
	if (!((e.m &= 6) & 2)) setPendingError(e);
	e.ue = n instanceof StatusError ? n : new StatusError(e, n);
	e.l |= 128 | CONFIG_STAGED_ERROR;
	settlePendingSource(e);
	schedule();
	return true;
}
function settleErroredDependents(e, n) {
	let t = false;
	walkDependents(e, (e, r) => {
		if (!r && e.T?.U === n) {
			enqueueSub(e);
			t = true;
		}
	});
	if (t) schedule();
}
function settlePendingSource(e, n = e) {
	removePendingSource(e, n);
	let t = false;
	let r;
	walkDependents(e, (o, s) => {
		if (s || n !== e && retryReaches(o, n) || !removePendingSource(o, n)) return false;
		o.ie = clock;
		const i = o.T?.se?.values().next().value;
		const f = o.m & 2;
		if (i) {
			if (!f) setPendingError(o, i);
		} else {
			o.m &= -2;
			if (!f) setPendingError(o);
			if (o.l & 256) joinFuture(txOf(o));
			if (o.T?.fe) {
				enqueueSub(o);
				t = true;
			} else if (storeParkHook) o.rr?.st();
			if (o.T !== null) o.T.fe = false;
			if (!o.o && o.l & 32) (r ??= []).push(o);
			stageMarkHook?.(o, e);
		}
	});
	if (r) for (const e of r) releaseIfSettledUnobserved(e);
	if (t) schedule();
}
function isThenable(e) {
	return e != null && typeof e === "object" && typeof e.then === "function";
}
/** Fire and clear a node's iterator-flight cancellation hook (#3122). */ function releaseFlightTeardown(e) {
	const n = e.T?.Se;
	if (n != null) {
		e.T.Se = null;
		n();
	}
}
function handleAsync(e, n, t, r) {
	let o = false;
	let s = false;
	if (typeof n === "object" && n !== null) untrack(() => {
		o = n[Symbol.asyncIterator];
		s = !o && isThenable(n);
	});
	if (!s && !o) {
		if (e.T !== null) {
			e.T.Ee = null;
			if (holdWorkHook) e.l &= ~CONFIG_ASYNC;
		}
		e.Ie = false;
		return n;
	}
	ext(e).Ee = n;
	if (holdWorkHook) e.l |= CONFIG_ASYNC;
	e.T.ce = question || 2147483647;
	e.T.se = void 0;
	let i;
	const handleError = (t) => {
		if (e.T?.Ee !== n) return;
		let o = t instanceof NotReadyError;
		if (o && e.Ie) {
			clearInFlight(e);
			parkLoadingWindow(e, t);
			e.ie = clock;
			return;
		}
		if (o || !stageError(e, t)) {
			notifyStatus(e, o ? 1 : 2, t);
			if (!o) disposeChildren(e, false, true);
		}
		if (o) settlePendingSource(e);
		e.ie = clock;
		if (!o) releaseSettledDependents(e);
		r?.(t, o);
	};
	const asyncWrite = (r, o) => {
		if (e.T?.Ee !== n) return;
		if (e.R & 2 && !(holdWorkHook && e.m & 4)) return;
		const s = holdWorkHook && pendingNodes.some((e) => e.ue !== NOT_PENDING);
		const i = e.m & 4;
		landStatus(e);
		if (t) {
			try {
				t(r);
			} catch (e) {
				handleError(e);
				return;
			}
			if (!(e.l & 256)) {
				e.T.Te = null;
				e.l &= ~CONFIG_INPUTS_PUBLISHED;
			}
			if (i) landStatus(e, true);
		} else setSignal(e, () => r);
		if (e.ue === NOT_PENDING) {
			e.Ie = false;
			trimStaleDeps(e);
		}
		settlePendingSource(e);
		schedule();
		if (o || !s) flush();
		o?.();
	};
	const settleAutodispose = () => {
		if (e.l & 32 && !e.o && !(e.m & 1)) {
			unobserved(e);
			return true;
		}
		return false;
	};
	const consumeIterator = (t, r) => {
		const o = t[Symbol.asyncIterator]();
		let s = false;
		let f = false;
		let u = !r;
		const close = () => {
			if (f) return;
			f = true;
			try {
				const e = o.return?.();
				if (isThenable(e)) e.then(void 0, () => {});
			} catch {}
		};
		cleanup(close, r);
		ext(e).Se = close;
		const iterateOrRelease = () => {
			try {
				if (!settleAutodispose()) iterate();
			} catch (e) {
				handleError(e);
			}
		};
		const iterate = () => {
			let t, r, l = false, a = false, S = true;
			const E = o.next();
			(isThenable(E) ? E : { then: (e) => void e(E) }).then((r) => {
				if (S && u) {
					t = r;
					l = true;
					if (r.done) f = true;
				} else if (e.T?.Ee !== n) return;
				else if (!r.done) {
					s = true;
					asyncWrite(r.value, iterateOrRelease);
				} else {
					f = true;
					if (s) {
						schedule();
						flush();
					} else asyncWrite(void 0);
					settleAutodispose();
				}
			}, (t) => {
				if (S && u) {
					r = t;
					a = true;
				} else if (e.T?.Ee === n) {
					f = true;
					handleError(t);
					settleAutodispose();
				}
			});
			S = false;
			if (a) {
				f = true;
				handleError(r);
				if (u) throw r;
				return true;
			}
			if (l && !t.done) {
				i = t.value;
				s = true;
				return iterate();
			}
			return l && t.done;
		};
		const l = iterate();
		u = false;
		return s || l;
	};
	let f = null;
	const flattenIfIterable = (e, n) => {
		let t = false;
		if (typeof e === "object" && e !== null) untrack(() => {
			t = e[Symbol.asyncIterator];
		});
		if (!t) return false;
		i = void 0;
		const r = consumeIterator(e, n);
		if (!n) f = r;
		return true;
	};
	if (s) {
		let t = false, r = false, o, s = true;
		n.then((r) => {
			if (s) {
				i = r;
				t = true;
			} else {
				try {
					if (e.T?.Ee === n && !(e.R & 64) && flattenIfIterable(r, e)) return;
					asyncWrite(r);
				} catch (e) {
					handleError(e);
				}
				settleAutodispose();
			}
		}, (e) => {
			if (s) {
				o = e;
				r = true;
			} else {
				handleError(e);
				settleAutodispose();
			}
		});
		s = false;
		if (r) {
			handleError(o);
			throw o;
		} else if (!t) f = false;
		else if (!flattenIfIterable(i)) e.Ie = false;
	}
	if (o) flattenIfIterable(n);
	if (f !== null) {
		if (!f) {
			if (e.Ie) return e.le;
			throw new NotReadyError(context);
		}
		e.Ie = false;
	}
	return i;
}
function clearStatus(e, n = false) {
	if (e.T?.se) clearPendingSources(e);
	if (e.T?.fe) e.T.fe = false;
	e.m = n ? 0 : e.m & 4;
	if (e.T?.U) setPendingError(e);
	const t = statusNotifierOf(e);
	if (t) t.call(e);
}
/**
* Status clear for a flight LANDING (asyncWrite). A landing answers the
* node's OWN question — it retires the node's self entry, not the pending
* state its sources propagated onto it. An input re-asked while this flight
* was up (a second write to the signal feeding `a` while `b`'s first flight
* is in the air, #3373) marks `b` pending on `a` by propagation, with `b`'s
* flight still current: nothing superseded it (the re-ask only changed `a`'s
* status, not yet its value), so the landing arrives, and a full clear made
* `b` answer with the stale value — the newer signal committed beside the
* older derived value (`2 / 1`) for the gap (#3376).
* With another source still pending the node stays derivatively pending on
* it; the landed value is written below (the staged answer is still the
* answer for the inputs it was asked with) and the input's own settle
* releases it, or its value change recomputes the node into a fresh flight.
* `_blocked` clears like a full clear: a landing that passed the `_inFlight`
* guard was not superseded by a re-run (recompute nulls `_inFlight` first),
* so the flag is the flight's own registration throw — the input settling
* unchanged must not re-run the node (an extra flight for the same inputs).
* The node is already STATUS_PENDING in that branch (only notifyStatus fills
* the set, with status; a loading-window park cannot coexist with a live
* flight since registration drops the set), so the flags only change when
* the first landing retires UNINITIALIZED. `_error` must move off self: a
* reader thrown NotReady(self) would park on a retired entry. Companions
* keep their verdict (pending before and after; the write re-syncs them).
*/ function landStatus(e, n = false) {
	const t = e.T?.se;
	if (t && (t.delete(e), t.size)) {
		e.T.fe = false;
		if (n) e.m = 1;
		setPendingError(e, t.values().next().value);
	} else clearStatus(e, n);
}
function notifyStatus(e, n, t) {
	if (n === 2 && !(t instanceof StatusError) && !(t instanceof NotReadyError)) t = new StatusError(e, t);
	const r = n === 1 && t instanceof NotReadyError && t.source;
	if (r) {
		if (e.m & 2) e.T.Te = e.T.U;
		addPendingSource(e, r);
	} else clearPendingSources(e);
	e.m = n | (n === 2 ? e.m & 12 ? 8 : 0 : n === 1 && e.m & 8 ? 4 : e.m & 4);
	if (r) setPendingError(e, r, t);
	else ext(e).U = t;
	if (guessing && n === 1 && e.l & 8192) {
		if (passLane === null) joinFuture(e.R & 8192 ? null : txOf(e)._parent);
		return;
	}
	const o = statusNotifierOf(e);
	if (o) {
		o.call(e);
		return;
	}
	propagateStatus(e, n, t);
}
/** The dependents' half of `notifyStatus`: `el`'s status reaches each
* subscriber as a propagated mark (or a re-derive). On its own for a store
* family's leaves, which are not the derive's dependents — the family
* propagates the derive's status from each leaf to the leaf's readers
* (store/projection.ts `wakeFamily`), exactly as a memo's would reach its. */ function propagateStatus(e, n, t) {
	const r = n === 1 && t instanceof NotReadyError && t.source;
	forEachDependent(e, (o, s) => {
		o.ie = clock;
		if (o.l & 16384 || holdWorkHook && (o.l & 32768 || r && o.l & 2097152) && !(r && holdWorkHook(o, e)) || n === 1 && s.Ne !== o.de) {
			if (n !== 1 && removePendingSource(o, e)) settlePendingSource(o, e);
			enqueueSub(o);
			schedule();
			return;
		}
		if (r && o.T?.se?.has(r)) {
			if (passLane === null && (o.l & 2304) === 256 && globalQueue.Y && !freshHook?.(o, r.ie === clock)) joinFuture(txOf(o));
			return;
		}
		if (r || n !== 1 && (o.T?.U !== t || o.T?.se)) {
			if (laneStageHook && passLane !== null) laneStageHook(o, passLane, true, e);
			else {
				queuePendingNode(o);
				if (n === 1 && (o.l & 2304) === 256 && !o.i) if (guessing && o.m & 1 && reasks(o)) unhold(o);
				else joinFuture(txOf(o));
			}
			notifyStatus(o, n, t);
			o.rr?.st(n, t);
		}
	});
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/core.js
GlobalQueue._e = (e) => {
	if (e.i === 3) {
		deleteFromHeap(e, dirtyQueue);
		e.Ae = true;
		globalQueue.enqueue(2, e.Z);
	} else if (e.R & 32 && !(e.R & 65536)) deferZombie(e);
	else if (laneStageHook && e.R & 32 && laneFrameMember(e)) {
		deleteFromHeap(e, dirtyQueue);
		e.R &= -65540;
	} else if (!(laneAdoptHook && e.T?.He && laneAdoptHook(e, 1))) recompute(e);
};
/** The zombie's frame was parked by lane work: the nearest non-zombie owner
* (the one whose pass parked it) carries a lane's derived value — or, an
* effect (no lane value: `laneStage`), is listed in a lane (an `insert()`
* hole's render effect). */ function laneFrameMember(e) {
	let t = e._parent;
	while (t.R & 32) t = t._parent;
	return (t.l & 10240) === 2048 || t.i && t.T?.Re?.P;
}
GlobalQueue.Ce = disposeChildren;
var tracking = false;
var context = null;
var snapshotCaptureActive = false;
/** The lane at the root of the running chain of first passes: the lane whose
* pass created the chain's first node (a mount), inherited by every first
* pass nested under it, whose seats are mainline (`recompute`, #4166). */ var laneRoot;
var snapshotSources = null;
function ownerInSnapshotScope(e) {
	while (e) {
		if (e.Oe) return true;
		e = e._parent;
	}
	return false;
}
function recompute(e, t = false) {
	bumpNotifyEpoch();
	const n = e.i;
	let o;
	let E = NOT_PENDING;
	const s = passLane;
	const l = laneRoot;
	const r = laneStageHook && (laneRoot = t && (s || l));
	if (laneAdoptHook && !t && e.T) {
		const t = e.T.He;
		if (t ? t !== e.T.Ee && (e.T.He = void 0, 1) : e.l & 2048 && !(e.R & 65536)) laneAdoptHook(e, 2);
	}
	if (laneStageHook) {
		const n = t ? creatorPass(context) : null;
		const o = n?.R | 0;
		if (o & 32768 || n && (n.l & 16777216 && n.m & 4 || n.i === 1 && n._ && hasDep(n, (e) => e.l & 32768, n._))) e.l |= CONFIG_MOUNT_AHEAD;
		setPassLane((e.R & 65536 || (e.l & 10240) === 2048) && e.T?.Re?.P ? e.T.Re : s?._parent.Pe != s && o & 4 ? s : null);
	}
	const a = e.l & CONFIG_STAGED_ERROR;
	let i;
	if (!t) {
		deleteFromHeap(e, dirtyQueue);
		if (laneStageHook && !n && (e.m & 1 || (e.l & 1610612992) === 536871168)) e.l &= ~CONFIG_VERDICT;
		if (e.T !== null) {
			e.T.Ee = null;
			releaseFlightTeardown(e);
		}
		if (e.l & 256) {
			const t = txOf(e);
			if (t.P || e.l & 524288);
			else if (!(e.l & 8421376) || observeFlightHook && !(e.l & 1 << 23) && bornInto(e, t)) joinPassTx(t, freshHook?.(e, e.m & 4));
			else if (t !== flushTransaction && !(e.m & 4 || e.l & 1048576)) {
				if ((E = e.ue) !== NOT_PENDING) insertSubs(e);
				e.ue = NOT_PENDING;
				e.l &= -257;
			}
		}
		if (n === 3 || e.l & 128) {
			const t = deferredReleases;
			deferReleases(o = []);
			disposeChildren(e);
			deferReleases(t);
		} else if (e.pe !== null || e.ke !== null) parkChildren(e);
		if (passHook) {
			i = e.C !== null;
			if (e.T !== null && (e.l & 2097152 || e.T.Ft !== void 0)) passHook(e);
		}
		if (e.l & 2097152) {
			e.ue = NOT_PENDING;
			e.l ^= CONFIG_STAGED_ERROR;
		}
	}
	const _ = e.m & 4;
	const I = e.m & 2 && e.T?.U;
	const u = (e.m & 1) !== 0 && e.T?.se;
	const f = e.T?.se?.has(e);
	let T = false;
	let S = (e.R & 8192) !== 0 && !((e.m & 1 || e.ue !== NOT_PENDING && !(e.R & 1024)) && e.T !== null && !e.T.Ve);
	const A = context;
	context = e;
	e._ = null;
	e.de++;
	const c = e.R & REACTIVE_RELEASE_AFTER;
	e.R = 4 | e.R & (32 | REACTIVE_REASK);
	e.ie = clock;
	let R = e.ue !== NOT_PENDING ? e.ue : e.le;
	let C = e.he;
	let O = false;
	let d = false;
	let D = tracking;
	tracking = true;
	try {
		if (e.l & 64) {
			R = e.X(R);
			if (e.T !== null) e.T.Ee = null;
			e.Ie = false;
		} else {
			const t = e.T?.Ee;
			const n = e.X(R);
			const o = typeof n === "object" && n !== null;
			const E = e.T?.Ee !== t;
			R = E || !o ? n : handleAsync(e, n);
			if (!E && !o) {
				if (e.T !== null) {
					e.T.Ee = null;
					if (holdWorkHook) e.l &= ~CONFIG_ASYNC;
				}
				e.Ie = false;
			}
		}
		if ((e.m !== 0 || e.T !== null) && !(laneServedHook && e.m & 1 && laneServedHook(e, null, true))) clearStatus(e, t);
	} catch (t) {
		const n = t instanceof NotReadyError;
		if (holdWorkHook && (!n || e.Ie)) e.l &= ~CONFIG_ASYNC;
		if (n && e.Ie) parkLoadingWindow(e, t);
		else {
			if (n || !(T = stageError(e, t, true))) {
				if (n) ext(e).fe = true;
				notifyStatus(e, n ? 1 : 2, t);
				if (n && f && !e.T?.Ee) settlePendingSource(e);
			}
			if ((n || T) && u) {
				for (const t of u) if (t !== e && !(e.T?.se?.has(t) && (t.m & 1 || retryReaches(e, t)))) settlePendingSource(e, t);
			}
		}
	} finally {
		tracking = D;
		if (laneStageHook) laneRoot = l;
		O = (e.R & REACTIVE_MISSED_WAKE) !== 0;
		d = !!(e.R & (r ? s || n || !(e.m & 1) ? 128 | REACTIVE_STAGED_READ : 0 : 128));
		if (observeFlightHook) e.l = e.l & 1073709055 | e.R & REACTIVE_PROBED | (e.R & REACTIVE_WINDOW) << 9 | (e.R & REACTIVE_AHEAD) << 11;
		e.R = e.R & (96 | REACTIVE_FRAME_READ | REACTIVE_STAGED_READ | REACTIVE_LANE_READ | REACTIVE_SCREEN_READ | REACTIVE_PROBE_UNANSWERED) | (t ? e.R & 256 : 0);
		context = A;
		if (o) for (const e of o) releaseIfSettledUnobserved(e);
		if (i && !S && e.m & 1) S = !!passHook(e, 1);
		if (e.T !== null) e.T.Ve = S && (e.m & 1) !== 0;
	}
	if (e.R & 64) {
		clearDeps(e);
		clearInFlight(e);
		if (laneStageHook) setPassLane(s);
		return;
	}
	let p = !laneStageHook ? null : passLane;
	const G = !!e.T?.U || T;
	if (laneStageHook && p !== null) {
		if (laneStageHook(e, p, t, G)) setPassLane(p);
		else p = null;
	}
	if (!G) {
		const o = e.ue === NOT_PENDING;
		const E = !o ? e.ue : e.le;
		const s = flushTransaction ?? passTx;
		const l = o && _ && !n || !!e.T?.Te || !!(I && s) || !!a || p !== null && e._parent?.l & 256 || !isSame(e, E, R);
		if (n && l && !(e.R & 262144 && !e.Ae && Object.is(e.ge, R)) && o) {
			e.Ae = !e.T?.U;
			if (!t) globalQueue.enqueue(n, e.W ??= GlobalQueue.q.bind(null, e), p);
		}
		if (laneOutcomeHook && !t && p === null && e.l & 8192 && laneOutcomeHook(e, R, G));
		else if (G);
		else if (l) {
			if (p !== null) {
				if (n && e.ue === NOT_PENDING) e.le = R;
				else e.ue = R;
				if (t && !n) e.m |= 4;
			} else if (t ? !(s !== null && (d || creatorPass(A)?.R & 128)) : n && e.ue === NOT_PENDING) e.le = R;
			else {
				e.ue = R;
				if (I) e.T.Te = I;
				if (t) {
					holdNode(e, s);
					e.m |= 4;
					freshHook?.(e, !r && flushTransaction);
				}
			}
			if (e.o !== null) p !== null ? laneDirty(e, p) : insertSubs(e);
		} else if (e.he != C) for (let t = e.o; t !== null; t = t.t) insertIntoHeapHeight(t.u, dirtyQueue);
		if (!l && !e.T?.U) {
			if (I) settleErroredDependents(e, I);
			if (u) {
				for (const t of u) if (t !== e) settlePendingSource(e, t);
			}
		}
		if (f && !(e.m & 5)) settlePendingSource(e);
	}
	if (t && p === null && d && e.m & 1) {
		const t = flushTransaction ?? passTx;
		t && !t.P && (n && freshHook?.(e) === 2 || holdNode(e, t));
	}
	if (!e.T?.U && (p !== null || e.ue === NOT_PENDING) && !(n && e.Ae)) {
		if (t || n === 3) trimStaleDeps(e);
		else heldTrim(e);
	}
	if (e.ue !== NOT_PENDING || e.T !== null && (e.T.me !== null || e.T.Le !== null) || (e.m & 5) !== 0 && (!t || (e.m & 1) !== 0)) {
		e.l |= 128;
		if (p === null) queuePendingNode(e);
	}
	if (laneStageHook) setPassLane(s);
	if (O) {
		enqueueSub(e);
		schedule();
	}
	if (keepReadersHook && E !== NOT_PENDING && Object.is(R, E)) keepReadersHook(e);
	if (c) releaseIfSettledUnobserved(e);
}
function updateIfNecessary(e) {
	if (e.R & 68) return;
	if (e.R & 1) for (let t = e.C; t; t = t.G) {
		const n = t.S;
		if (n.X) updateIfNecessary(n);
		if (e.R & 2) break;
	}
	if (e.R & 2 || e.T?.U && e.ie < clock && !e.T?.Ee) recompute(e);
	e.R = e.R & (376 | REACTIVE_MANUAL_WRITE | REACTIVE_FRAME_READ | REACTIVE_STAGED_READ | REACTIVE_LANE_READ | REACTIVE_SCREEN_READ | REACTIVE_PROBE_UNANSWERED);
}
function computed(e, t) {
	const n = t?.transparent ?? false;
	const o = t !== null && typeof t === "object" && "loadingValue" in t;
	const E = {
		id: inheritId(t, n, context),
		l: (n ? 4 : 0) | (t?.ownedWrite ? 1 : 0) | (!context || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.ae ? 2 : 0) | (t?.xe ?? 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		ye: t?.equals ?? isEqual,
		ke: null,
		A: context?.A ?? defaultContext,
		be: 0,
		X: e,
		le: o ? t.loadingValue : void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: context,
		Ge: null,
		Me: null,
		pe: null,
		R: t?.lazy ? 512 : 0,
		m: o ? 0 : 4,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		Ie: o,
		T: null
	};
	if (t?.unobserved) ext(E).Ye = t.unobserved;
	setupComputedNode(E, t);
	return E;
}
/** Lazily allocate a node's cold extension (ONE shape for signals and
* computeds — `_x` access stays monomorphic). Installers write through
* this; hot paths read `el._x?._field` gated by the _config presence bits.
* Never call ext() just to store a field's default. */ function ext(e) {
	return e.T ??= {
		Ee: null,
		Se: null,
		U: void 0,
		fe: void 0,
		se: void 0,
		Ye: void 0,
		De: void 0,
		me: null,
		Le: null,
		Re: null,
		Ve: false,
		je: NOT_PENDING,
		Be: -1,
		ce: 0,
		Ue: false,
		I: 0,
		Te: null
	};
}
/** A tracked read of a held node (the reader derives from its transaction's
* world): the reading pass is marked as having read it (born-held decision
* in `recompute`), and the flush joins the node's transaction — unless the
* reader is a render effect. A render effect is the frame, not a derivation
* (rule 3): in that transaction's own flush, or born into it (uninitialized,
* A29), it reads the staged value and holds nothing of its own; otherwise it
* reads the committed value instead (`frameRead`). A node born into the
* future has no committed value: every reader joins it. A first pass is
* something not ready under a loading boundary that has not shown content:
* the boundary collects it and shows its fallback, and the pass is the
* boundary's, not the tick's (A29's boundary exemption, #3540). */
/** #4777: the pass whose plain read made this flush adopt a hold (it had
* no transaction before): a window that pass then opens can give the hold
* back and start over (verdict.ts `markVerdictReader`). */ var adopter = null;
function joinPass(e, t) {
	if (observeFlightHook && !flushTransaction) adopter = e, adopted.length = 0;
	e.R |= 128;
	if (t.m & 4 || e.i !== 1) joinPassTx(txOf(t), !e.i && e.m & 4 || freshHook?.(e));
}
/** A15's stale reader (shared-hole and reveal corollaries): a render effect
* reading a node held by a transaction that is not the flush's. It is served
* the committed value — a pending one's too — publishes mainline, and is
* re-derived after that transaction's landing (`_reruns`,
* REACTIVE_FRAME_READ) so the frame catches up with it once it is the
* committed world. Not a frame born into that transaction (held and never
* committed — created by one of its held passes, A29; `bornInto`): that
* one reads its transaction's values and keeps staging. Not of a flight
* whose inputs are already visible (CONFIG_INPUTS_PUBLISHED, #3305): its
* committed value would tear against them, so the reveal observes the
* flight instead. Once per pass.
*
* Lane work is a stale reader too (maintainer, 2026-10-01: a lane sees the
* screen plus its own guesses). A held write is held because showing it
* would tear against the rest of its frame; a lane revealing a derivation
* of it would show it anyway, beside inputs still committed elsewhere on
* the page. The guess is the one value the user opted into predicting. So
* a lane pass reading a transaction's held node — its parent's or any
* other's — derives from the committed value and is re-derived at that
* landing. The case read-through was built for — a corrected guess whose
* downstream async must refetch with the truth at once, while another of
* the parent's flights is still up — needs none of this: the correction
* dissolves the lane, and the refetching pass is the parent's own, reading
* the truth as a member (`joinPass`). */ function frameRead(e, t) {
	const n = observeFlightHook && e.l & 32768;
	const o = laneStageHook && passLane !== null;
	if (laneStageHook && e.l & 16777216 && e.m & 4 && (!o || t.m & 1)) {
		joinPass(e, t);
		return false;
	}
	if (!(n && holdStagingHook(e, t)) && !((!o || e.m & 4 && t.m & 1) && !n && (!(e.l & 1 << 23) || t.l & 1024))) {
		const E = txOf(t);
		if (o && passLane.over && resolveTx(passLane.over) === E && !n) return false;
		if (!(!o && E === flushTransaction && !n || bornInto(e, E))) {
			staleReader(e, E);
			if (o || n) laneServedHook(e, t);
			return true;
		}
	}
	joinPass(e, t);
	return false;
}
/** A node born into transaction `t`: held by it and never committed (A29,
* ruling A) — uninitialized (born held), or a member of the frame one of its
* held passes built (CONFIG_HELD_FRAME). Its branch exists only in `t`: it
* has no screen to read, so it reads `t`'s values, whichever flush runs it,
* and keeps staging (#4010). */ function bornInto(e, t) {
	return (e.m & 4 || e.l & 1048576) && e.l & 256 && txOf(e) === t;
}
/** A dep of `c` `f` picks: this pass's reads, then its last pass's tail —
* this pass's reads only with `tail` (`c._depsTail`). */ function hasDep(e, t, n) {
	for (let o = e.C; o !== null; o = o === n ? null : o.G) if (t(o.S)) return 1;
}
/** #4806 (S-46, D-25): a staging a verdict pass reads for the first time —
* not on its last pass, not yet on this one (before `link`, its deps are
* this pass's prefix plus its last pass's tail) — is content the pass
* opens, not a value it keeps (`stagedScreen`). */ var fresh;
function readsFresh(e, t) {
	return t.ue !== NOT_PENDING && e.l & 32768 && !hasDep(e, (e) => e === t);
}
/** The computed whose pass a creation under `owner` belongs to (a root's is
* its nearest computed ancestor's), or null outside every pass. */ function creatorPass(e) {
	return e !== null && e.Qe ? e.Ke : e;
}
/** L2 — park the previous pass's frame for this node's commit: the children
* (already allocated — nothing new) and the `_disposal` list move to the
* extension, keep reacting from the heap, and die when the commit publishes
* the frame that replaces them (`commitPendingNode`) or when the owner does. */ function parkChildren(e) {
	markDisposal(e);
	const t = ext(e);
	t.Le = e.ke;
	t.me = e.pe;
	e.ke = null;
	e.pe = null;
	e.be = 0;
}
/**
* Build an Effect node with all effect-specific fields baked into a single object literal,
* so V8 sees the full hidden class shape at construction time. Effects always run in lazy
* mode (recompute is called explicitly by `effect()`), so we hardcode the lazy bits and skip
* the auto-dispose CONFIG bit (effect() previously cleared it post-construction).
*/ function createEffectNode(e, t, n, o, E) {
	const s = E?.transparent ?? false;
	const l = {
		id: inheritId(E, s, context),
		l: o << 23 | (s ? 4 : 0) | (E?.ownedWrite ? 1 : 0) | (E?.sync ? 64 : 0) | (E?.xe ?? 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		ye: false,
		ke: null,
		A: context?.A ?? defaultContext,
		be: 0,
		X: e,
		le: void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: context,
		Ge: null,
		Me: null,
		pe: null,
		R: 512,
		m: 4,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		Ie: false,
		Ae: false,
		ge: void 0,
		qe: t,
		Je: n,
		ze: void 0,
		i: o,
		T: null
	};
	if (E?.unobserved) ext(l).Ye = E.unobserved;
	setupComputedNode(l, lazyOptions);
	return l;
}
/**
* The shared status notifier for effect nodes, installed once by effect.ts
* at module evaluation (`this`-dispatched — one function serves every
* effect, so nodes never store it). CARVE 4: the boundaries' per-node
* channel (`_x._notifyStatus`) went with them; effects are the only
* display consumers.
*/ var effectStatusNotify = null;
function setEffectStatusNotify(e) {
	effectStatusNotify = e;
}
/** Resolve a node's status notifier: effect nodes (`_type` — EFFECT_PURE is
* 0, and only effect literals carry the field) get the shared notifier.
* Presence doubles as the "display consumer" membership test in the status
* walks, exactly as the per-node field did when every effect carried one. */ function statusNotifierOf(e) {
	return e.i ? effectStatusNotify : null;
}
var lazyOptions = { lazy: true };
function setupComputedNode(e, t) {
	e.We = e;
	const n = context?.Qe ? context.Ke : context;
	if (context) linkChild(context, e);
	if (n) e.he = n.he + 1;
	wireExternalSourceHook?.(e);
	!t?.lazy && recompute(e, true);
	if (snapshotCaptureActive && !t?.lazy) {
		if (!(e.m & 1) && !(e.l & 2)) takeSnapshot(e, e.le);
	}
}
function signal(e, t) {
	const n = {
		ye: t?.equals ?? isEqual,
		l: (t?.ownedWrite ? 1 : 0) | (t?.ae ? 2 : 0),
		le: e,
		o: null,
		Ze: null,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		T: null
	};
	if (t?.unobserved) ext(n).Ye = t.unobserved;
	if (snapshotCaptureActive && !(n.l & 2)) takeSnapshot(n, e);
	return n;
}
function isEqual(e, t) {
	return e === t;
}
/**
* When set to a component name string, any reactive read that is not inside a nested tracking
* scope will log a dev-mode warning. Managed automatically by `untrack(fn, strictReadLabel)`.
*/
/** The verdict windows' read (verdict.ts), installed while a `latest` or
* `isPending` window is open and null otherwise: `read` dispatches to it
* then, and a program that never imports them never has one. */ var verdict = null;
/**
* Runs `fn` outside of any reactive tracking — reads inside `fn` will not
* subscribe the current scope. Returns whatever `fn` returns.
*
* Use `untrack` inside a memo or effect when you need to read a signal once
* without making the surrounding computation depend on its future changes.
*
* `untrack` stops dependency tracking, not async settlement. Reading an
* uninitialized async source still suspends the owning computation; it runs
* again when that source first resolves. Afterward, the untracked read is a
* snapshot and does not subscribe the computation to later changes.
*
* If the first read must return immediately, give the async source a
* `loadingValue` before reading it with `untrack`. `isPending` and `latest`
* inspect updates to an existing value; neither supplies a missing initial
* value.
*
* Pass a `strictReadLabel` string to enable a dev-mode warning: any reactive
* read inside `fn` that isn't inside a nested tracking scope will log a
* warning naming the label.
*
* @example
* ```ts
* createEffect(
*   () => trigger(),                 // tracks `trigger` only
*   () => {
*     const snapshot = untrack(() => state); // read once, untracked
*     log(snapshot);
*   }
* );
*
* const color = createMemo<string>(() => fetchColor(), { loadingValue: "gray" });
* const initialColor = untrack(color); // "gray" while the fetch is unresolved
* ```
*/ function untrack(e, t) {
	const n = tracking;
	tracking = false;
	try {
		if (externalUntrackHook) return externalUntrackHook(e);
		return e();
	} finally {
		tracking = n;
	}
}
/** > 0 while `runRefCallback` is on the stack (prod and dev). A ref whose
* creating pass was born into a held node's hold may read that node's staged
* value (#4767, F-7); A19 exc. 1 would otherwise throw NotReadyError from the
* ownerless commit half and leave the hold parked forever. */ var refCallbackDepth = 0;
/**
* Runs a ref callback (`@solidjs/web`'s compiled `ref()`) the way a render
* effect's callback runs on its first run at creation: untracked, in the
* current context — its reads are the pass's that builds the element, not
* the screen's (#4761) — and, in dev, a strict-read scope in which creating a
* primitive is PRIMITIVE_IN_EFFECT_CALLBACK. Work a ref sets up belongs in
* the factory that returns the callback (the component body).
*
* @internal
*/ function runRefCallback(e) {
	refCallbackDepth++;
	try {
		untrack(e);
	} finally {
		refCallbackDepth--;
	}
}
/**
* Bring a computed to a readable state: lazy/disposed nodes are (re)computed;
* `refresh` additionally pulls the node fully up to date so its status flags
* reflect the current graph.
*/ function prepareComputed(e, t) {
	if (e.R & 512) {
		e.R &= -513;
		recompute(e, true);
	} else if (e.R & 64) {
		if (e.l & 32) {
			const t = e._parent;
			if (t !== null) {
				if (t.R & 64) {
					e.l &= -33;
					return;
				}
				if (!(e.R & 32)) linkChild(t, e);
			}
			recompute(e, true);
		}
	}
}
/**
* Rule 1 (value selection): does this reader see a STAGED node's COMMITTED
* value? One implementation of the rule the fast paths (read's fast block)
* carry as their trivial ternary. In order:
* - no reader at all (an untracked read) — the committed frame;
* - nothing staged;
* - a children-forbidden reader (createTrackedEffect / onSettled: the frame,
*   never the graph — A32).
* False means the reader derives from the staged value.
*/ function readerSeesCommitted(e, t) {
	return !t || e.ue === NOT_PENDING || t.l & 16;
}
/** A28 — set when a node is staged (queuePendingNode) OUTSIDE a flush;
* cleared when the next flush begins. The read sites test this one module
* boolean instead of `globalQueue._running`: inside a flush it is false and
* the A28 arm costs nothing; outside, only a tick with unflushed writes pays
* the staged-node check. */ var unflushedStaged = false;
function markUnflushedStaged() {
	unflushedStaged = true;
}
/** A28 — a write becomes visible at flush. Outside a flush, a node holding a
* staged value was written since the last flush: staging commits at flush
* end, so nothing else leaves a node in this state. Inside a flush the rule
* does not apply (A28 (4): promoted within the round). The value an
* unflushed node serves is its committed value, or NOT_PENDING when nothing
* is unflushed. Exempt: promoted writes (A28 (4): a write issued inside a
* recompute is promoted at that recompute's end — boundary and loading
* machinery, signals declared for in-computation writes). */ function unflushedValue(e) {
	if (globalQueue.Y || e.ue === NOT_PENDING || e.l & 4194304) return NOT_PENDING;
	if (e.l & 256) return e.T.Be === clock ? e.T.je : NOT_PENDING;
	return e.le;
}
/** A28: a held node rewritten outside a flush keeps the staging the last
* flush left (`_flushed`) until the flush that carries the rewrite — the
* stash is stamped with the clock, which that flush advances. */ function stashFlushed(e) {
	const t = e.T;
	if (t.Be !== clock) {
		if (revertHook) heldRewrites.push(e);
		t.je = e.ue;
		t.Be = clock;
		unflushedStaged = true;
	}
}
/** Nodes written inside a creation-time recompute (CONFIG_PROMOTED). */ var promotedWrites = [];
/** A derivation served the committed value because of an unflushed write
* (A28) must run again in the flush that carries it — the late-linker case
* (#3337's reason to defer the walk): it linked after the write walked. */ function markLateLinker(e) {
	e.R |= REACTIVE_MISSED_WAKE;
	return true;
}
function resyncUnflushedCompanions() {
	unflushedStaged = false;
	if (promotedWrites.length !== 0) {
		for (const e of promotedWrites) e.l &= ~CONFIG_PROMOTED;
		promotedWrites.length = 0;
	}
}
/** A tracked read's pull of a computed: bring it current when the flush has
* reached its height (or the reader is a fresh-pull waiter), and sit the
* reader above it. */ function pullComputed(e, t) {
	if (e.he >= dirtyQueue.Fe || e.R & 1) {
		markNode(t);
		markHeap(dirtyQueue);
		updateIfNecessary(e);
	} else if (t.l & 65536) updateIfNecessary(e);
	const n = e.he;
	if (e._parent === t) e.R |= REACTIVE_OWNER_READS;
	else if (n >= t.he) liftOwned(t, t.he = n + 1);
}
/**
* D-22 (amended 2026-10-30), F-9: `el`'s first value was staged this flush
* and `el` (`owner`) went pending on a re-ask in it — an async first answer
* landing in the tick a write re-asks it: answered, then re-asked. A memo
* `c` with no value — waiting on `el` (on the source a read of `el` parks
* on: `el` itself, or the async it derives from — at any depth), or not
* waiting at all (its wait released by the landing, or a first pass) —
* derives from that value, as a flush of the answer alone would have let it
* (whether the landing ran before the re-ask reached `c` is the flush's
* order, not the reader's: D-22, at any depth), then runs
* again (the missed-wake latch) and waits on the re-ask holding it:
* `latest`/`isPending` of it read as of `el`. One pass: every read of it is
* served (the latch marks it); its wait on `el` is dropped, so the re-run
* throws and waits on `el` afresh. One served pass a flush (`_served`): a
* pass that throws anyway, on a read beside it, parks on `el` again, and its
* re-run is not served — served, it would re-run without end. Not a reader
* waiting on another source, a render effect (the frame: its plain read
* throws), lane work
* or a verdict lane's pass (D-37: the screen plus the lane's own guesses),
* or a held node (the staging is the hold's). A plain read of such a memo
* throws as one of a memo with no value; only `latest`/`isPending` tell them
* apart, so it is the verdict engine's (`read` calls it behind
* `observeFlightHook`, on the path where a pending read throws).
*/ function servesStaged(e, t, n) {
	return passLane === null && e.m & n.m & 4 && t.ue !== NOT_PENDING && !(t.l & 2097408) && !e.i && (e.R & 4096 || e.ue === NOT_PENDING && e.T?.$e !== clock && (!(e.m & 1) || e.T?.se?.delete(n.T.U.source)) && (ext(e).$e = clock, e.R |= 4096));
}
/**
* @internal Compiler output (`@solidjs/web`): truthy while the running pass
* is a stale reader of an open hold (A15, REACTIVE_FRAME_READ): it read the
* screen past a held write, and the hold's landing re-runs it. A stateful DOM
* prop binding in a grouped effect skips an unchanged write then: a sibling's
* re-run would put the held write's committed value back over the field
* (#4872), and the landing writes the bound value.
*/ function heldRead$1() {
	return context.R & REACTIVE_FRAME_READ;
}
function read(e) {
	let t = context;
	if (t?.Qe) t = t.Ke;
	if (verdict !== null) return verdict(e, t);
	if (typeof e.X === "function") prepareComputed(e);
	if (!e.X && e.T?.De === void 0 && !snapshotCaptureActive && (!unflushedStaged || e.ue === NOT_PENDING) && !(e.l & 2048) && true) {
		if (t) {
			if (laneStageHook) fresh = tracking && readsFresh(t, e);
			if (tracking) link(e, t);
			if (e.l & 256 && !(t.l & 16)) {
				if (frameRead(t, e)) return e.le;
			}
		}
		if (!t || e.ue === NOT_PENDING || t.l & 16) return e.le;
		if (e.ue === e.le && Object.is(e.ue, e.le) || (observeFlightHook && t.l & 32768 || laneStageHook && passLane?.folded) && stagedScreen(t, e)) return e.le;
		stagedRead(t);
		return e.ue;
	}
	let n = false;
	if (t) {
		if (laneStageHook) fresh = tracking && readsFresh(t, e);
		if (tracking) {
			link(e, t);
			if (e.X) {
				pullComputed(e, t);
				if (observeFlightHook && (t.m & 4 ? t.l & 256 || flushTransaction : t.l & 1048576)) {
					if (t.i === 1 && e.l & 32768 && !(e.m & 5)) t.R |= REACTIVE_AHEAD;
					if ((e.l & 1619034112) === 32768) {
						const n = resolveTx(t.l & 256 ? txOf(t) : flushTransaction), o = ext(e);
						if (o.Dt !== n) {
							o.Dt = n;
							recompute(e);
						}
					}
				}
				if (observeFlightHook && !t.i) t.R |= e.l & CONFIG_VERDICT & (e.m & 1 && (t.l & 128 || t.m & 4) ? t.l : -1);
			}
		}
		if (e.l & 256 && !(e.l & 2048) && !(t.l & 16)) {
			if (e.m & 4) joinPass(t, e);
			else n = frameRead(t, e);
		}
	}
	if (laneReadHook && e.l & 2048) {
		const n = laneReadHook(t, e);
		if (n !== NOT_PENDING) return n;
	}
	if (snapshotCaptureActive && t && t.l & 8) {
		const n = e.T?.De;
		if (n !== void 0 && !(e.m & 2)) {
			const o = n === NO_SNAPSHOT ? void 0 : n;
			if ((e.ue !== NOT_PENDING ? e.ue : e.le) !== o) t.R |= 256;
			return o;
		}
	}
	if (laneStageHook && e.m & 1 && !n && !(e.l & 2048) && !(e.m & 4)) {
		if (t !== null && t.l & 32768 && !(t.l & 16777216 && t.m & 4)) n = observeFlightHook(t, e);
		else if (passLane !== null && (!(t?.m & 4) || bornOfLaneRerun(t))) n = laneServedHook(t, e, true);
	}
	if (e.m & 1 && !n) {
		if (t) {
			if (!(t.l & 16) || e.m & 4) {
				if (observeFlightHook && servesStaged(t, e, e)) return e.ue;
				if (!tracking && e !== t) link(e, t);
				throw e.T?.U;
			}
		} else if (e.m & 4) throw e.T?.U;
	}
	if (e.X && e.m & 2) {
		if (tracking && e.ie < clock && !(e.R & 32)) {
			recompute(e);
			return read(e);
		}
		if (!n && e.l & 2097152) serve(e, t);
		throw e.T?.U;
	}
	if (n || !t) throwShown(e);
	const o = serve(e, n ? null : t);
	if (!t && typeof e.X === "function" && e.l & 32 && !(e.m & 1) && !e.o) {
		dormantNodes.add(e);
		schedule();
	}
	return o;
}
/** A memo's first pass created by a guess lane's re-run of a memo that
* has a screen (a condition memo the compiled `{when ? a : b}` re-creates
* in its row's memo, #4824): it stands where the one it replaces stood, so
* lane work's read of a parent's flight is the screen's for it too. A
* boundary's structure, what a pass with no screen yet creates (a `Loading`
* the lane mounts, A29's boundary exemption, #3835), and a mount a
* display-ahead read opens in its verdict lane (born held, S-58, D-25)
* still see the flight. */ function bornOfLaneRerun(e) {
	const t = e._parent;
	return passLane._parent?.Pe !== passLane && t?.X && !(t.m & 4 | t.l & 8388608);
}
/** D-41: a reader served the screen — an untracked read, a frame reader
* served the committed value, a verdict reader (`serve`) — reads a shown
* error there until the answer that replaces it commits. */ function throwShown(e) {
	if (e.T?.Te) throw e.T.Te;
}
/**
* Rule 1, the one slow implementation (DESIGN-CONSOLIDATION move 3b, step
* 6c): the value a reader `c` (null = untracked, no pass) is served from
* `el`. Called by read()'s slow tail; the fast path (read's fast block) keeps
* its trivial ternary by design (perf, see the doc). Arms, in order:
* - a node born staged has nothing for an untracked reader (A19 exception 1);
* - an unflushed write serves committed and re-runs the reader in the
*   carrying flush (A28);
* - readerSeesCommitted, else the staged value.
*/ function serve(e, t) {
	if (e.ue !== NOT_PENDING && e.m & 4 && (!t || t.l & 16)) {
		if (refCallbackDepth > 0) {
			const t = creatorPass(context);
			if (t && e.l & 256 && bornInto(t, txOf(e))) return e.ue;
		}
		throw new NotReadyError(null);
	}
	const n = t && unflushedStaged ? unflushedValue(e) : NOT_PENDING;
	if (n !== NOT_PENDING) {
		markLateLinker(t);
		return n;
	}
	if (readerSeesCommitted(e, t) || observeFlightHook && t.l & 32768 && !(e.m & 4) && stagedScreen(t, e) && !throwShown(e)) return e.le;
	stagedRead(t, e);
	if (e.l & 2097152) throw e.ue;
	return e.ue;
}
/** A pass read a staging of this flush: it derives from what the flush may
* yet hold (REACTIVE_STAGED_READ — the seam decides). Lane work too (plan sec. 28, a
* lane sees the screen plus its own guesses) — a folded lane's only before
* the frame has a transaction (after, it reads the screen like a verdict
* reader, `stagedScreen` — a list pass never pairs a held length with the
* guess's rows, D-34): the staging is the screen if
* the frame commits — one pass, the common case — and a held write if it
* parks, which the seam repairs (`stagedReaders`): the pass re-derives on
* the committed world and its lane's runs wait that round, so the held
* write never shows through the lane. A verdict lane's work likewise: the
* lane holds verdicts, not the frame's other stagings (#3851) — except a
* verdict reader, which answered for itself (the lane seam, lanes.ts). Not
* a read of a node born staged at all: it has no committed value to
* re-derive on, and a re-run would read the same staging and re-queue every
* round (#3969: nor does it make a later lane read a re-derive, `enterLane`). */ function stagedRead(e, t) {
	if (!(t?.m & 4)) {
		if (laneServedHook && passLane !== null) laneServedHook(e, null);
		e.R |= REACTIVE_STAGED_READ;
		if (laneSeamsHook && (passLane !== null || e.i && e.l & 32768)) stagedReaders.push(e);
	}
}
/** A10 for a staged node: a verdict reader (the pass entered a window) that
* also reads a frame's proposal plainly sees the screen — `[latest(q), q()]`
* is `[b, a]` — once the frame has a transaction, and re-derives when it
* lands: at this very seam if nothing holds it (the stale run is void,
* #3322 — one run, on the committed world), or with the hold. Before any
* transaction the answer is the seam's and the reader watches it
* (verdict.ts). A node born into the future has no screen: its staging is
* its only value (A29). Nor has a reader born into the flush's transaction
* (`bornInto`, #4010): its branch exists only there — nor, reading `el` a
* hold holds, one born into that hold, whichever flush runs it (D-25: the
* hold's own work reads plainly). A held node `read` brings here is one
* `frameRead` found the reader born into: every other it served the screen
* (a lane's node it never asks — CONFIG_OVERRIDE; #4426). */ function stagedScreen(e, t) {
	if (flushTransaction === null || bornInto(e, flushTransaction) || (t?.l & 2304) === 256 || observeFlightHook && holdStagingHook(e, t)) return false;
	if (laneStageHook && t && fresh && passLane) passLane.Gt = 1;
	staleReader(e, flushTransaction);
	return true;
}
/** A28 (4) — written inside a recompute that runs OUTSIDE a flush (a
* creation-time compute): promoted at that pass's end, visible to the rest of
* the block. Cold: only contextual writes reach here. */ function notePromotedWrite(e) {
	if (globalQueue.Y || e.l & 4194304) return;
	e.l |= CONFIG_PROMOTED;
	promotedWrites.push(e);
}
/** Cold half of setSignal's snapshot arm (see there), shared with a store
* container's structural notify: first write during capture to a plain
* signal without a live snapshot records the pre-write value. Only plain
* user signals qualify. Computeds reach setSignal from an
* async landing (asyncWrite), and a value arriving from async during the pass
* REVEALS — the creation-time arm skips pending computeds for the same
* reason. Firewall leaves belong to a projection whose compute is the tree's
* own work, captured (or deliberately not) at creation. */ function captureWriteSnapshot(e, t) {
	if (e.l & 2 || e.X !== void 0 || e.T?.De !== void 0) return;
	takeSnapshot(e, t);
}
function takeSnapshot(e, t) {
	ext(e).De = t === void 0 ? NO_SNAPSHOT : t;
	e.l |= 512;
	snapshotSources.add(e);
}
/**
* A callback run before every signal or store write lands, while set, with
* the written signal or the store proxy whose setter runs. The
* server-components client sets it while slot occurrences are left
* unmounted after hydration (deferred hydration): a write may be one an
* unmounted component would have observed, so the client mounts what is
* left before the write applies, and clears the hook. `null` otherwise.
*/ var writeHook = null;
/**
* `el`'s comparator verdict (`_equals`), the one guarded call for recompute,
* setSignal (user setters and async landings) and the seam's
* staged-equals-committed check.
* - A comparator that read an unresolved async source has not shown the
*   values equal (#4111): falsy, a change, whose readers suspend in their own
*   tracked context.
* - Any other throw is an error of `el`'s computation (A3, #2837): routed
*   through the status path so error boundaries contain it, instead of
*   unwinding a flush or a setter; answered "same" so nothing commits.
* @internal
*/ function isSame(e, t, n) {
	if (e.ye === isEqual) return t === n;
	try {
		return e.ye && e.ye(t, n);
	} catch (t) {
		if (!(t instanceof NotReadyError)) return notifyStatus(e, 2, t), true;
	}
}
function setSignal(e, t) {
	if (writeHook !== null) writeHook(e);
	const n = e.ue === NOT_PENDING ? e.le : e.ue;
	if (typeof t === "function") t = t(n);
	if (laneWriteHook && e.l & 2048) return laneWriteHook(e, t);
	if (e.l & 256) joinFuture(txOf(e));
	const o = observeFlightHook ? e.ye !== isEqual : null;
	if (!(!!(e.m & 4) || !!e.T?.Te || (o === false ? n !== t : !isSame(e, n, t)))) return t;
	if (snapshotCaptureActive) captureWriteSnapshot(e, n);
	const s = e.ue !== NOT_PENDING;
	if (!s) queuePendingNode(e);
	else if (e.l & 256 && !globalQueue.Y) stashFlushed(e);
	e.ue = o && s && !(e.m & 4 || e.T?.Te) && isSame(e, e.le, t) ? e.le : t;
	if (context !== null) notePromotedWrite(e);
	if (e.X !== void 0) e.ie = clock;
	if (s && e.we === notifyEpoch) return t;
	insertSubs(e);
	schedule();
	return t;
}
/**
* User-facing setter for the memo form of `createSignal(fn)`. A write applies
* first, then derivations re-run (A34 as amended 2026-10-01, rule B; core
* R31): the write stages like any other, and a source change — in this flush
* or a later one, under a hold or on mainline — re-derives with the staged
* write as `prev`. The write never refuses the re-run (the frame-scoped mask
* of #3733/#3740 and #2692's "write wins the tick" before it are gone; call
* order inside a flush was never observable) and on its own never causes one.
* REACTIVE_MANUAL_WRITE only marks the staging as a user proposal — the A34
* (1)/(3) discriminator — until a pass re-derives it or the commit lands it.
*/ function setMemo(e, t) {
	const n = e.l & 256 && !(e.R & 1024) && txOf(e) !== flushTransaction;
	if (n && typeof t === "function") {
		const n = t(e.le);
		t = () => n;
	}
	if (e.m & 2) {
		e.T.Te = e.T.U;
		notifyStatus(e, 0);
	}
	t = setSignal(e, t);
	e.l &= ~CONFIG_STAGED_ERROR;
	if (n) {
		e.R = e.R & -2 | 2;
		insertIntoHeap(e, dirtyQueue);
		schedule();
	} else if (e.ue !== NOT_PENDING) e.R |= REACTIVE_MANUAL_WRITE;
	return t;
}
/**
* Executes `fn` with the given `owner` set as the current owner. Any reactive
* primitives (`createSignal`, `createMemo`, `createEffect`, `onCleanup`,
* `cleanup`, etc.) created inside `fn` are attached to that owner, so they
* are disposed when the owner is disposed.
*
* The classic pattern: capture the current owner with `getOwner()` inside a
* component, then re-enter it from a callback (event handler, async resolve,
* setTimeout) so disposables created in the callback get cleaned up with the
* component.
*
* @example
* ```ts
* function delayed<T>(ms: number, fn: () => T) {
*   const owner = getOwner();
*   setTimeout(() => runWithOwner(owner, fn), ms);
* }
* ```
*/ function runWithOwner(e, t) {
	const n = context;
	const o = tracking;
	context = e;
	tracking = false;
	try {
		return t();
	} finally {
		context = n;
		tracking = o;
	}
}
function staleValues(e, t = true) {
	try {
		return e();
	} finally {}
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/identities.js
/**
* @internal Called with every plain signal `createSignal` makes, and every
* plain store root `createStore` makes, while set (the namer above). Never
* set unless `setSignalIdentities` is imported, so a bundle without it keeps
* only a null check.
*/ var signalHook = null;
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/context.js
/**
* Low-level owner-targeted context read. The user-facing read API is
* `useContext` (in `solid-js`), which wraps this primitive. Exposed here for
* cross-package wiring (e.g. hydration-aware context plumbing).
*
* @throws `NoOwnerError` in dev if there's no owner at the time of call; production
*   reads the default instead (see below).
* @throws `ContextNotFoundError` if a context value has not been set yet.
*
* @internal
*/ function getContext(e, t = getOwner()) {
	let r;
	if (t) r = t.A[e.id];
	if (r === void 0) r = e.defaultValue;
	if (r === void 0) throw new ContextNotFoundError();
	return r;
}
/**
* Low-level owner-targeted context write. The user-facing API is
* `createContext` (in `solid-js`); its provider component wraps this
* primitive. Exposed here for cross-package wiring.
*
* @throws `NoOwnerError` if there's no owner at the time of call.
*
* @internal
*/ function setContext(e, t, r = getOwner()) {
	if (!r) throw new NoOwnerError();
	r.A = {
		...r.A,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/effect.js
/**
* Effects are the leaf nodes of our reactive graph. When their sources change, they are
* automatically added to the queue of effects to re-execute, which will cause them to fetch their
* sources and recompute
*/ function effect$1(e, t, E, f) {
	const o = createEffectNode(e, t, E, !!f?.user ? 2 : 1, f);
	recompute(o, true);
	f?.defer ? applyStaged(o) : o.ue === NOT_PENDING && (o.T?.Re?.P || o.i === 2 || f?.schedule ? globalQueue.enqueue(o.i, runEffect.bind(null, o), o.T?.Re) : runEffect(o, 0));
}
function notifyEffectStatus() {
	const e = this.m;
	const t = this.T?.U;
	if (e & 2) {
		globalQueue.notify(this, 1, 0);
		if (this.i === 2) {
			if (this.m & 2) queueEffectRun(this);
			return;
		}
		escalate(this, unwrapStatusError(t));
	} else if (this.i === 2) {
		if (e & 1 && this.Ae && !t?.source?.T?.Ve) ext(this).fe = !(this.Ae = false);
	} else if (this.i === 1) globalQueue.notify(this, 3, e, t);
}
/** An effect's error no boundary takes halts the system (boundary-or-halt):
* halted with `cause` and rethrown; dev locates it at `subject` (default:
* the effect). */ function escalate(e, t, E) {
	if (!globalQueue.notify(e, 2, 2)) {
		haltReactivity(t);
		throw t;
	}
}
function runEffect(e, t) {
	if (!e.Ae || e.R & 64) return;
	if (t && heldRunHook?.(e)) return;
	if (t && attachHook?.(e)) return;
	if (e.m & 2 && e.i === 2) {
		const t = unwrapStatusError(e.T?.U);
		e.ge = e.le;
		e.Ae = false;
		try {
			e.Je ? e.Je(t, () => {
				const t = e.ze;
				e.ze = void 0;
				t?.();
			}) : console.error(t);
		} catch (t) {
			escalate(e, t);
		}
		return;
	}
	const E = e.T?.U == null;
	const f = e.ze;
	e.ze = void 0;
	try {
		f?.();
		e.ze = e.qe(e.le, e.ge);
	} catch (t) {
		ext(e).U = new StatusError(e, t);
		e.m |= 2;
		escalate(e, t);
	} finally {
		e.ge = e.le;
		e.Ae = false;
		if (E) trimStaleDeps(e);
	}
}
GlobalQueue.q = runEffect;
/**
* Internal tracked effect - bypasses heap, goes directly to effect queue.
* Runs as a leaf owner: child primitives and onCleanup are forbidden (false throws).
* Uses stale reads.
*/ function trackedEffect(e, t) {
	let E = false, f;
	const run = () => {
		if (!u.Ae || u.R & 64) return;
		if (heldRunHook?.(u)) return;
		const e = notifyEpoch;
		E = false;
		try {
			u.Ae = false;
			recompute(u);
		} finally {}
		for (let t = u.C; t !== null; t = t.G) {
			const o = t.S;
			if (o.ue !== NOT_PENDING && !(o.l & 2048) && (o.ue !== o.le || !Object.is(o.ue, o.le))) {
				if (o.l & 256) {
					if (!E) {
						E = true;
						txOf(o).rn[1].push(f ||= () => {
							if (E) {
								u.Ae = true;
								run();
							}
						});
					}
				} else if (o.we <= e || o.X) {
					enqueueSub(u);
					schedule();
					break;
				}
			}
		}
	};
	const u = computed(() => {
		const t = u.ze;
		u.ze = void 0;
		t?.();
		const E = staleValues(e);
		u.ze = E;
	}, {
		...t,
		lazy: true
	});
	u.ze = void 0;
	u.l = u.l & -33 | 16;
	u.Ae = true;
	u.i = 3;
	u.Z = run;
	enqueueSub(u);
	schedule();
}
setEffectStatusNotify(notifyEffectStatus);
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/core/error-hooks.js
var ambientHook;
var reported = /* @__PURE__ */ new WeakSet();
/** The nearest root's hook above `owner` (parked under `ROOT_ERROR_HOOK`), else the ambient one. */ function hookFor(e) {
	for (let n = e; n; n = n._parent) {
		const e = n[ROOT_ERROR_HOOK];
		if (e !== void 0) return e;
	}
	return ambientHook;
}
/** Component labels up the owner chain, root first — `_name` where the runtime keeps it. */ function labels(e) {
	const n = [];
	for (let o = e; o; o = o._parent) {
		const e = o._name;
		if (typeof e === "string" && e.length) n.push(e);
	}
	return n.length ? n.reverse() : void 0;
}
/**
* Tells the client error hook about `error`, caught by the boundary whose
* owner is `owner`, thrown by `thrower` (the computation the engine's status
* wrapper named; unknown for a value that never crossed one) — once per
* error object. A throwing hook is reported on the console and otherwise
* ignored — a monitor must never take the app down.
* @internal
*/ function reportClientError(e, n, o) {
	if (e !== null && (typeof e === "object" || typeof e === "function")) {
		if (reported.has(e)) return;
		reported.add(e);
	}
	const t = hookFor(n);
	if (t === void 0) return;
	const i = {};
	const f = labels(n);
	const c = labels(o) ?? f;
	if (c !== void 0) i.ownerPath = c;
	if (f !== void 0) i.boundaryPath = f;
	try {
		t(e, i);
	} catch (e) {
		console.error(e);
	}
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/store/types.js
/** Brand keys the proxy answers directly (never user data). */
var $TRACK = Symbol(0);
var $TARGET = Symbol(0);
var $PROXY = Symbol(0);
var $RECORD = Symbol(0);
function ownEnumerableKeys(e) {
	return Reflect.ownKeys(e).filter((r) => Object.prototype.propertyIsEnumerable.call(e, r));
}
/** The list driver's view of a shallow store (map.ts): the backing a read of
* every slot serves this reader, or `undefined` when the list is no shallow
* store or a slot read could differ from it. Installed by store.ts's top
* level, so a `<For>` in an app without stores carries none of it; it lives
* beside `$TRACK` so map.ts reaches no other store module. */ var shallowView = null;
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/signals.js
/**
* Low-level reactive-cleanup primitive. Registers a callback that runs when
* the surrounding owner is disposed.
*
* **In 2.0 user code this is rare.** The two cases where you might reach for
* it have better-shaped tools:
*
* - **Component lifecycle (mount/unmount, listeners, intervals):** use
*   {@link onSettled} and **return** a cleanup function. Setup and teardown
*   stay paired in one block. This replaces the 1.x `onMount` + `onCleanup`
*   pairing.
* - **Cleanup tied to an effect run:** `onCleanup` does not belong in
*   `createEffect`'s apply phase. If a compute phase genuinely needs per-run
*   teardown, that's usually a sign the work should be a memo/projection
*   instead, or moved to `onSettled` if it's lifecycle-shaped.
*
* Where `onCleanup` is the right tool is **library / custom-primitive
* internals** — coordinating disposal inside a `createRoot` body, or wiring
* cleanup to a captured owner via `runWithOwner` from a custom factory.
* Application code rarely needs to write any of those shapes directly.
*
* Must be called inside an owner. Calling outside an owner is a no-op (with a
* dev-mode warning).
*
* Cannot be used inside `createTrackedEffect` or `onSettled` — return a
* cleanup function from the callback body instead.
*
* Cleanups run in unwind order: an owner's children are disposed before its
* own cleanups, and within one owner later registrations run before earlier
* ones. In production a component body shares its enclosing owner, so
* register cleanup before creating children when the order between them
* matters.
*
* @example
* ```ts
* // Library shape: thread a resource's disposal into a *captured* owner
* // from a factory that has no settle-phase setup of its own. `onSettled`
* // would queue a callback we don't need; `onCleanup` is the leaner
* // primitive when the only job is "register disposal on this owner".
* function bindToOwner<T extends { dispose(): void }>(owner: Owner, resource: T): T {
*   runWithOwner(owner, () => onCleanup(() => resource.dispose()));
*   return resource;
* }
* ```
*/ function onCleanup(e) {
	return cleanup(e);
}
function accessor(e) {
	const t = read.bind(null, e);
	t[$REFRESH] = e;
	return t;
}
function createSignal$1(e, t) {
	if (typeof e === "function") {
		const r = computed(e, t);
		r.l &= -33;
		return [accessor(r), setMemo.bind(null, r)];
	}
	const r = signal(e, t);
	if (signalHook !== null) signalHook(r);
	return [accessor(r), setSignal.bind(null, r)];
}
function createMemo$1(e, t) {
	return accessor(computed(e, t));
}
/**
* Creates a reactive effect with **separate compute and effect phases**.
*
* - `compute(prev)` runs reactively — *put all reactive reads here*. The
*   returned value is passed to `effect` and is also the new "previous" value
*   for the next run.
* - `effect(next, prev?)` runs imperatively (untracked) after the queue
*   flushes. *Put DOM writes / fetch / logging / subscriptions here.* It may
*   return a cleanup function which runs before the next effect or on
*   disposal.
*
* Reactive reads inside `effect` will *not* re-trigger this effect — that's
* intentional. If you need a single-phase tracked effect, use
* `createTrackedEffect` (with the tradeoffs noted there).
*
* Pass an `EffectBundle` (`{ effect, error }`) instead of a plain function to
* intercept **compute-phase** errors — errors thrown by `compute` or arriving
* from upstream reactive sources (including async rejections), which your own
* code has no frame to `try/catch`. The `error` handler is the error arm of
* the effect phase: it runs on the same schedule and in the same imperative,
* writable scope as `effect` (setting error state via signals is fine), and
* only for *settled* errors — a transient error that recovers before the
* effect phase runs `effect` with the recovered value instead, and a held
* transition defers it exactly as it defers `effect`. Without an `error`
* handler a compute-phase error is logged and the effect simply skips that
* run — a non-render effect's reactivity failing does not crash the app.
* Rethrowing from `error` escalates it to the nearest error boundary
* (halting the system if none exists).
*
* The **effect phase is different**: it is your own imperative code, so handle
* failures with `try/catch` where they occur. An uncaught effect-phase throw
* is treated as an unhandled application error — caught by the nearest
* `createErrorBoundary`/`<Errored>`, and permanently halting the reactive
* system if there is none. It is *not* routed to the bundle's `error` handler.
*
* ```typescript
* createEffect<T>(compute, effectFn | { effect, error }, options?: EffectOptions);
* ```
* @param compute a function that receives its previous value and returns a new value used to react on a computation
* @param effectFn a function that receives the new value and is used to perform side effects (return a cleanup function), or an `EffectBundle` with `effect` and `error` handlers
* @param options `EffectOptions` -- name, defer, schedule, transparent
*
* @example
* ```ts
* const [count, setCount] = createSignal(0);
*
* createEffect(
*   () => count(),                  // compute: tracks `count`
*   value => console.log(value)     // effect: side effect
* );
*
* setCount(1); // logs 1 after the next flush
* ```
*
* @example
* ```ts
* createEffect(
*   () => userId(),
*   id => {
*     const ctrl = new AbortController();
*     fetch(`/users/${id}`, { signal: ctrl.signal });
*     return () => ctrl.abort(); // cleanup before next run / disposal
*   }
* );
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/reactivity/create-effect
*/ function createEffect$1(e, t, r) {
	effect$1(e, t.effect || t, t.error, {
		user: true,
		...r
	});
}
/**
* Creates a reactive computation that runs during the render phase as DOM elements
* are created and updated but not necessarily connected.
*
* Same compute / effect split as `createEffect`, but scheduled inside the render
* queue rather than after it. Reach for this only when authoring renderer
* plumbing (custom DOM bindings, JSX-generated `insert()` / `spread()` calls).
* App code should use `createEffect`.
*
* ```typescript
* createRenderEffect<T>(compute, effectFn, options?: EffectOptions);
* ```
* @param compute a function that receives its previous value and returns a new value used to react on a computation
* @param effectFn a function that receives the new value and is used to perform side effects
* @param options `EffectOptions` -- name, defer, schedule, transparent
*
* @example
* ```ts
* // Custom directive: bind an element's textContent to a reactive source.
* function bindText(el: HTMLElement, source: () => string) {
*   createRenderEffect(
*     () => source(),
*     value => { el.textContent = value; }
*   );
* }
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/advanced/specialized-reactivity/create-render-effect
*/ function createRenderEffect$1(e, t, r) {
	effect$1(e, t, void 0, r);
}
/**
* Schedules `callback` to run **once** after the reactive graph has fully
* settled — i.e. once every pending async read inside the current owner has
* resolved and the queue has flushed. Each call registers a single fire; it
* does not create an ongoing subscription.
*
* The canonical lifecycle primitive in 2.0. Three main usages:
*
* - **Component-level setup-and-teardown** *(the most common shape)*: run
*   setup after the component's first stable render and **return a cleanup
*   function** to dispose it on owner disposal. This is the replacement for
*   the 1.x `onMount` + `onCleanup` pairing — setup and teardown live in one
*   block, and `onCleanup` is no longer the right tool for component
*   bodies. (`onMount` no longer exists in 2.0.)
* - **Post-settle "ready" hook:** run once after a component's first stable
*   render — analytics ping, focus, scroll-into-view, etc. No cleanup needed.
* - **Inside an event handler:** schedule work to run after the action /
*   transition triggered by the event has completed.
*
* Reactive reads inside the callback are *not* tracked — to react to
* subsequent settles, register a new `onSettled` each time.
*
* The callback runs during the settle flush itself, which gives it the same
* write semantics as every other effect-phase scope (the effect half of
* `createEffect`, event handlers):
*
* - **Writes** are queued into the same flush's continuation — dependent memos
*   and effects update before the flush returns — but reads inside the
*   callback keep returning the settled (pre-write) values. A callback never
*   observes its own unsettled write. Functional setters still compose:
*   `set(v => v + 1)` twice increments twice.
* - **`flush()` cannot be called** from inside the callback — the flush is
*   already running (dev throws; production is a no-op). To force a drain
*   after this settle, defer it: `queueMicrotask(() => flush())`.
*
* `onCleanup` is **not** allowed inside the callback — return a cleanup
* function instead. The returned cleanup runs on owner disposal.
*
* A cleanup return is only honored when `onSettled` is called from an **owned**
* scope (e.g. a component body). When it fires out of band from an *unowned*
* scope — an event handler, a tracked effect, or another `onSettled` — there is
* no owner lifecycle to bind a cleanup to; returning one is a dev-mode error
* (and is dropped in production). Use the post-settle/event-handler forms below
* for one-shot work, and keep setup-with-teardown in an owned scope.
*
* @example
* ```tsx
* // Component-level setup + teardown — replaces onMount + onCleanup.
* // Subscribe to an external source on mount, unsubscribe on dispose.
* function useViewportWidth() {
*   const [width, setWidth] = createSignal(window.innerWidth);
*   onSettled(() => {
*     const onResize = () => setWidth(window.innerWidth);
*     window.addEventListener("resize", onResize);
*     return () => window.removeEventListener("resize", onResize);
*   });
*   return width;
* }
* ```
*
* @example
* ```tsx
* // Post-settle "ready" hook — no cleanup needed.
* function Dashboard() {
*   const data = createMemo(async () => fetchData());
*
*   onSettled(() => {
*     analytics.track("dashboard.ready");
*   });
*
*   return <Loading fallback={<Spinner />}><pre>{data()}</pre></Loading>;
* }
* ```
*
* @example
* ```tsx
* // Event-handler — runs after the action settles.
* function SaveButton() {
*   const save = action(function* () {
*     yield api.save();
*   });
*
*   const handleClick = () => {
*     save();
*     onSettled(() => toast("Saved!"));
*   };
*
*   return <button onClick={handleClick}>Save</button>;
* }
* ```
*
* @param callback Function to run; may return a cleanup function that fires
*   on owner disposal
*/ function onSettled(e) {
	const t = getOwner();
	t && !(t.l & 16) ? trackedEffect(() => untrack(e), void 0) : globalQueue.enqueue(2, function fire() {
		if (dirtyQueue.Et >= dirtyQueue.Fe) return globalQueue.enqueue(2, fire);
		e();
	});
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/map.js
function mapArray(t, e, i) {
	const s = typeof i?.keyed === "function" ? i.keyed : void 0;
	const n = e.length > 1;
	const r = e;
	const o = {
		H: createOwner(),
		it: 0,
		st: t,
		ot: [],
		ft: r,
		ht: [],
		ln: [],
		Xe: s,
		ct: s || i?.keyed === false ? [] : void 0,
		lt: n && i?.keyed !== false ? [] : void 0,
		ut: i?.keyed === false,
		L: i?.fallback
	};
	const h = computed(updateKeyedMap.bind(o), void 0);
	h.l &= -33;
	return accessor(h);
}
var pureOptions = { ownedWrite: true };
function trySmallMove(t, e, i, s) {
	const n = t.ot;
	const r = t.it - 1;
	const o = [];
	const h = [];
	const f = [];
	let c = 256;
	let a = s;
	let l = s;
	while (a <= r && l <= i - 1) {
		const t = n[a];
		const s = e[l];
		if (t === s) {
			const t = a;
			do
				l++;
			while (++a <= r && l < i && n[a] === e[l]);
			f.push(t, l - a + t, a - t);
			continue;
		}
		let u = -1;
		let w = Math.min(32 - o.length, r - a, c);
		for (let t = 1; t <= w; t++) if (n[a + t] === s) {
			u = t;
			break;
		}
		c -= u === -1 ? w : u;
		let d = -1;
		w = Math.min(32 - h.length, i - 1 - l, c);
		for (let i = 1; i <= w; i++) if (e[l + i] === t) {
			d = i;
			break;
		}
		c -= d === -1 ? w : d;
		if (u !== -1 && (d === -1 || u <= d)) {
			while (u-- > 0) o.push(a++);
			continue;
		}
		if (d !== -1) {
			while (d-- > 0) h.push(l++);
			continue;
		}
		if (c <= 0 || o.length === 32 || h.length === 32) return false;
		o.push(a++);
		h.push(l++);
	}
	for (; a <= r; a++) {
		if (o.length === 32) return false;
		o.push(a);
	}
	for (; l <= i - 1; l++) {
		if (h.length === 32) return false;
		h.push(l);
	}
	return commitSmallMove(t, e, i, s, o, h, f);
}
/** PHASE 2 of the small-move path, in its OWN function so that a pass which
* only SCANS and bails (a full replace: the first structural pass of a page,
* typically) compiles nothing but the scan — V8 parses and compiles lazily
* per function, and cold `replace` measured +0.5 ms with both phases in one
* body. Pairs displaced sources with destinations (an unmatched destination
* is a replacement/insertion → general path), then commits: slice() the live
* arrays, copy shifted runs, patch displaced pairs, dispose leftovers. */ function commitSmallMove(t, e, i, s, n, r, o) {
	const h = t.ot;
	let f;
	let c;
	let a;
	if (r.length !== 0) {
		a = new Array(n.length);
		for (c = 0; c < r.length; c++) {
			let t = -1;
			for (f = 0; f < n.length; f++) if (!a[f] && h[n[f]] === e[r[c]]) {
				t = f;
				break;
			}
			if (t === -1) return false;
			a[t] = true;
			r[c] = r[c] << 6 | t;
		}
	}
	for (f = 0; f < n.length; f++) {
		const t = h[n[f]];
		if (t === void 0) return false;
		for (c = s - 1; (c = h.indexOf(t, c + 1)) !== -1;) if (!n.includes(c)) return false;
	}
	const l = t.ht;
	const u = t.ln;
	const w = l.slice(0, i);
	const d = u.slice(0, i);
	for (let t = 0; t < o.length; t += 3) {
		const e = o[t];
		const i = o[t + 1];
		if (e !== i) for (let s = 0; s < o[t + 2]; s++) {
			w[i + s] = l[e + s];
			d[i + s] = u[e + s];
		}
	}
	for (c = 0; c < r.length; c++) {
		const t = r[c] >> 6;
		const e = n[r[c] & 63];
		w[t] = l[e];
		d[t] = u[e];
	}
	t.ht = w;
	t.ln = d;
	t.it = i;
	t.ot = e;
	for (f = 0; f < n.length; f++) if (a === void 0 || !a[f]) u[n[f]].dispose();
	return true;
}
/** Stage a PURE REMOVAL without the key map: when the new window is the old
* window with items dropped, in order (one-item removals, every-nth, the
* table filters), a two-pointer walk lands every survivor in the window
* stage with one key call per item and returns the leavers; a shape that is
* not an ordered subsequence returns null with the node stage cleared, and
* the map path below starts from scratch (it rewrites every window slot of
* `temp` / `rows` / `indexes`, so only `tempNodes`' `!== undefined` probe
* needs the reset). The stage arrays are scratch — nothing live is touched. */ function stageRemoval(t, e, i, s, n, r, o, h, f) {
	const c = t.Xe;
	const a = t.ot;
	const l = t.ln;
	const u = [];
	let w = i;
	for (let d = i; d <= n; w++, d++) {
		const n = c ? c(e[d]) : e[d];
		while (w <= s && (c ? c(a[w]) : a[w]) !== n) u.push(l[w++]);
		if (w > s) {
			o.fill(void 0);
			return null;
		}
		r[d] = t.ht[w];
		o[d - i] = l[w];
		if (h) h[d - i] = t.ct[w];
		if (f) f[d - i] = t.lt[w];
	}
	for (; w <= s; w++) u.push(l[w]);
	return u;
}
/** Land a staged window into the live bookkeeping arrays in place: shift the
* suffix by `dif` (a loop walked from the side that never overwrites an
* unread slot), take the window from the stage, write survivors' row and
* index signals. Its own function so the general path's body stays under
* the JIT's optimization budget — the inlined commit measured ~10% slower on
* full-window reorders (the small-move note has the same finding). */ function commitWindow(t, e, i, s, n, r, o, h, f) {
	const c = t.ln;
	const a = t.ct;
	const l = t.lt;
	const u = t.it;
	const w = i - u;
	let d, p;
	if (w > 0) {
		c.length = i;
		if (a) a.length = i;
		if (l) l.length = i;
		for (d = u - 1, p = i - 1; d > n; d--, p--) {
			c[p] = c[d];
			if (a) a[p] = a[d];
			if (l) l[p] = l[d];
		}
	} else if (w < 0) {
		for (d = n + 1, p = r + 1; d < u; d++, p++) {
			c[p] = c[d];
			if (a) a[p] = a[d];
			if (l) l[p] = l[d];
		}
		c.length = i;
		if (a) a.length = i;
		if (l) l.length = i;
	}
	for (p = s; p <= r; p++) {
		c[p] = o[p - s];
		if (a) writeRow(a[p] = h[p - s], e[p]);
		if (l) setSignal(l[p] = f[p - s], p);
	}
	for (p = r + 1; p < i; p++) {
		if (a) writeRow(a[p], e[p]);
		if (l && w !== 0) setSignal(l[p], p);
	}
}
var writeRow = (t, e) => t.le === e && t.ue === NOT_PENDING || setSignal(t, e);
function updateKeyedMap() {
	this.H.Ke = getOwner();
	let t = this.st() || [];
	t[$TRACK];
	t = shallowView?.(t[$TARGET]) ?? t;
	const e = t.length;
	runWithOwner(this.H, updateKeyedRows.bind(this, t, e));
	return this.ht;
}
function updateKeyedRows(t, e) {
	const i = t.slice(0);
	let s, n, r, o, h, f = this.ct ? this.ut ? () => {
		o[r] = signal(i[n], pureOptions);
		return this.ft(accessor(o[r]), n);
	} : () => {
		o[r] = signal(i[n], pureOptions);
		h && (h[r] = signal(n, pureOptions));
		return this.ft(accessor(o[r]), h ? accessor(h[r]) : void 0);
	} : this.lt ? () => {
		const t = i[n];
		h[r] = signal(n, pureOptions);
		return this.ft(t, accessor(h[r]));
	} : () => {
		const t = i[n];
		return this.ft(t);
	};
	if (e === 0) {
		if (this.it !== 0) {
			this.H.dispose(false);
			this.ln = [];
			this.ot = [];
			this.ht = [];
			this.it = 0;
			this.ct && (this.ct = []);
			this.lt && (this.lt = []);
		}
		if (this.L && !this.ht.length) {
			this.ln[0]?.dispose();
			this.ht[0] = runWithOwner(this.ln[0] = createOwner(), this.L);
		}
	} else if (this.it === 0) {
		const t = new Array(e);
		const c = new Array(e);
		o = this.ct && new Array(e);
		h = this.lt && new Array(e);
		try {
			for (n = 0; n < e; n++) {
				r = n;
				t[n] = runWithOwner(c[n] = createOwner(), f);
			}
		} catch (t) {
			for (s = 0; s <= n; s++) c[s]?.dispose();
			throw t;
		}
		if (this.ln[0]) this.ln[0].dispose();
		this.ht = t;
		this.ln = c;
		o && (this.ct = o);
		h && (this.lt = h);
		this.ot = i;
		this.it = e;
	} else {
		let t, c, a, l, u, w, d, p, m;
		for (t = 0, c = Math.min(this.it, e); t < c && (this.ot[t] === i[t] || this.ct && compare(this.Xe, this.ot[t], i[t])); t++) if (this.ct) writeRow(this.ct[t], i[t]);
		for (c = this.it - 1, a = e - 1; c >= t && a >= t && (this.ot[c] === i[a] || this.ct && compare(this.Xe, this.ot[c], i[a])); c--, a--);
		if (t === e && this.it === e) {
			this.ot = i;
			return;
		}
		if (e <= this.it && c - t > 64 && this.ct === void 0 && this.lt === void 0) {
			const s = t + (a - t >> 1);
			const n = i[s];
			const r = Math.min(c, s + 32);
			let o = Math.max(t, s - 32);
			while (o <= r && this.ot[o] !== n) o++;
			if (o <= r && trySmallMove(this, i, e, t)) return;
		}
		const _ = e - this.it;
		const y = a - t + 1;
		const A = new Array(e);
		const R = new Array(y);
		o = this.ct ? new Array(y) : void 0;
		h = this.lt ? new Array(y) : void 0;
		const g = _ < 0 ? stageRemoval(this, i, t, c, a, A, R, o, h) : null;
		if (g !== null) {
			if (g.length !== 0) p = g;
		} else {
			w = /* @__PURE__ */ new Map();
			d = new Array(y);
			for (n = a; n >= t; n--) {
				l = i[n];
				u = this.Xe ? this.Xe(l) : l;
				s = w.get(u);
				d[n - t] = s === void 0 ? -1 : s;
				w.set(u, n);
			}
			for (s = t; s <= c; s++) {
				l = this.ot[s];
				u = this.Xe ? this.Xe(l) : l;
				n = w.get(u);
				if (n !== void 0 && n !== -1) {
					A[n] = this.ht[s];
					R[n - t] = this.ln[s];
					o && (o[n - t] = this.ct[s]);
					h && (h[n - t] = this.lt[s]);
					n = d[n - t];
					w.set(u, n);
				} else (p ??= []).push(this.ln[s]);
			}
			try {
				for (n = t; n <= a; n++) {
					if (R[n - t] !== void 0) continue;
					(m ??= []).push(R[n - t] = createOwner());
					r = n - t;
					A[n] = runWithOwner(R[n - t], f);
				}
			} catch (t) {
				if (m) for (s = 0; s < m.length; s++) m[s].dispose();
				throw t;
			}
		}
		for (s = 0; s < t; s++) A[s] = this.ht[s];
		for (n = a + 1; n < e; n++) A[n] = this.ht[n - _];
		commitWindow(this, i, e, t, c, a, R, o, h);
		this.ht = A;
		this.it = e;
		this.ot = i;
		if (p) for (s = 0; s < p.length; s++) p[s].dispose();
	}
}
function compare(t, e, i) {
	return t ? t(e) === t(i) : true;
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/flatten.js
/**
* Resolves nested accessors and arrays in a children tree to their rendered
* values. See the `children()` helper in solid-js for the memoized form.
*/
function flatten(r, t) {
	if (typeof r === "function" && !r.length) {
		if (t?.doNotUnwrap) return r;
		do
			r = r();
		while (typeof r === "function" && !r.length);
	}
	if (t?.skipNonRendered && (r == null || r === true || r === false || r === "")) return;
	if (Array.isArray(r)) {
		let e = [];
		if (flattenArray(r, e, t)) return () => {
			let r = [];
			flattenArray(e, r, {
				...t,
				doNotUnwrap: false
			});
			return r;
		};
		return e;
	}
	return r;
}
function flattenArray(r, t = [], e) {
	let o = null;
	let f = false;
	for (let n = 0; n < r.length; n++) try {
		let o = r[n];
		if (typeof o === "function" && !o.length) {
			if (e?.doNotUnwrap) {
				t.push(o);
				f = true;
				continue;
			}
			do
				o = o();
			while (typeof o === "function" && !o.length);
		}
		if (Array.isArray(o)) f = flattenArray(o, t, e) || f;
		else if (e?.skipNonRendered && (o == null || o === true || o === false || o === "")) {} else t.push(o);
	} catch (r) {
		if (!(r instanceof NotReadyError)) throw r;
		o = r;
	}
	if (o) throw o;
	return f;
}
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/boundaries.js
/**
* Boundaries — the display consumers between a frame reader and the root:
* `createLoadingBoundary` (`<Loading>`) and `createErrorBoundary`
* (`<Errored>`).
*
* A boundary is an owner whose context names it (`BOUNDARY`), so every node
* created under it finds it in O(1) and the enclosing boundaries through
* `_parent`; a `tree` (the content, flattened) and an `output` that shows
* the tree or the fallback. The output is a frame reader (CONFIG_REDERIVE):
* status reaching it from its content re-derives it instead of marking it,
* and its pass decides.
*
* Status protocol (B5). A frame reader under a boundary that goes pending or
* errors tells `GlobalQueue.notify`, which asks `catchStatus` before the
* root: the nearest boundary of that status that is collecting — an error
* boundary always; a loading boundary that has not shown content yet, or
* whose `on` just changed — records the reader and shows its fallback, and
* the root never hears of it (no transaction is opened: A33, a fallback-
* caught flight holds nothing). A loading boundary showing content forwards:
* the root holds the frame as for any reader. The tree's own status takes
* the same route from the output's pass (`read(tree)` throws it).
*
* The hold (`blocked`, scheduler.ts) asks `hiddenBy`: a reader behind a
* fallback — any boundary on its chain whose last pass chose the fallback —
* is not on screen and holds nothing. An error boundary flipping to its
* fallback is the same as a loading one resetting: every reader under it
* stops counting, and a flight whose only visible reader that was loses its
* hold (maintainer, 2026-10-01).
*
* Reveal. The seam (`boundarySeam`) drops readers that settled, died, or
* landed and committed; a fallback with none left re-derives its output,
* which reads the tree again. A reader that landed but is held (CONFIG_HELD,
* its value staged in a transaction) is not settled: the content reveals at
* the commit, with the rest of the frame (#3540).
*
* `on` (loading only): a tracked function whose reads re-arm the boundary.
* A pass of it after the mount arms the boundary for the flush: anything
* pending under it — already (its forwarded readers), or going pending later
* in the same heap — is collected and the fallback shows now, with the
* change's frame; nothing pending, and the arm is a no-op at the seam.
*/
/** Context key: the nearest boundary of a node, inherited at creation. */ var BOUNDARY = Symbol("");
/** Context key: the reveal controller a Loading boundary created here is a
* slot of (reveal.ts); a boundary clears it for its content — only direct
* children are slots. */ var REVEAL = Symbol("");
var revealHooks = null;
/** Boundaries with readers to sweep (or an arm to resolve) at the seam. */ var collecting = /* @__PURE__ */ new Set();
var boundaryOf = (e) => e.A[BOUNDARY];
/** An error boundary at or above `b` shows its fallback: content under it
* is not on screen. */ var behindError = (e) => !!e && (e.i === 2 && e.L || behindError(e._parent));
/** Catches what reaches it: an error boundary always; a loading one until it
* has shown content, or while re-armed. Behind an error fallback nothing is
* on screen, so the error boundary's recovery re-arms the subtree: a loading
* boundary there has not shown content (D-39, F-4, #4627) — a query; the
* boundary is fresh again once it catches (`caught`). */ var isCollecting = (e) => e.i === 2 || !e.D || e.h || behindError(e._parent);
/** The nearest loading boundary at or above `b` catches what is pending
* (#4926). */ var freshAbove = (e) => !!e && (e.i & 1 ? isCollecting(e) : freshAbove(e._parent));
/** The statuses that keep reader `r` of `b`: `b`'s own and pending — and,
* for a loading boundary behind an error fallback, the error of a reader
* directly under it (an error boundary between them shows that error
* itself; a held signal it waits on has no context): there is nothing to
* reveal, the error shows above. Revealing re-derived the content, whose
* re-read retried the error's source: pending again, caught again, without
* end (#4870). The error's recovery answers the reader, which reveals it
* with the recovered content. */ var keeps = (e, n) => e.i | 1 | (behindError(e._parent) && n.A?.[BOUNDARY] === e ? 2 : 0);
/** A reader `b` waits on: recorded for its `on`, and `b` visited at the seam. */ function record(e, n, r = n) {
	e.F.set(n, r);
	collecting.add(e);
}
/** The reader goes to the fallback: recorded, and the output re-derives
* (a no-op while the output's own pass is running — its post-check
* decides). */ function caught(e, n, r, o = n) {
	if (e.i === 2) {
		const t = laneStageHook ? passLane ?? (n.T?.Re?.P ? txOf(n) : null) : null;
		if (laneStageHook && !e.L) e.P = t;
		r ??= n.T?.U;
		o = r?.source ?? n;
		if (o.R & 64) o = n;
		const l = unwrapStatusError(r);
		if (laneStageHook && t) laneStageHook(e.U, t, true, false);
		setSignal(e.U, l);
		reportClientError(l, e.H, o);
	} else e.D = false;
	record(e, n, o);
	if (e.h) flip(e);
	if (!e.L) redraw(e);
	if (revealHooks && e.v !== null) revealHooks.V(e.v);
}
/** A re-armed boundary found something pending: fresh again, and the swap
* the arming pass asked for is that pass's lane's (if any): the output is
* the lane's work from its next pass's head — not a re-pass of the
* transaction holding its pending content, which would entangle that
* transaction with the arming frame's (#3540 `on: () => latest(dep)`). */ function flip(e) {
	e.D = false;
	e.P = e.B;
	const n = e.j;
	if (!e.P && n.l & 256 && txOf(n) !== flushTransaction) unhold(n);
	if (laneStageHook && e.P !== null && e.j !== null) laneStageHook(e.j, e.P, true, false);
}
function redraw(e) {
	if (e.j !== null && !(e.j.R & 96)) {
		enqueueSub(e.j);
		schedule();
	}
}
/** `catchHook` (scheduler.ts): status from a frame reader, nearest boundary first.
* A loading boundary on the way records a pending reader whether or not it
* catches it (its `on` may collect it later). */ function catchStatus(e, n, r) {
	if (n === 0) {
		if (collecting.size) {
			for (let n = boundaryOf(e); n; n = n._parent) if (!(n.F.get(e)?.m & keeps(n, e)) && n.F.delete(e) && !prune(n, 0)) {
				if (n.L) redraw(n);
				if (revealHooks && n.v !== null) revealHooks.V(n.v);
			}
		}
		return false;
	}
	for (let o = boundaryOf(e); o; o = o._parent) {
		if (!(o.i & n)) {
			if (o.L && o.i > n) record(o, e);
			continue;
		}
		if (isCollecting(o)) {
			caught(o, e, r);
			return o.h ? 2 : true;
		}
		record(o, e);
	}
	return false;
}
/** The nearest loading boundary that would catch `node` was re-armed this
* flush. */ function armedOver(e) {
	for (let n = boundaryOf(e); n; n = n._parent) if (n.i & 1 && isCollecting(n)) return n.h;
}
/** The nearest boundary on `r`'s chain showing its fallback, if any
* (`hiddenHook`: `r` is behind a fallback). */ function hiddenBy(e, n) {
	for (let n = boundaryOf(e); n; n = n._parent) if (n.L) return n;
	let r, o = e.o;
	if (n || e.l & 16384) for (n ||= /* @__PURE__ */ new Set(), r = e.i != 1; o && (r = n.size == n.add(o.u).size || hiddenBy(o.u, n));) o = o.t;
	return r;
}
/** `heldRunHook` (scheduler.ts): a queued run behind a fallback waits for the reveal
* (maintainer, 2026-10-02: the queue is held, the synchronous first render
* goes through). A user effect's, which would read a DOM that is not
* attached ("many depend on reading the DOM, something that can't happen
* off screen"); a render effect's update too — a Portal or a head-tag
* library writes outside the hidden subtree, and a queued render run is
* what mounts them. A user effect's first run is scheduled like every other,
* so a mount under a fallback defers it too; a render effect's first run is
* synchronous on creation and never comes here. The run's `_modified` stays
* set; the reveal re-queues it by type (`release`), and a boundary above
* still showing its fallback holds it again then. */ function heldRun(e) {
	const n = hiddenBy(e);
	if (n === void 0) return false;
	(n.M ??= /* @__PURE__ */ new Set()).add(e);
	return true;
}
/** The reveal: the runs held behind the fallback are this flush's, each in
* its own phase — render updates with the frame that attaches the content,
* user effects after it. */ function release(e) {
	if (e.M === null) return;
	for (const n of e.M) {
		const e = n.i;
		globalQueue.enqueue(e === 3 ? 2 : e, e === 3 ? n.Z : n.W ??= GlobalQueue.q.bind(null, n));
	}
	e.M = null;
}
/** `r`, held by error boundary `b` for the error `s` threw, is pending
* again after `s` answered, and a loading boundary between them that has
* not shown content catches it: that boundary is its display, beside the
* recovered content (D-39, F-4, #4627). Not while that boundary's swap to
* its fallback is staged in a hold (a recovery written in an action's tick):
* the error stays up until the hold reveals both (D-41, F-1). */ function caughtBelow(e, n, r) {
	if (!(r.m & 3 || n.m & 2)) {
		for (let r = boundaryOf(n); r && r !== e; r = r._parent) if (r.i & 1 && isCollecting(r)) return !(r.j.l & 256);
	}
	return false;
}
/** `n` reads `s`, directly or through derivations wherever they live (a
* hoisted memo, a derived store's derive, a loading boundary's output). Each
* upstream node is walked once (`seen`), so a shared upstream graph costs its
* size, not its paths. */ function reads(e, n, r) {
	for (let o = e.C, t; o; o = o.G) if ((t = o.S) === n || (r ||= /* @__PURE__ */ new Set()).size < r.add(t).size && reads(t, n, r)) return 1;
}
/** Drop the readers that settled or died. Settled: a loading reader no
* longer pending; an error's source neither errored nor in flight, or no
* longer read by the reader that caught it: the boundary waits on what threw
* only while such a reader is alive. One that re-ran clean (the tree, a
* memo-only read gated away) holds nothing, and a reader outside the
* boundary — a hoisted memo, a derived store, a reader under another
* boundary — never caught its error (D-39, #4644). A reader
* that landed but is held (its value staged in a transaction) is not: the
* content reveals at the commit, with its run. The tree is: the output reads
* it and enters the transaction itself (its committed value shows until the
* landing). The statuses that keep a reader: pending — and its error, for an
* error boundary (`_type` is the status it catches) — on the reader or its
* source. A reader pending again after the source that threw answered (it
* re-asks through a memo that carried the error) has no new answer yet: the
* error stays the display (D-39: a pending is not a value) — unless a loading
* boundary under the error one catches it (`caughtBelow`): the recovery shows
* with that boundary's fallback (ruled 2026-11-02, #4627; async-gen 91501
* #1831).
*
* `pass` 0: a reader clearing asks whether it was the last (`catchStatus`),
* once per clear. The first reader kept by its status ends the walk — one
* is left — and the ones behind it wait for a later prune, so a recovery of
* N readers walks each once, not N²/2 times (#4526). */ function prune(e, n) {
	const r = e.i | 1;
	for (const [o, t] of e.F) {
		if (!((o.R | t.R) & 64)) {
			const l = keeps(e, o);
			if ((o.m & l || t.m & l && reads(o, t)) && !(r & 2 && caughtBelow(e, o, t)) || r & 2 && t.l & 2097152 || o.l & 32768 && o.R & 8) {
				if (n === 0) break;
				continue;
			}
			if ((t !== e.K || e.h) && (t.l & 2304) === 256) {
				if (!n || !e.D) continue;
				joinFuture(txOf(t));
			}
		}
		e.F.delete(o);
	}
	return e.F.size;
}
/** `boundarySeamHook` (scheduler.ts), end of the seam: readers that settled, died,
* or landed and committed are dropped; a fallback with none left reveals
* next round. An arm resolves: nothing collected, nothing happened. */ function boundarySeam() {
	for (const e of collecting) {
		const n = e.j.R;
		if (n & 64) {
			collecting.delete(e);
			continue;
		}
		if (n & 32) continue;
		if (!e.D) {
			for (const [n] of e.F) for (const r of n.m & 1 ? n.T?.se || [] : [n]) if (!(r.l & 256)) for (let o = r.C; o; o = o.G) {
				const t = o.S;
				if (t.l & 256 && (r === n || !txOf(t).tt)) record(e, t);
			}
		}
		prune(e);
		const r = e.j;
		if (e.i & 1 && !e.D && r.l & 256 && [...e.F].every(([, e]) => !(e.m & 1) && e.l & 256 && txOf(e) === txOf(r))) {
			e.F.clear();
			e.D = true;
		}
		e.h = false;
		if (e.F.size === 0) {
			collecting.delete(e);
			if (e.L) redraw(e);
			if (revealHooks && e.v !== null) revealHooks.V(e.v);
		}
	}
}
/** `on` changed after the mount: fresh again if anything under it is
* pending now; collecting for the rest of the flush either way. */ function arm(e) {
	if (!e.D) {
		if (e.L && e.P === null && e.B === null && passLane !== null) {
			e.B = passLane;
			flip(e);
			redraw(e);
		}
		return;
	}
	e.h = true;
	e.j.l &= ~CONFIG_FRAME;
	let n = passLane;
	if (n === null && globalQueue.Y && getOwner().l & 32768) {
		joinFuture(null);
		n = GlobalQueue.J(flushTransaction);
	}
	e.B = n;
	collecting.add(e);
	const r = e.F.size;
	heldUnder(e.H, flushTransaction, (n) => record(e, n));
	for (const [n] of e.F) if (e.F.size !== r || n.m & 1 && !(n.R & 64)) {
		for (let n = e._parent; n !== null; n = n._parent) if (n.i & 1) for (const [r] of e.F) n.F.delete(r);
		flip(e);
		redraw(e);
		return;
	}
}
function createBoundary(e, n, r, o) {
	const t = createOwner();
	const l = {
		i: e,
		_parent: boundaryOf(t) ?? null,
		H: t,
		K: null,
		j: null,
		F: /* @__PURE__ */ new Map(),
		D: e === 2,
		h: false,
		B: null,
		P: null,
		L: false,
		M: null,
		v: null,
		$: false,
		ee: false,
		U: e === 2 ? signal(void 0, ERROR_SIGNAL) : null,
		ne: r,
		re: null
	};
	const a = e === 1 ? t.A[REVEAL] : null;
	if (getOwner()) cleanup(() => {
		collecting.delete(l);
		if (revealHooks && a) revealHooks.oe(a, l);
	});
	if (o) {
		let e = false;
		runWithOwner(t, () => computed(() => {
			try {
				o();
			} catch (e) {
				if (!(e instanceof NotReadyError)) {
					if (!globalQueue.notify(getOwner(), 2, 2, e)) {
						haltReactivity(e);
						throw e;
					}
					return;
				}
			}
			if (e) arm(l);
			else e = true;
		})).l |= CONFIG_REDERIVE;
	}
	const i = {
		...t.A,
		[BOUNDARY]: l
	};
	if (revealHooks !== null) i[REVEAL] = null;
	t.A = i;
	const s = runWithOwner(t, () => {
		const e = computed(n);
		return computed(() => flatten(read(e)));
	});
	l.K = s;
	if (revealHooks && a) revealHooks.te(a, l);
	const u = computed(() => {
		const n = getOwner();
		if (laneStageHook && l.i === 2) {
			if (l.L && n.l & 2048) l.P ??= txOf(n);
			if (l.P !== null) {
				setPassLane(l.P);
				n.R |= REACTIVE_LANE_READ;
				l.P = null;
			}
		}
		if (!l.h && !(n.l & 256)) n.l |= CONFIG_FRAME;
		if (l.$) {
			link(s, n);
			if (revealHooks && l.v !== null) revealHooks.V(l.v);
			if (l.$) {
				if (l.ee) {
					l.L = true;
					return;
				}
				return fallback(l);
			}
		}
		const r = s.m & 3;
		if (r !== 0) {
			link(s, n);
			if (r & e) {
				if (isCollecting(l)) {
					caught(l, s, void 0);
					return fallback(l);
				}
				record(l, s);
			}
			if (e === 2 && l.L && !freshAbove(l)) return fallback(l);
			throw s.T.U;
		}
		if (isCollecting(l)) {
			if (l.F.size !== 0 && n.m & 4 && !(n.l & 256)) return fallback(l);
			if (prune(l, true) !== 0) return fallback(l);
		}
		let o;
		try {
			o = read(s);
		} catch (n) {
			if (n instanceof NotReadyError ? e === 1 : e === 2) {
				if (isCollecting(l)) {
					caught(l, s, n);
					return fallback(l);
				}
				record(l, s);
			}
			throw n;
		}
		if (isCollecting(l)) {
			if (s.m & e & 1) caught(l, s);
			if (l.F.size !== 0) return fallback(l);
		}
		l.D = true;
		if (l.L && swapHook) swapHook();
		l.L = false;
		const t = l.re;
		const drop = () => {
			if (!l.L && l.re === t) {
				if (t.m & 2) schedule();
				dispose(t);
				l.re = null;
			}
		};
		if (t !== null) l.j.le !== t.le ? drop() : globalQueue.enqueue(1, drop);
		release(l);
		if (revealHooks && l.v !== null) {
			const e = l.v;
			l.v = null;
			revealHooks.V(e);
		}
		return o;
	}, { ae: true });
	u.l |= CONFIG_REDERIVE;
	s.l |= CONFIG_FRAME;
	l.j = u;
	return accessor(u);
}
function fallback(e) {
	const n = getOwner();
	if (e.P !== null) {
		setPassLane(e.P);
		n.R |= REACTIVE_LANE_READ;
		e.P = null;
	}
	if (!e.L && swapHook) swapHook();
	e.L = true;
	if (e.re === null) e.re = runWithOwner(n._parent, () => computed(() => e.ne(e), {
		id: n.id,
		lazy: 1
	}));
	const r = passLane;
	const o = n.R;
	const t = read(e.re);
	setPassLane(r);
	n.R ^= (n.R ^ o) & (REACTIVE_PROBED | REACTIVE_LANE_READ);
	return t;
}
var ERROR_SIGNAL = {
	ownedWrite: true,
	ae: true
};
/**
* Lower-level primitive that backs the `<Loading>` flow control. Catches
* pending async reads inside `fn` and renders `fallback` until they settle.
*
* App code should use `<Loading fallback={...}>` instead — reach for this only
* when authoring custom boundary components.
*
* @param fn the tracked subtree
* @param fallback the fallback shown while async reads in `fn` are unresolved
* @param options `on` — a dependency list: a tracked function whose reads
*   re-arm the boundary. Its return value is irrelevant (never compared);
*   what matters is what it reads. Without `on`, a boundary that has shown
*   content keeps it through a refetch (the pending holds with the
*   transaction). With `on`, a write to anything it reads makes the boundary
*   fresh again: it stops waiting on its current content, and if something
*   under it is pending it shows `fallback` until the new content is ready;
*   if nothing is pending, the notification is a no-op. The fallback lands
*   with the same frame as the change that caused it — now, when nothing
*   else holds that frame; together with the rest of the new page during a
*   held navigation, not before it. If the same data is also read outside
*   the boundary, the frame waits on it and the fallback can never be seen
*   (DEV warns `LOADING_ON_OUTSIDE_HOLD`); the fix is structural — move the
*   outside read under the boundary so one hold owns the data. A frame held
*   past the content's landing by something else (the write's action, other
*   pending data) also shows no fallback; that is a race the fallback may
*   lose, a legitimate outcome, and not reported. A display-ahead read in
*   `on` (`latest()`) shows the fallback now, beside the held frame; that
*   is a capability, not the recommended shape. Optimistic writes and a
*   source going pending notify like any other. The children are not
*   re-created — they stay alive behind the fallback.
*
* @example
* ```tsx
* // Custom boundary component built on top of the primitive.
* function MyLoading(props: { fallback: JSX.Element; children: JSX.Element }) {
*   return createLoadingBoundary(
*     () => props.children,
*     () => props.fallback
*   ) as unknown as JSX.Element;
* }
* ```
*/ function createLoadingBoundary$1(e, n, r) {
	return createBoundary(1, e, () => n(), r?.on);
}
installBoundaryHooks(catchStatus, (e, n) => !n && (e.m & 4 ? catchStatus(e, 1) : armedOver(e)), hiddenBy, boundarySeam, heldRun);
// ../../node_modules/.pnpm/@solidjs+signals@2.0.0/node_modules/@solidjs/signals/dist/prod/store/utils.js
function trueFn() {
	return true;
}
var EMPTY = Object.freeze({});
function leafOf(e, n) {
	return n === 3 ? (e = e()) || EMPTY : e;
}
/** @internal The record behind an `omit()` proxy: `source` with `hidden`
* keys removed. It is the proxy's TARGET, so the shared handler reads it as
* plain fields — no per-instance closures — and it is what props consumers
* walk directly (`merge`, `spread`, `ssrElement`): a view never materializes
* a copy, and a consumer that knows the record never goes through its traps
* (a `getOwnPropertyDescriptor` trap per key allocates a descriptor and a
* getter, so enumerating a proxy costs more than the copy it was avoiding).
* `hidden` is a key list or a predicate (`omit(props, k => k[0] === "$")`).
*
* An omit over a `merge()` holds the merge's RECORD (`MergeView`, kind
* `SOURCE_MERGE`) — never its proxy, so no read hops through a trap — and is
* one record however many leaves the merge has. A consumer walks it as ONE
* filtered entry (`sourceKeys` / `sourceGet` recurse into the merge's
* sources by function call), and a later `merge()` over it carries the
* record as one entry instead of copying its leaves: on a component chain of
* defaults + omit + spread (`merge(omit(merge(omit(props))))`) the layers
* nest as records, each a few fields, where a flatten to leaf views built a
* view and a combined key list per leaf per layer — the largest allocation
* of a Kobalte-shaped render. A merge leaf may be merge's memo for a
* function source; it is resolved on access. */ var OmitView = class {
	source;
	kind;
	hidden;
	/** see `MergeView.table` */
	table = 0;
	/** see `tableOwnKeys` / `tableDescriptor` */
	keys = void 0;
	descs = void 0;
	constructor(e, n, t) {
		this.source = e;
		this.kind = n;
		this.hidden = t;
	}
};
function isHidden(e, n) {
	const t = e.hidden;
	return typeof t === "function" ? t(n) : t.includes(n);
}
function viewSource(e) {
	return leafOf(e.source, e.kind);
}
function recordOf(e) {
	return e[$RECORD];
}
function leafKeys(e, n) {
	if (n === 0) return Object.keys(e);
	if (n === 2 || e[$PROXY] === e) {
		const n = e[$TARGET];
		return (n?.px === e ? n : Reflect).ownKeys(e);
	}
	return Object.keys(e);
}
/** @internal Own string keys of a source entry — every consumer skips
* symbols itself. */ function sourceKeys(e, n) {
	if (n === 1) {
		if (e.kind === 4) return mergeKeysOf(e.source, false, e);
		const n = leafKeys(viewSource(e), e.kind);
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
	return leafKeys(leafOf(e, n), n);
}
/** @internal `key in entry`. */ function sourceHas(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return false;
		return e.kind === 4 ? mergeHas(e.source, t) : t in viewSource(e);
	}
	return t in leafOf(e, n);
}
/** @internal `entry[key]` — the source's getter runs once, here. */ function sourceGet(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return e.kind === 4 ? mergeGet(e.source, t) : viewSource(e)[t];
	}
	return leafOf(e, n)[t];
}
function entryHasStaticKeys(e, n) {
	if (n === 0) return true;
	if (n !== 1) return false;
	if (e.kind === 0) return true;
	return e.kind === 4 && mergeHasStaticKeys(e.source);
}
function mergeHasStaticKeys(e) {
	const n = e.sources, t = e.kinds;
	for (let e = 0; e < n.length; e++) if (!entryHasStaticKeys(n[e], t[e])) return false;
	return true;
}
/** @internal Whether the own key set of a props object cannot change
* reactively: a plain object, or a merge/omit view over plain objects only.
* A consumer may then decide from `Object.getOwnPropertyDescriptor` once —
* "no `children` key" or "a data `children`" holds for the object's lifetime,
* so no tracking scope is needed for it (#3388). For a store, or a view with
* a store or memo leaf, keys can appear later and the reactive path is the
* only correct one. */ function hasStaticKeys(e) {
	if (!($PROXY in e)) return true;
	const n = recordOf(e);
	if (n instanceof MergeView) return mergeHasStaticKeys(n);
	return n !== void 0 && entryHasStaticKeys(n, 1);
}
function accessorDescriptor(e, n = true) {
	return {
		configurable: true,
		enumerable: n,
		get: e,
		set: trueFn
	};
}
/** The descriptor a consumer should see for `key` on an entry —
* the view proxies answer `getOwnPropertyDescriptor` with it, so it tells the
* truth through any depth of merge/omit layers.
*
* A DATA descriptor means "nothing reactive can hide behind this value": the
* key is a data property of a plain-object leaf — the compiler's own
* encoding of a static attribute. Everything else is an accessor: a getter
* on a leaf, a key on a store proxy (its "data" is a signal), or a key on a
* merge memo source (the whole object is reactive). That is what lets a
* consumer skip a reactive node for a static prop at the bottom of a
* component chain, and it is why the store case must NOT forward the store's
* own descriptor, which reports a value.
*
* `configurable: true` always — the target has no such property, and the
* Proxy invariants forbid reporting a non-configurable one. */
function sourceDescriptor(e, n, t, r = false) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return sourceDescriptor(e.source, e.kind, t, r);
	}
	if (n === 4) return mergeDescriptor(e, t);
	if (n === 3) return r || t in leafOf(e, n) ? accessorDescriptor(() => leafOf(e, n)[t]) : void 0;
	if (n === 2) {
		if (recordOf(e) !== void 0) return Reflect.getOwnPropertyDescriptor(e, t);
		return r || t in e ? accessorDescriptor(() => e[t]) : void 0;
	}
	const i = Reflect.getOwnPropertyDescriptor(e, t);
	if (i === void 0) return void 0;
	if (i.get !== void 0 || i.set !== void 0) return accessorDescriptor(() => e[t], i.enumerable);
	if (i.configurable) return i;
	return {
		configurable: true,
		enumerable: i.enumerable,
		writable: true,
		value: i.value
	};
}
/** @internal */ var MergeView = class {
	sources;
	kinds;
	/** key → the plain leaf that owns it (later sources win), built by an
	* enumeration or once the reads have paid for it (see `resolvedTable`)
	* when every leaf has static keys; `null` when one doesn't. Until then
	* the slot counts the per-key trap reads so far. One slot rather than a
	* counter field of its own: a view is built per source per component
	* layer, and each field initializer is a measurable share of a
	* constructor that small in the lower JIT tiers. */
	table = 0;
	/** see `tableOwnKeys` / `tableDescriptor` */
	keys = void 0;
	descs = void 0;
	constructor(e, n) {
		this.sources = e;
		this.kinds = n;
	}
};
/** @internal The record behind a merge() or omit() proxy — a `MergeView`
* (flattened `sources` with their `kinds`) or an `OmitView` — or undefined
* for anything else (a plain object, a store, a foreign proxy). Two fast
* traps on a proxy (`has`, then `$RECORD`), none on a plain object. */ function viewOf(e) {
	return e && $PROXY in e ? e[$RECORD] : void 0;
}
/** @internal The resolved key table of a merge/omit view — every own key of
* the view mapped to the plain object that owns it, in merged order (a key
* at the position of the last source that carries it, see `tableSet`) — or
* undefined when it has none: a leaf is a store or a memo source, whose
* keys can change, or the object is not a view at all.
*
* This is the flat object the eager copy used to build, made lazily and
* without copying: one pass over the leaves' own keys, then every
* `get`/`has`/descriptor is one lookup plus one read of the owning leaf, and
* a consumer (`spread` rerunning its effect) walks the table instead of
* re-deriving shadowing from the leaves each time. Own keys only, as the
* copy's were: a plain source's key set is fixed once merged (keys added to
* it later are not seen — the copy didn't see them either).
*
* It is built by an ENUMERATION — the `ownKeys` trap, or a consumer asking
* for it here — or once per-key reads have paid for it (`READS_FOR_TABLE`),
* not on the first read. A per-key read has a direct answer (a walk of the
* sources, last to first, one `in` each) whose cost is the source count,
* while the table's is every key of every leaf, so the walk wins until a
* view has been read about as many times as it has keys. On the server it
* never is: a component reads its props a few times, the element enumerates
* them once through its own source walk, and the view is gone — building on
* first read there cost a component chain a table per layer (profiled on
* the Kobalte-shaped chain: a third of SSR time in the table code and its
* garbage). On the
* client a view read on every reactive rerun crosses the threshold in its
* first few updates and is one lookup per read from then on, as before.
* Once built — by a `spread`, `Object.keys`, `{...props}`, or the count —
* every trap uses it. */ function resolvedTable(e) {
	if (!e || !($PROXY in e)) return void 0;
	const n = recordOf(e);
	if (n instanceof OmitView) return omitTable(n);
	return n === void 0 ? void 0 : mergeTable(n);
}
function mergeTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.sources, r = e.kinds;
		for (let n = 0; n < t.length; n++) if (!entryHasStaticKeys(t[n], r[n])) {
			e.table = null;
			return;
		}
		n = /* @__PURE__ */ new Map();
		collectTable$1(n, e, void 0);
		e.table = n;
	}
	return n === null ? void 0 : n;
}
function collectTable$1(e, n, t) {
	const r = n.sources, i = n.kinds;
	for (let n = 0; n < r.length; n++) {
		const f = r[n];
		if (i[n] === 1) {
			if (f.kind === 4) {
				if (t === void 0) t = [f];
				else t.push(f);
				collectTable$1(e, f.source, t);
				t.pop();
				continue;
			}
			const n = f.source;
			const r = Reflect.ownKeys(n);
			for (let i = 0; i < r.length; i++) {
				const u = r[i];
				if (!isHidden(f, u) && !hiddenByAny(t, u)) tableSet(e, u, n);
			}
		} else {
			const n = Reflect.ownKeys(f);
			for (let r = 0; r < n.length; r++) {
				const i = n[r];
				if (!hiddenByAny(t, i)) tableSet(e, i, f);
			}
		}
	}
}
function hiddenByAny(e, n) {
	if (e !== void 0) {
		for (let t = e.length - 1; t >= 0; t--) if (isHidden(e[t], n)) return true;
	}
	return false;
}
function tableSet(e, n, t) {
	if (e.has(n)) e.delete(n);
	e.set(n, t);
}
function omitTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.source;
		if (e.kind === 4) {
			if (!mergeHasStaticKeys(t)) {
				e.table = null;
				return;
			}
			n = /* @__PURE__ */ new Map();
			collectTable$1(n, t, [e]);
		} else if (e.kind === 0) {
			n = /* @__PURE__ */ new Map();
			const r = Reflect.ownKeys(t);
			for (let i = 0; i < r.length; i++) {
				const f = r[i];
				if (!isHidden(e, f)) n.set(f, t);
			}
		} else {
			e.table = null;
			return;
		}
		e.table = n;
	}
	return n === null ? void 0 : n;
}
var propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
function tableOwnKeys(e, n) {
	let t = e.keys;
	if (t === void 0) {
		t = e.keys = [];
		for (const [e, r] of n) if (propertyIsEnumerable.call(r, e)) t.push(e);
	}
	return t;
}
function tableDescriptor(e, n, t) {
	const r = n.get(t);
	if (r === void 0) return void 0;
	let i = e.descs;
	if (i === void 0) i = e.descs = /* @__PURE__ */ new Map();
	let f = i.get(t);
	if (f === void 0) {
		f = sourceDescriptor(r, 0, t);
		if (f === void 0) return void 0;
		i.set(t, f);
		return f;
	}
	if (f.get !== void 0) return f;
	return {
		configurable: true,
		enumerable: f.enumerable,
		writable: f.writable,
		value: r[t]
	};
}
var READS_FOR_TABLE = 16;
function mergeReadTable(e) {
	const n = e.table;
	if (typeof n === "object") return n === null ? void 0 : n;
	if (n + 1 < READS_FOR_TABLE) {
		e.table = n + 1;
		return;
	}
	return mergeTable(e);
}
function tableOf(e) {
	const n = e.table;
	return typeof n === "object" && n !== null ? n : void 0;
}
var MISSING = Symbol();
function mergeLookup(e, n) {
	const t = tableOf(e);
	if (t !== void 0) {
		const e = t.get(n);
		return e === void 0 ? MISSING : e[n];
	}
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) {
		const t = i[e];
		if (t === 0) {
			const t = r[e];
			if (n in t) return t[n];
			continue;
		}
		if (t === 1) {
			const t = r[e];
			if (isHidden(t, n)) continue;
			if (t.kind === 4) {
				const e = mergeLookup(t.source, n);
				if (e !== MISSING) return e;
				continue;
			}
			const i = viewSource(t);
			if (n in i) return i[n];
		} else {
			const i = leafOf(r[e], t);
			if (n in i) return i[n];
		}
	}
	return MISSING;
}
function mergeGet(e, n) {
	const t = mergeLookup(e, n);
	return t === MISSING ? void 0 : t;
}
function mergeHas(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return t.has(n);
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) if (sourceHas(r[e], i[e], n)) return true;
	return false;
}
function mergeDescriptor(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return tableDescriptor(e, t, n);
	const r = e.sources, i = e.kinds;
	for (let t = r.length - 1; t >= 0; t--) {
		if (!sourceHas(r[t], i[t], n)) continue;
		return sourceDescriptor(r[t], i[t], n, true) ?? accessorDescriptor(() => mergeGet(e, n));
	}
}
function mergeKeysOf(e, n, t) {
	const r = [];
	collectKeys(e, t === void 0 ? void 0 : [t], n, r, null);
	return r;
}
function collectKeys(e, n, t, r, i) {
	const f = e.sources, u = e.kinds;
	for (let e = 0; e < f.length; e++) {
		let o = f[e], c = u[e];
		let s;
		if (c === 1) {
			if (o.kind === 4) {
				if (n === void 0) n = [o];
				else n.push(o);
				collectKeys(o.source, n, t, r, i);
				n.pop();
				continue;
			}
			s = o;
			c = o.kind;
			o = o.source;
		}
		o = leafOf(o, c);
		const d = t ? ownEnumerableKeys(o) : leafKeys(o, c);
		for (let e = 0; e < d.length; e++) {
			const t = d[e];
			if (s !== void 0 && isHidden(s, t)) continue;
			if (hiddenByAny(n, t)) continue;
			addKey(r, i, t, o);
		}
	}
}
function addKey(e, n, t, r) {
	const i = e.indexOf(t);
	if (i !== -1) {
		e.splice(i, 1);
		if (n !== null) n.splice(i, 1);
	}
	e.push(t);
	if (n !== null) n.push(r);
}
function mergeEnumerableKeys(e, n) {
	const t = mergeTable(e);
	if (t === void 0) return mergeKeysOf(e, true, n);
	const r = tableOwnKeys(e, t);
	if (n === void 0) return r;
	const i = [];
	for (let e = 0; e < r.length; e++) if (!isHidden(n, r[e])) i.push(r[e]);
	return i;
}
var mergeTraps = {
	get(e, n, t) {
		if (typeof n === "symbol") {
			if (n === $PROXY) return t;
			if (n === $RECORD) return e;
			if (n === $TARGET) return void 0;
		}
		const r = e.table;
		let i;
		if (typeof r !== "object") {
			if (r + 1 < READS_FOR_TABLE) {
				e.table = r + 1;
				const t = e.sources, i = e.kinds;
				for (let r = t.length - 1; r >= 0; r--) {
					if (i[r] !== 0) return mergeGet(e, n);
					const f = t[r][n];
					if (f !== void 0 || n in t[r]) return f;
				}
				return;
			}
			i = mergeTable(e);
			if (i === void 0) return mergeGet(e, n);
		} else if (r === null) return mergeGet(e, n);
		else i = r;
		const f = i.get(n);
		return f === void 0 ? void 0 : f[n];
	},
	has(e, n) {
		if (n === $PROXY) return true;
		if (n === $TARGET || n === $RECORD) return false;
		const t = mergeReadTable(e);
		if (t !== void 0) return t.has(n);
		return mergeHas(e, n);
	},
	set: trueFn,
	deleteProperty: trueFn,
	getOwnPropertyDescriptor(e, n) {
		if (n === $PROXY || n === $TARGET || n === $RECORD) return void 0;
		const t = mergeReadTable(e);
		if (t !== void 0) return tableDescriptor(e, t, n);
		return mergeDescriptor(e, n);
	},
	ownKeys(e) {
		return mergeEnumerableKeys(e);
	}
};
/**
* Merges multiple props-like objects into a single proxy that *preserves
* reactivity*. Reads are forwarded to the right-most source that defines the
* property, so later sources override earlier ones (like `Object.assign`).
*
* Function arguments are treated as memo-backed sources — useful for passing
* derived defaults whose computation should track reactively.
*
* The result is a live VIEW of its sources, never a copy: creating it costs
* nothing per key, every read goes to the source that owns the key (a getter
* runs there, a data property is read live), and writing to it is a no-op.
* A single non-function source is returned as is. To own a mutable object,
* copy it: `{ ...merged }` snapshots the current values.
*
* Use this in component bodies to merge defaults / overrides without losing
* Solid's per-property tracking.
*
* Reading props, here and anywhere: a prop's getter is defined only for a
* read through its own object (`props.x`, `{ ...props }`, `Reflect.get`,
* these views). Forwarding its descriptor onto another object and reading it
* there is not supported — the compiler's server-side props keep their state
* on the instance, so the getter needs its object as receiver. A copy that
* must stay live defines its own getter that reads through the source, as
* the no-Proxy paths of merge() and omit() do.
*
* @example
* ```tsx
* function Button(_props: { label: string; type?: string; disabled?: boolean }) {
*   const props = merge({ type: "button", disabled: false }, _props);
*
*   return <button type={props.type} disabled={props.disabled}>{props.label}</button>;
* }
* ```
*/ function merge(...e) {
	if (e.length === 1 && typeof e[0] !== "function") return e[0];
	const n = new Array(e.length);
	const t = new Array(e.length);
	let r = 0;
	let i = void 0;
	let f = 0;
	for (let u = 0; u < e.length; u++) {
		const o = e[u];
		if (!o) continue;
		f++;
		i = o;
		if (typeof o === "function") {
			n[r] = createMemo$1(o);
			t[r++] = 3;
			continue;
		}
		if ($PROXY in o) {
			const e = recordOf(o);
			if (e instanceof MergeView) for (let i = 0; i < e.sources.length; i++) {
				n[r] = e.sources[i];
				t[r++] = e.kinds[i];
			}
			else if (e !== void 0) {
				n[r] = e;
				t[r++] = 1;
			} else {
				n[r] = o;
				t[r++] = 2;
			}
			continue;
		}
		n[r] = o;
		t[r++] = 0;
	}
	if (r !== n.length) {
		n.length = r;
		t.length = r;
	}
	if (SUPPORTS_PROXY) {
		if (f === 1 && typeof i !== "function") return i;
		return new Proxy(new MergeView(n, t), mergeTraps);
	}
	const u = Object.create(null);
	let o = false;
	let c = n.length - 1;
	for (let e = c; e >= 0; e--) {
		const t = n[e];
		if (!t) {
			e === c && c--;
			continue;
		}
		const r = Object.getOwnPropertyNames(t);
		for (let n = r.length - 1; n >= 0; n--) {
			const i = r[n];
			if (i === "__proto__" || i === "constructor") continue;
			if (!u[i]) {
				o = o || e !== c;
				const n = Object.getOwnPropertyDescriptor(t, i);
				u[i] = n.get ? {
					enumerable: true,
					configurable: true,
					get: n.get.bind(t)
				} : n;
			}
		}
	}
	if (!o) return n[c];
	const s = {};
	const d = Object.keys(u);
	for (let e = d.length - 1; e >= 0; e--) {
		const n = d[e], t = u[n];
		if (t.get) Object.defineProperty(s, n, t);
		else s[n] = t.value;
	}
	return s;
}
// ../../node_modules/.pnpm/solid-js@2.0.0/node_modules/solid-js/dist/solid.js
var IS_DEV = false;
function createContext(defaultValue, options) {
	const id = Symbol(options && options.name || "");
	function provider(props) {
		const value = props.value;
		const c = createMemo$1((p) => (p || setContext(provider, value), props.children), { lazy: true });
		return createMemo$1((p) => (p || setContext(provider, value), flatten(c())), {
			lazy: true,
			sync: true
		});
	}
	provider.id = id;
	provider.defaultValue = defaultValue;
	return provider;
}
function useContext(context) {
	return getContext(context);
}
function children(fn) {
	const c = createMemo$1(fn, { lazy: true });
	const memo = createMemo$1(() => flatten(c()), {
		lazy: true,
		sync: true
	});
	memo.toArray = () => {
		const v = memo();
		return Array.isArray(v) ? v : v != null ? [v] : [];
	};
	return memo;
}
var sharedConfig$1 = {
	hydrating: false,
	registry: void 0,
	done: false
};
var _createMemo;
var _createEffect;
var _createLoadingBoundary;
var _lazyHydrationLookup;
var tracing = 0;
var createMemo = (...args) => {
	return (_createMemo || createMemo$1)(...args);
};
var createSignal = createSignal$1;
var createRoot = createRoot$1;
var createRenderEffect = createRenderEffect$1;
var createEffect = (...args) => (_createEffect || createEffect$1)(...args);
var createLoadingBoundary = (fn, fallback, options) => (_createLoadingBoundary || createLoadingBoundary$1)(fn, fallback, options);
function createComponent(Comp, props, name, loc) {
	return untrack(() => Comp(props || {}));
}
function lazy(fn, options, moduleUrl) {
	const exportName = options?.export;
	let comp;
	let p;
	const load = () => {
		if (p) return p;
		const cur = p = fn();
		if (tracing) p = void 0;
		cur.then((mod) => {
			comp = () => exportName ? mod[exportName] : mod.default;
		}, () => {
			if (p === cur) p = void 0;
		});
		return cur;
	};
	const wrap = (props) => {
		if (sharedConfig$1.hydrating) comp = _lazyHydrationLookup(comp, moduleUrl, exportName);
		let local = comp;
		if (!local) {
			load();
			local = createMemo$1(() => {
				return load().then((mod) => exportName ? mod[exportName] : mod.default);
			});
		}
		let Comp;
		return createMemo$1(() => (Comp = (comp || local)()) ? createComponent(Comp, props) : "", { sync: true });
	};
	wrap.preload = load;
	wrap.moduleUrl = moduleUrl;
	return wrap;
}
var counter = 0;
function createUniqueId() {
	return sharedConfig$1.hydrating ? sharedConfig$1.getNextContextId() : `cl-${counter++}`;
}
var COMPONENT_BINDING = /*#__PURE__*/ Symbol.for("solid.component-binding");
var FLIGHT = /*#__PURE__*/ Symbol("solid.dynamic-flight");
function bindingOf(value) {
	return value?.[COMPONENT_BINDING] || void 0;
}
function dynamicCore$1(source, options, tagArm) {
	if (options?.static) return staticDynamic(untrack(source), tagArm);
	const sites = /* @__PURE__ */ new Set();
	let deliveredAddress;
	let kept;
	const resolveBinding = (next, prev) => {
		const binding = bindingOf(next);
		if (!binding) return next;
		deliveredAddress = binding.address;
		const prevBinding = bindingOf(prev);
		if (prevBinding && prevBinding.component === binding.component) {
			for (const deliver of sites) deliver(binding.address);
			kept = prev;
			return prev;
		}
		return next;
	};
	const sameInstance = (prev, next) => {
		if (next === kept) {
			kept = void 0;
			if (prev === next) return true;
		}
		const held = bindingOf(prev);
		const incoming = bindingOf(next);
		if (!held || !incoming || held.component !== incoming.component) return prev === next;
		if (deliveredAddress === void 0) return held.address === incoming.address;
		if (incoming.address !== deliveredAddress) {
			deliveredAddress = incoming.address;
			for (const deliver of sites) deliver(incoming.address);
		}
		return true;
	};
	const cached = createMemo((prev) => {
		const next = source();
		if (!next || typeof next.then !== "function") return resolveBinding(next, prev);
		return { [FLIGHT]: next };
	}, {
		lazy: true,
		equals: sameInstance
	});
	return (props) => {
		if (sharedConfig$1.hydrating) try {
			untrack(cached);
		} catch {}
		let latest = 0;
		const value = createMemo((prev) => {
			const c = cached();
			if (!c || !c[FLIGHT]) return resolveBinding(c, prev);
			const next = c[FLIGHT];
			const token = ++latest;
			return { then: (onFulfilled, onRejected) => next.then((resolved) => {
				const landed = token === latest ? resolveBinding(resolved, prev) : resolved;
				return onFulfilled ? onFulfilled(landed) : landed;
			}, onRejected) };
		}, { equals: sameInstance });
		return createMemo(() => {
			const component = value();
			switch (typeof component) {
				case "function": {
					const binding = bindingOf(component);
					if (binding) {
						const [address, setAddress] = createSignal(deliveredAddress ??= binding.address, { ownedWrite: true });
						sites.add(setAddress);
						onCleanup(() => sites.delete(setAddress));
						return untrack(() => binding.component(props, address));
					}
					return untrack(() => component(props));
				}
				case "string": return tagArm ? tagArm(component, props) : void 0;
			}
		});
	};
}
function staticDynamic(component, tagArm) {
	if (typeof component === "function") {
		const binding = bindingOf(component);
		if (binding) {
			const address = () => binding.address;
			return (props) => untrack(() => binding.component(props, address));
		}
		return (props) => untrack(() => component(props));
	}
	if (typeof component === "string" && tagArm) return (props) => tagArm(component, props);
	return () => void 0;
}
var narrowedError = (name) => {
	throw `Stale read from <${name}>.`;
};
function For(props) {
	const options = "fallback" in props ? {
		keyed: props.keyed,
		fallback: () => props.fallback
	} : { keyed: props.keyed };
	const owner = getOwner();
	let mapped;
	const create = () => runWithOwner(owner, () => mapArray(() => props.each, props.children, options));
	if (sharedConfig$1.hydrating) mapped = create();
	const list = () => (mapped ?? (mapped = create()))();
	return list;
}
function Show(props) {
	const keyed = props.keyed;
	const conditionValue = createMemo$1(() => props.when, void 0);
	const condition = keyed ? conditionValue : createMemo$1(conditionValue, {
		equals: (a, b) => !a === !b,
		sync: true
	});
	return createMemo$1(() => {
		const c = condition();
		if (c) {
			const child = props.children;
			return typeof child === "function" && child.length > 0 ? keyed ? untrack(() => child(c), IS_DEV) : untrack(() => child(() => {
				condition() || narrowedError("Show");
				return conditionValue();
			}), IS_DEV) : child;
		}
		return props.fallback;
	}, { sync: true });
}
function Switch(props) {
	const chs = children(() => props.children);
	const switchFunc = createMemo$1(() => {
		const mps = chs.toArray();
		let func = () => void 0;
		for (let i = 0; i < mps.length; i++) {
			const index = i;
			const mp = mps[i];
			if (mp == null) continue;
			const prevFunc = func;
			const conditionValue = createMemo$1(() => prevFunc() ? void 0 : mp.when, void 0);
			const condition = mp.keyed ? conditionValue : createMemo$1(conditionValue, {
				equals: (a, b) => !a === !b,
				sync: true
			});
			func = () => {
				const prev = prevFunc();
				if (prev) return prev;
				const c = condition();
				return c ? [
					index,
					c,
					conditionValue,
					mp
				] : void 0;
			};
		}
		return func;
	}, { sync: true });
	return createMemo$1(() => {
		const sel = switchFunc()();
		if (!sel) return props.fallback;
		const [index, value, conditionValue, mp] = sel;
		const child = mp.children;
		return typeof child === "function" && child.length > 0 ? mp.keyed ? untrack(() => child(value), IS_DEV) : untrack(() => child(() => {
			untrack(switchFunc)()?.[0] === index || narrowedError("Match");
			return conditionValue();
		}), IS_DEV) : child;
	}, { sync: true });
}
function Match(props) {
	return props;
}
function Loading(props) {
	return createLoadingBoundary(() => props.children, () => props.fallback, "on" in props ? { on: () => props.on } : void 0);
}
// ../../node_modules/.pnpm/solid-js@2.0.0/node_modules/solid-js/dist/internal.js
var heldRead = heldRead$1;
var dynamicCore = dynamicCore$1;
var sharedConfig = sharedConfig$1;
// ../../node_modules/.pnpm/@solidjs+web@2.0.0_solid-js@2.0.0/node_modules/@solidjs/web/dist/web.js
var DOMWithState = {
	INPUT: {
		value: 1,
		defaultValue: 2,
		checked: 1,
		defaultChecked: 2
	},
	SELECT: { value: 1 },
	OPTION: {
		value: 1,
		selected: 1,
		defaultSelected: 2
	},
	TEXTAREA: {
		value: 1,
		defaultValue: 2
	},
	VIDEO: {
		muted: 1,
		defaultMuted: 2
	},
	AUDIO: {
		muted: 1,
		defaultMuted: 2
	}
};
var ChildProperties = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]);
var $$SLOT = /*#__PURE__*/ Symbol("slot");
var $$INDEX = /*#__PURE__*/ Symbol("index");
var DelegatedEvents = /*#__PURE__*/ new Set([
	"beforeinput",
	"click",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
]);
var SVGElements = /*#__PURE__*/ new Set([
	"altGlyph",
	"altGlyphDef",
	"altGlyphItem",
	"animate",
	"animateColor",
	"animateMotion",
	"animateTransform",
	"circle",
	"clipPath",
	"color-profile",
	"cursor",
	"defs",
	"desc",
	"ellipse",
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feDropShadow",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence",
	"filter",
	"font",
	"font-face",
	"font-face-format",
	"font-face-name",
	"font-face-src",
	"font-face-uri",
	"foreignObject",
	"g",
	"glyph",
	"glyphRef",
	"hkern",
	"image",
	"line",
	"linearGradient",
	"marker",
	"mask",
	"metadata",
	"missing-glyph",
	"mpath",
	"path",
	"pattern",
	"polygon",
	"polyline",
	"radialGradient",
	"rect",
	"set",
	"stop",
	"svg",
	"switch",
	"symbol",
	"text",
	"textPath",
	"tref",
	"tspan",
	"use",
	"view",
	"vkern"
]);
var MathMLElements = /*#__PURE__*/ new Set([
	"annotation",
	"annotation-xml",
	"maction",
	"math",
	"menclose",
	"merror",
	"mfenced",
	"mfrac",
	"mi",
	"mmultiscripts",
	"mn",
	"mo",
	"mover",
	"mpadded",
	"mphantom",
	"mprescripts",
	"mroot",
	"mrow",
	"ms",
	"mspace",
	"msqrt",
	"mstyle",
	"msub",
	"msubsup",
	"msup",
	"mtable",
	"mtd",
	"mtext",
	"mtr",
	"munder",
	"munderover",
	"semantics"
]);
var Namespaces = {
	svg: "http://www.w3.org/2000/svg",
	mathml: "http://www.w3.org/1998/Math/MathML",
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
};
var transparentOptions = {
	transparent: true,
	sync: true
};
var syncOptions = { sync: true };
function effect(fn, effectFn, options) {
	createRenderEffect(fn, effectFn, options ? {
		sync: true,
		...options,
		transparent: !options.scope
	} : transparentOptions);
}
function memo(fn) {
	return createMemo(() => fn(), syncOptions);
}
function reconcileArrays(parentNode, a, b, marker) {
	let bLength = b.length, aEnd = a.length, bEnd = bLength, aStart = 0, bStart = 0, stamped, after, index, anchor;
	while (aStart < aEnd && a[aStart] === b[bStart]) {
		aStart++;
		bStart++;
	}
	if (aStart === aEnd && bStart === bEnd) return;
	const mv = parentNode.moveBefore && parentNode.isConnected;
	const slot = marker || parentNode;
	const insert = (n, ref) => {
		mv && n.isConnected ? parentNode.moveBefore(n, ref) : parentNode.insertBefore(n, ref);
		if (marker || n[$$SLOT]) n[$$SLOT] = slot;
	};
	if (!aEnd) {
		for (const n of b) insert(n, marker);
		return;
	}
	const isLive = (n) => n && n.parentNode === parentNode && (!(n = n[$$SLOT]) || n === slot);
	const ref = (k) => {
		while (k < bLength && !isLive(b[k])) k++;
		return b[k] || (after && after.parentNode !== parentNode ? marker || null : after);
	};
	after = isLive(anchor = a[aEnd - 1]) ? anchor.nextSibling : marker || null;
	while (aStart < aEnd || bStart < bEnd) {
		if (a[aStart] === b[bStart]) {
			aStart++;
			bStart++;
			continue;
		}
		while (aEnd > aStart && bEnd > bStart && a[aEnd - 1] === b[bEnd - 1]) {
			aEnd--;
			bEnd--;
		}
		if (aEnd === aStart) {
			anchor = ref(bEnd);
			while (bStart < bEnd) insert(b[bStart++], anchor);
		} else if (!isLive(anchor = a[aStart])) aStart++;
		else if (b[bStart] === a[aEnd - 1] && (anchor === b[bEnd - 1] || !stamped && anchor === b[bStart + 1] && a[aStart + 1] === b[bStart + 2])) do {
			insert(a[--aEnd], anchor);
			bStart++;
		} while (aStart < aEnd - 1 && bStart < bEnd && anchor === b[bEnd - 1] && b[bStart] === a[aEnd - 1]);
		else if (bStart < bEnd && anchor === b[bEnd - 1] && a[aStart + 1] !== b[bEnd - 2] && isLive(b[bStart]) && isLive(a[aEnd - 1])) {
			insert(anchor, ref(bEnd));
			aStart++;
			bEnd--;
		} else {
			if (!stamped) {
				stamped = 1;
				for (index = bStart; index < bEnd;) b[index][$$INDEX] = index++;
			}
			if ((index = anchor[$$INDEX]) >= 0 && b[index] === anchor) {
				if (bStart < index && index < bEnd) {
					let i = aStart, sequence = 1;
					while (++i < aEnd && i < bEnd && a[i] === b[index + sequence]) sequence++;
					if (sequence > index - bStart) while (bStart < index) insert(b[bStart++], anchor);
					else {
						const newNode = b[bStart++];
						aStart++;
						mv ? insert(newNode, anchor) : parentNode.replaceChild(newNode, anchor);
						if (marker || newNode[$$SLOT]) newNode[$$SLOT] = slot;
					}
				} else aStart++;
			} else {
				anchor.remove();
				aStart++;
			}
		}
	}
}
var EVENT_KEY = "_$$";
var $$EVENT_OWNER = "_$SOLID_EVENT_OWNER";
var $$EVENT_TUPLE = Symbol();
var hasOwn = Object.prototype.hasOwnProperty;
var INNER_OWNED = {};
var delegatedEvents = /* @__PURE__ */ new Set();
var delegatedContainers = /* @__PURE__ */ new Map();
function render(code, element, init, options = {}) {
	let disposer;
	registerDelegatedRoot(element);
	try {
		createRoot((dispose) => {
			disposer = dispose;
			if (options.onError) getOwner()[ROOT_ERROR_HOOK] = options.onError;
			const tree = code();
			if (element === document) effect(() => flatten(tree), () => {});
			else insert(element, () => tree, element.firstChild ? null : void 0, init, {
				...options.insertOptions,
				schedule: true
			});
		}, { id: options.renderId });
		flush();
	} catch (err) {
		if (disposer) disposer();
		unregisterDelegatedRoot(element);
		throw err;
	}
	return () => {
		disposer();
		unregisterDelegatedRoot(element);
		element.textContent = "";
	};
}
var policy;
function setTrustedTypesPolicy(value) {
	policy = value;
}
function create(html, bypassGuard, flag) {
	const t = document.createElement("template");
	t.innerHTML = policy ? policy.createHTML(html) : html;
	const node = t.content.firstChild;
	return flag === 2 ? node.firstChild : node;
}
function template(html, flag) {
	let node;
	const fn = (bypassGuard) => (node || (node = create(html, bypassGuard, flag)), flag === 1 ? document.importNode(node, true) : node.cloneNode(true));
	return fn;
}
function delegateEvents(eventNames) {
	for (const name of eventNames) if (!delegatedEvents.has(name)) {
		delegatedEvents.add(name);
		delegatedContainers.forEach((state, container) => attachDelegatedEvent(name, container, state));
	}
}
function registerDelegatedRoot(root) {
	const state = registerDelegatedContainer(root, root);
	if (state) state.roots = (state.roots || 0) + 1;
}
function unregisterDelegatedRoot(root) {
	const state = delegatedContainers.get(root);
	if (state) state.roots > 1 ? state.roots-- : delete state.roots;
	unregisterDelegatedContainer(root, root);
}
function registerDelegatedContainer(container, owner = container) {
	if (!container || !owner) return;
	let state = delegatedContainers.get(container);
	if (!state) delegatedContainers.set(container, state = {
		owners: /* @__PURE__ */ new Map(),
		handlers: /* @__PURE__ */ new Map()
	});
	state.owners.set(owner, (state.owners.get(owner) || 0) + 1);
	delegatedEvents.forEach((name) => attachDelegatedEvent(name, container, state));
	return state;
}
function unregisterDelegatedContainer(container, owner = container) {
	const state = delegatedContainers.get(container);
	if (!state) return;
	const count = state.owners.get(owner);
	if (count > 1) state.owners.set(owner, count - 1);
	else state.owners.delete(owner);
	if (state.owners.size) return;
	state.handlers.forEach((handler, name) => container.removeEventListener(name, handler));
	delegatedContainers.delete(container);
}
function attachDelegatedEvent(name, container, state) {
	if (state.handlers.has(name)) return;
	const handler = (e) => eventHandler(e, container, state);
	state.handlers.set(name, handler);
	container.addEventListener(name, handler);
}
var parentOf = (node) => node._$host || node.parentNode || node.host;
function findOwner(node, state) {
	let distance = 0;
	while (node) {
		if (state.owners.has(node)) return {
			owner: node,
			distance
		};
		distance++;
		node = parentOf(node);
	}
}
var claimHandlers = null;
var claimAttributeSets = [];
function runClaimHandlers(handlers, node) {
	for (let i = 0; i < handlers.length; i++) handlers[i](node);
}
function reclaimAttribute(node, name) {
	if (claimHandlers !== null && node._$claimed && claimAttributeSets.some((set) => set.includes(name.slice(name.indexOf(":") + 1)))) runClaimHandlers(claimHandlers, node);
}
function claimElement(node, owner) {
	if (claimHandlers !== null && !node._$claimed) {
		node._$claimed = true;
		if (owner === void 0) runClaimHandlers(claimHandlers, node);
		else runWithOwner(owner, () => runClaimHandlers(claimHandlers, node));
	}
	return node;
}
function setAttribute(node, name, value) {
	if (isHydrating(node)) return;
	const selectMultiple = name === "multiple" && node.localName === "select";
	if (value == null || value === false) node.removeAttribute(name);
	else {
		node.setAttribute(name, value === true ? "" : value);
		if (selectMultiple && !node._$multiple) {
			const options = node.options;
			for (let i = 0; i < options.length; i++) if (options[i].defaultSelected) options[i].selected = true;
		}
	}
	if (selectMultiple) node._$multiple = true;
	reclaimAttribute(node, name);
}
function setAttributeNS(node, namespace, name, value) {
	if (isHydrating(node)) return;
	if (value == null || value === false) node.removeAttributeNS(namespace, name.indexOf(":") > -1 ? name.split(":").pop() : name);
	else node.setAttributeNS(namespace, name, value === true ? "" : value);
	reclaimAttribute(node, name);
}
function className(node, value, prev) {
	if (typeof value === "number") value = "" + value;
	if (typeof prev === "number") prev = "" + prev;
	if (isHydrating(node)) {
		node._$classes = value && typeof value === "object" ? classListToObject(value) : void 0;
		return;
	}
	if (value == null || value === false) {
		if (prev || node._$classes) {
			node.removeAttribute("class");
			node._$classes = void 0;
		}
		return;
	}
	if (typeof value === "string") {
		if (node._$classes) node._$classes = void 0;
		value !== prev && node.setAttribute("class", value);
		return;
	}
	let applied;
	if (typeof prev === "string") {
		applied = {};
		node.removeAttribute("class");
	} else applied = node._$classes || classListToObject(prev || {});
	value = classListToObject(value);
	const classKeys = Object.keys(value);
	const prevKeys = Object.keys(applied);
	let i, len;
	for (i = 0, len = prevKeys.length; i < len; i++) {
		const key = prevKeys[i];
		if (!key || key === "undefined" || value[key]) continue;
		node.classList.remove(key);
	}
	for (i = 0, len = classKeys.length; i < len; i++) {
		const key = classKeys[i], classValue = !!value[key];
		if (!key || key === "undefined" || applied[key] === classValue || !classValue) continue;
		node.classList.add(key);
	}
	node._$classes = value;
}
function addEvent(node, name, handler, delegate) {
	if (delegate) {
		const key = EVENT_KEY + name;
		let data;
		if (Array.isArray(handler)) {
			data = handler[1];
			node[key] = handler[0];
		} else node[key] = handler;
		node[`${key}Data`] = data;
		return;
	}
	if (Array.isArray(handler)) {
		const handlerFn = handler[0];
		const listener = (e) => handlerFn.call(node, handler[1], e);
		listener[$$EVENT_TUPLE] = handler;
		node.addEventListener(name, listener);
		return listener;
	}
	node.addEventListener(name, handler, typeof handler !== "function" && handler);
	return handler;
}
function style(node, value, prev) {
	if (isHydrating(node)) return;
	if (!value) {
		if (prev || node._$styles) {
			setAttribute(node, "style");
			node._$styles = void 0;
		}
		return;
	}
	const nodeStyle = node.style;
	if (typeof value === "string") {
		node._$styles = void 0;
		return nodeStyle.cssText = value;
	}
	if (typeof prev === "string") {
		nodeStyle.cssText = "";
		prev = void 0;
	}
	let applied = node._$styles;
	if (!applied) applied = node._$styles = prev ? { ...prev } : {};
	let v, s;
	for (s in applied) if (!hasOwn.call(value, s) || value[s] == null) {
		nodeStyle.removeProperty(s);
		delete applied[s];
	}
	for (s in value) {
		if (!hasOwn.call(value, s)) continue;
		v = value[s];
		if (v != null && v !== applied[s]) {
			nodeStyle.setProperty(s, v);
			applied[s] = v;
		}
	}
}
function readShallow(value) {
	if (value === null || typeof value !== "object") return value;
	if (Array.isArray(value)) return value.map(readShallow);
	if (value[$PROXY] !== value) return value;
	const keys = Reflect.ownKeys(value);
	const out = {};
	for (let i = 0; i < keys.length; i++) {
		const k = keys[i];
		if (typeof k === "string") out[k] = value[k];
	}
	return out;
}
function spread(node, props, skipChildren, skip, name, loc) {
	const prevProps = {};
	const owner = claimHandlers !== null && (node.localName === "a" || node.localName === "form") ? getOwner() : void 0;
	let held = 0;
	const apply = (newProps) => {
		const r = newProps.ref;
		if (r !== prevProps.ref && (typeof r === "function" || Array.isArray(r))) ref(() => r, node);
		spreadHeld = held;
		assign(node, newProps, true, prevProps, true);
		spreadHeld = 0;
		if (owner !== void 0) claimElement(node, owner);
	};
	const read = (fn) => () => {
		const p = fn();
		held = heldRead();
		return p;
	};
	if (Array.isArray(props)) {
		effect(read(() => collectSources({}, props, void 0, skip)), apply);
		if (!skipChildren && !(skip !== void 0 && skip("children"))) insert(node, () => {
			for (let i = props.length - 1; i >= 0; i--) {
				const s = resolveSource(props[i]);
				if (s && entryHas(s, "children")) return entryGet(s, "children");
			}
		});
		return prevProps;
	}
	const collect = () => {
		const source = resolveSource(props);
		const newProps = {};
		const table = resolvedTable(source);
		if (table !== void 0) return collectTable(newProps, table, skip);
		if (source) {
			const view = viewOf(source);
			if (view instanceof OmitView) collectProps(newProps, view, 1, skip);
			else if (view !== void 0) collectSources(newProps, view.sources, view.kinds, skip);
			else collectProps(newProps, source, $PROXY in source ? 2 : 0, skip);
		}
		return newProps;
	};
	effect(read(collect), apply);
	if (!skipChildren && !(skip !== void 0 && skip("children"))) {
		if (typeof props !== "function" && props != null && hasStaticKeys(props)) {
			const desc = Object.getOwnPropertyDescriptor(props, "children");
			if (desc !== void 0) {
				if (desc.get === void 0) insert(node, desc.value);
				else insert(node, () => props.children);
			}
		} else insert(node, () => {
			const source = resolveSource(props);
			return source && entryHas(source, "children") ? entryGet(source, "children") : void 0;
		});
	}
	return prevProps;
}
function collectTable(out, table, skip) {
	for (const [prop, leaf] of table) {
		if (typeof prop !== "string" || prop === "children") continue;
		if (skip !== void 0 && skip(prop)) continue;
		const v = leaf[prop];
		out[prop] = prop === "style" || prop === "class" ? readShallow(v) : v;
	}
	return out;
}
function resolveSource(s) {
	return typeof s === "function" ? s() : s;
}
function entryHas(s, key) {
	const view = viewOf(s);
	return view instanceof OmitView ? sourceHas(view, 1, key) : key in s;
}
function entryGet(s, key) {
	const view = viewOf(s);
	return view instanceof OmitView ? sourceGet(view, 1, key) : s[key];
}
function collectSources(out, sources, kinds, skip) {
	const resolved = [];
	const resolvedKinds = [];
	for (let i = 0; i < sources.length; i++) pushEntry(resolved, resolvedKinds, sources[i], kinds !== void 0 ? kinds[i] : 3);
	for (let i = 0; i < resolved.length; i++) collectProps(out, resolved[i], resolvedKinds[i], skip, resolved, resolvedKinds, i + 1);
	return out;
}
function pushEntry(resolved, kinds, s, kind) {
	if (kind !== 3) {
		resolved.push(s);
		kinds.push(kind);
		return;
	}
	s = resolveSource(s);
	if (!s) return;
	const view = viewOf(s);
	if (view instanceof OmitView) {
		resolved.push(view);
		kinds.push(1);
	} else if (view !== void 0) {
		const f = view.sources, k = view.kinds;
		for (let j = 0; j < f.length; j++) pushEntry(resolved, kinds, f[j], k[j]);
	} else {
		resolved.push(s);
		kinds.push($PROXY in s ? 2 : 0);
	}
}
function collectProps(out, s, kind, skip, later, laterKinds, from) {
	const keys = sourceKeys(s, kind);
	outer: for (let i = 0; i < keys.length; i++) {
		const prop = keys[i];
		if (typeof prop !== "string" || prop === "children") continue;
		if (skip !== void 0 && skip(prop)) continue;
		if (later !== void 0) {
			for (let j = from; j < later.length; j++) if (sourceHas(later[j], laterKinds[j], prop)) continue outer;
		}
		const v = sourceGet(s, kind, prop);
		out[prop] = prop === "style" || prop === "class" ? readShallow(v) : v;
	}
}
function applyRef(r, element) {
	Array.isArray(r) ? r.flat(Infinity).forEach((f) => f && f(element)) : r(element);
}
function ref(fn, element) {
	const resolved = untrack(fn);
	runRefCallback(() => applyRef(resolved, element));
}
var SCOPE_OPTIONS = { scope: true };
var hydrationRt = null;
var selectInsert = null;
var hostRt = null;
function insert(parent, accessor, marker, current, options) {
	const multi = marker !== void 0;
	if (multi && !current) current = [];
	if (hydrationRt !== null) current = hydrationRt.claimInitial(parent, multi, current);
	if (typeof accessor !== "function") {
		accessor = normalize(accessor, current, multi, true);
		if (typeof accessor !== "function") {
			insertExpression(parent, accessor, current, marker);
			hostRt !== null && options && options.host && hostRt(accessor, options.host);
			return;
		}
	}
	if (multi && current.length === 0) {
		const placeholder = document.createTextNode("");
		parent.insertBefore(placeholder, marker);
		current = [placeholder];
	}
	let ran = false;
	effect(() => {
		if (hydrationRt !== null) current = hydrationRt.reclaimRegion(current, parent, marker);
		const value = normalize(accessor(), current, multi, true);
		const again = ran;
		ran = true;
		if (typeof value !== "function") return value;
		effect(() => (hydrationRt !== null && (current = hydrationRt.reclaimRegion(current, parent, marker)), normalize(value, current, multi)), (inner) => {
			current = insertExpression(parent, inner, current, marker);
			hostRt !== null && options && options.host && hostRt(current, options.host);
		}, again && !(options && options.schedule) ? {
			...options,
			schedule: true
		} : options);
		return INNER_OWNED;
	}, (value) => {
		if (value === INNER_OWNED) return;
		current = insertExpression(parent, value, current, marker);
		hostRt !== null && options && options.host && hostRt(current, options.host);
	}, accessor.$s ? options ? {
		...options,
		scope: true
	} : SCOPE_OPTIONS : options);
}
function assign(node, props, skipChildren, prevProps = {}, skipRef = false) {
	const nodeName = node.nodeName;
	props || (props = {});
	for (const prop in prevProps) if (!(prop in props)) {
		if (prop === "children") continue;
		prevProps[prop] = assignProp(node, prop, null, prevProps[prop], skipRef, nodeName);
	}
	for (const prop in props) {
		if (prop === "children") {
			if (!skipChildren) insertExpression(node, normalize(props.children, void 0, false));
			continue;
		}
		prevProps[prop] = assignProp(node, prop, props[prop], prevProps[prop], skipRef, nodeName);
	}
}
function getNextElement(template) {
	let key = sharedConfig.hydrating && getHydrationKey(), node = isHydrating() && sharedConfig.registry.get(key);
	if (!node) {
		if (!template) throw new Error(`Hydration Mismatch. Unable to find DOM nodes for hydration key: ${key}`);
		return template(true);
	}
	if (sharedConfig.completed) sharedConfig.completed.add(node);
	sharedConfig.registry.delete(key);
	return node;
}
function runHydrationEvents() {
	if (sharedConfig.events && !sharedConfig.events.queued) {
		queueMicrotask(() => {
			const { completed, events } = sharedConfig;
			if (!events) return;
			events.queued = false;
			while (events.length) {
				const [el, e] = events[0];
				if (!completed.has(el)) return;
				events.shift();
				let matchContainer, matchState, matchDistance, matches;
				for (const [container, state] of delegatedContainers) {
					if (!state.handlers.has(e.type)) continue;
					const entry = findOwner(e.target, state);
					if (!entry) continue;
					if (matchContainer) {
						if (!matches) matches = [{
							container: matchContainer,
							state: matchState,
							distance: matchDistance
						}];
						matches.push({
							container,
							state,
							distance: entry.distance
						});
					} else {
						matchContainer = container;
						matchState = state;
						matchDistance = entry.distance;
					}
				}
				if (matches) {
					matches.sort((a, b) => a.distance - b.distance);
					for (let i = 0; i < matches.length; i++) eventHandler(e, matches[i].container, matches[i].state);
				} else if (matchContainer) eventHandler(e, matchContainer, matchState);
				flush();
			}
			if (sharedConfig.done) {
				sharedConfig.events = _$HY.events = null;
				sharedConfig.completed = _$HY.completed = null;
			}
		});
		sharedConfig.events.queued = true;
	}
}
function isHydrating(node) {
	if (!sharedConfig.hydrating) return false;
	if (sharedConfig.isClaiming && !sharedConfig.isClaiming()) return false;
	if (!node || node.isConnected) return true;
	return serverComponentClaims !== null && serverComponentClaims.claimed(node);
}
var serverComponentClaims = null;
function classListToObject(classList) {
	if (Array.isArray(classList)) {
		const result = {};
		flattenClassList(classList, result);
		classList = result;
	}
	if (classList && typeof classList === "object") {
		const result = {}, keys = Object.keys(classList);
		for (let i = 0, len = keys.length; i < len; i++) {
			const key = keys[i];
			if (!classList[key]) continue;
			const classNames = key.trim().split(/\s+/);
			for (let j = 0, nameLen = classNames.length; j < nameLen; j++) classNames[j] && (result[classNames[j]] = true);
		}
		return result;
	}
	return classList;
}
function flattenClassList(list, result) {
	for (let i = 0, len = list.length; i < len; i++) {
		const item = list[i];
		if (Array.isArray(item)) flattenClassList(item, result);
		else if (typeof item === "object" && item != null) Object.assign(result, item);
		else if (typeof item !== "boolean" && (item || item === 0)) result[item] = true;
	}
}
var spreadHeld = 0;
function assignProp(node, prop, value, prev, skipRef, nodeName) {
	if (prop === "style") return style(node, value, prev), value;
	if (prop === "class") return className(node, value, prev), value;
	if (value === prev && (spreadHeld || DOMWithState[nodeName]?.[prop] !== 1)) return prev;
	if (prop === "ref") {
		if (!skipRef && value) ref(() => value, node);
		return value;
	}
	let c;
	const hasNamespace = prop.indexOf(":") > -1;
	if (!hasNamespace && prop.startsWith("on") && (c = prop.charCodeAt(2)) > 64 && c < 91) {
		const name = prop.slice(2).toLowerCase();
		const delegate = DelegatedEvents.has(name);
		if (!delegate && prev) {
			if (Array.isArray(value) && typeof prev === "function" && prev[$$EVENT_TUPLE] === value) return prev;
			node.removeEventListener(name, prev, typeof prev !== "function" && prev);
		}
		if (delegate || value) {
			const attached = addEvent(node, name, value, delegate);
			delegate && delegateEvents([name]);
			if (!delegate) return attached;
		}
	} else if (hasNamespace && prop.slice(0, 5) === "prop:" || ChildProperties.has(prop) || DOMWithState[nodeName]?.[prop]) {
		if (hasNamespace) prop = prop.slice(5);
		else if (isHydrating(node)) return value;
		if (prop === "value" && nodeName === "SELECT") writeSelectValue(node, value);
		else if ((prop === "value" || prop === "defaultValue") && (nodeName === "INPUT" || nodeName === "TEXTAREA")) {
			if (value == null && /^(checkbox|radio)$/.test(node.type)) node.removeAttribute("value");
			else node[prop] = value ?? "";
		} else node[prop] = value;
		reclaimAttribute(node, prop);
	} else {
		const ns = hasNamespace && Namespaces[prop.split(":")[0]];
		if (ns) setAttributeNS(node, ns, prop, value);
		else setAttribute(node, prop, value);
	}
	return value;
}
function eventHandler(e, container, state) {
	if (hydrationRt !== null && hydrationRt.dedupEvent(e)) return;
	const prev = e[$$EVENT_OWNER];
	let resumeNode;
	if (prev) {
		if (prev === true || prev === container || !container.contains(prev)) return;
		resumeNode = prev;
	}
	const owner = state.owners.size === 1 && state.owners.has(container) ? container : findOwner(e.target, state)?.owner;
	if (!owner) return;
	if (owner === resumeNode) return;
	e[$$EVENT_OWNER] = owner;
	let node = resumeNode || e.target;
	const key = EVENT_KEY + e.type;
	const define = (name, value) => Object.defineProperty(e, name, {
		configurable: true,
		value
	});
	const handleNode = () => {
		const handler = node[key];
		if (handler && !node.disabled) {
			define("currentTarget", node);
			const data = node[`${key}Data`];
			data !== void 0 ? handler.call(node, data, e) : typeof handler === "function" ? handler.call(node, e) : handler.handleEvent(e);
			if (e.cancelBubble) return;
		}
		node.host && typeof node.host !== "string" && !node.host._$host && node.contains(e.target) && define("target", node.host);
		return true;
	};
	const atOwner = () => node === owner || node.parentNode === owner;
	const walkUpTree = () => {
		while (node && handleNode() && !atOwner()) node = parentOf(node);
	};
	if (resumeNode) {
		if (resumeNode === e.target) node = parentOf(resumeNode);
		if (node && node !== owner) walkUpTree();
	} else if (e.composedPath) {
		const path = e.composedPath();
		if (path.length) {
			define("target", path[0]);
			for (let i = 0; i < path.length; i++) {
				node = path[i];
				if (!handleNode()) break;
				if (node._$host) {
					node = node._$host;
					walkUpTree();
					break;
				}
				if (atOwner()) break;
			}
		} else walkUpTree();
	} else walkUpTree();
	delete e.target;
	delete e.currentTarget;
}
function insertExpression(parent, value, current, marker) {
	if (hydrationRt !== null && isHydrating(parent)) {
		if (value && value !== current) {
			const arr = Array.isArray(value);
			for (const n of arr ? value : [value]) if (n && n.nodeType) {
				if (!isHydrating(n)) return current;
			} else if (arr && (typeof n === "string" || typeof n === "number")) return current;
		}
		return value;
	}
	if (value === current) return value;
	if (hydrationRt !== null && sharedConfig.hydrating && value && value.length !== 0) {
		const tracked = [].concat(current ?? []);
		if ([].concat(value).every((n) => (n === tracked[0] && tracked.shift(), n?.parentNode === parent)) && !tracked.length) return value;
	}
	const t = typeof value;
	if (t === "string" || t === "number") {
		const tc = typeof current;
		if (tc === "string" || tc === "number") parent.firstChild.data = value;
		else if (ownsAllChildren(parent, current)) parent.textContent = value;
		else {
			removeOwnedChildren(parent, current);
			parent.insertBefore(document.createTextNode(value), parent.firstChild);
		}
	} else if (value === void 0) cleanChildren(parent, current, marker);
	else if (value.nodeType) {
		if (Array.isArray(current)) cleanChildren(parent, current, marker ?? null, value);
		else if (current != null && current.nodeType) current.parentNode === parent ? parent.replaceChild(value, current) : parent.appendChild(value);
		else if (current != null && parent.firstChild) parent.replaceChild(value, parent.firstChild);
		else parent.appendChild(value);
		if (marker || value[$$SLOT]) value[$$SLOT] = marker || parent;
	} else if (Array.isArray(value)) {
		const currentArray = Array.isArray(current);
		for (let i = 0, len = value.length; i < len; i++) {
			const item = value[i], t = typeof item;
			if (t === "string" || t === "number") {
				const prev = currentArray ? current[i] : void 0;
				if (prev && prev.nodeType === 3) {
					const last = prev._$d;
					if (last !== item && (last !== void 0 || prev.data !== "" + item)) prev.data = prev._$d = item;
					value[i] = prev;
				} else value[i] = document.createTextNode(item);
			}
		}
		if (value.length === 0) cleanChildren(parent, current, marker);
		else if (currentArray) reconcileArrays(parent, current, value, marker);
		else {
			if (current != null) cleanChildren(parent, current);
			reconcileArrays(parent, [], value);
		}
	}
	selectInsert && selectInsert(parent);
	return value;
}
function selectChange(e) {
	(e = e.currentTarget || e)._$v = null;
	e.removeEventListener("change", selectChange, true);
}
function writeSelectValue(node, value) {
	const had = node._$v && node._$v.map;
	if (value != null && value.map) had || node.addEventListener("change", selectChange, true);
	else had && node.removeEventListener("change", selectChange, true);
	if (value == null) {
		node._$v = null;
		return queueMicrotask(() => node.value = value) || (node.value = value);
	}
	node._$v = value;
	(selectInsert ||= applySelectValue)(node);
	queueMicrotask(() => selectInsert(node));
}
function applySelectValue(p) {
	p && p._$v == null && (p = p.parentNode);
	const v = p && p._$v;
	if (v == null) return;
	if (v.map) {
		const o = [...p.options];
		for (let i = 0; i < o.length; i++) o[i].selected = v.some((x) => x == o[i].value);
		v.every((x) => o.some((el) => el.value == x)) && selectChange(p);
	} else p.value = v, p.selectedIndex > -1 && p.value == v && (p._$v = null);
}
function normalize(value, current, multi, doNotUnwrap) {
	value = flatten(value, {
		skipNonRendered: true,
		doNotUnwrap
	});
	if (doNotUnwrap && typeof value === "function") return value;
	if (multi && !Array.isArray(value)) value = [value != null ? value : ""];
	if (hydrationRt !== null && sharedConfig.hydrating && Array.isArray(value)) for (let i = 0, len = value.length; i < len; i++) {
		const item = value[i], prev = current && current[i], t = typeof item;
		if ((t === "string" || t === "number") && prev && prev.nodeType === 3 && isHydrating(prev)) value[i] = prev;
	}
	return value;
}
function ownsAllChildren(parent, current) {
	if (current == null) return true;
	if (Array.isArray(current)) return current.length ? parent.firstChild === current[0] && parent.lastChild === current[current.length - 1] : parent.firstChild === null;
	if (current === "") return parent.firstChild === null;
	if (current.nodeType) return parent.firstChild === current && parent.lastChild === current;
	const first = parent.firstChild;
	return first !== null && first.nodeType === 3 && parent.lastChild === first;
}
function removeOwnedChildren(parent, current) {
	if (Array.isArray(current)) for (let i = 0; i < current.length; i++) {
		const el = current[i];
		if (el.parentNode === parent) el.remove();
	}
	else if (current.nodeType) {
		if (current.parentNode === parent) current.remove();
	} else {
		const first = parent.firstChild;
		if (first && first.nodeType === 3) first.remove();
	}
}
function cleanChildren(parent, current, marker, replacement) {
	if (marker === void 0) {
		if (ownsAllChildren(parent, current)) return parent.textContent = "";
		return removeOwnedChildren(parent, current);
	}
	if (current.length) {
		let inserted = false;
		for (let i = current.length - 1; i >= 0; i--) {
			const el = current[i];
			if (replacement !== el) {
				const tag = el[$$SLOT];
				const owns = el.parentNode === parent && (!tag || tag === (marker || parent));
				if (replacement && !inserted && !i) owns ? parent.replaceChild(replacement, el) : parent.insertBefore(replacement, marker);
				else if (owns) el.remove();
			} else inserted = true;
		}
	} else if (replacement) parent.insertBefore(replacement, marker);
	if (replacement && (marker || replacement[$$SLOT])) replacement[$$SLOT] = marker || parent;
}
function getHydrationKey() {
	return sharedConfig.getNextContextId();
}
function dynamic(source, options) {
	return dynamicCore(source, options, staticElement);
}
function staticElement(tag, props) {
	const hydrating = sharedConfig.hydrating;
	const create = () => createElement(tag, untrack(() => props.is), untrack(() => props.xmlns));
	const el = hydrating ? getNextElement(create) : create();
	spread(el, props);
	if (hydrating) runHydrationEvents();
	return el;
}
function createElement(tagName, is = void 0, xmlns = void 0) {
	return xmlns ? document.createElementNS(xmlns, tagName, { is }) : SVGElements.has(tagName) ? document.createElementNS(Namespaces.svg, tagName) : MathMLElements.has(tagName) ? document.createElementNS(Namespaces.mathml, tagName) : document.createElement(tagName, { is });
}
// src/context.ts
var DevtoolsOnCloseContext = createContext(void 0);
var useDevtoolsOnClose = () => {
	const context = useContext(DevtoolsOnCloseContext);
	if (!context) throw new Error("useDevtoolsOnClose must be used within a TanStackRouterDevtools component");
	return context;
};
Object.defineProperty(exports, "DevtoolsOnCloseContext", {
	enumerable: true,
	get: function() {
		return DevtoolsOnCloseContext;
	}
});
Object.defineProperty(exports, "For", {
	enumerable: true,
	get: function() {
		return For;
	}
});
Object.defineProperty(exports, "Loading", {
	enumerable: true,
	get: function() {
		return Loading;
	}
});
Object.defineProperty(exports, "Match", {
	enumerable: true,
	get: function() {
		return Match;
	}
});
Object.defineProperty(exports, "Show", {
	enumerable: true,
	get: function() {
		return Show;
	}
});
Object.defineProperty(exports, "Switch", {
	enumerable: true,
	get: function() {
		return Switch;
	}
});
Object.defineProperty(exports, "addEvent", {
	enumerable: true,
	get: function() {
		return addEvent;
	}
});
Object.defineProperty(exports, "applyRef", {
	enumerable: true,
	get: function() {
		return applyRef;
	}
});
Object.defineProperty(exports, "className", {
	enumerable: true,
	get: function() {
		return className;
	}
});
Object.defineProperty(exports, "createComponent", {
	enumerable: true,
	get: function() {
		return createComponent;
	}
});
Object.defineProperty(exports, "createEffect", {
	enumerable: true,
	get: function() {
		return createEffect;
	}
});
Object.defineProperty(exports, "createMemo", {
	enumerable: true,
	get: function() {
		return createMemo;
	}
});
Object.defineProperty(exports, "createSignal", {
	enumerable: true,
	get: function() {
		return createSignal;
	}
});
Object.defineProperty(exports, "createUniqueId", {
	enumerable: true,
	get: function() {
		return createUniqueId;
	}
});
Object.defineProperty(exports, "delegateEvents", {
	enumerable: true,
	get: function() {
		return delegateEvents;
	}
});
Object.defineProperty(exports, "dynamic", {
	enumerable: true,
	get: function() {
		return dynamic;
	}
});
Object.defineProperty(exports, "effect", {
	enumerable: true,
	get: function() {
		return effect;
	}
});
Object.defineProperty(exports, "insert", {
	enumerable: true,
	get: function() {
		return insert;
	}
});
Object.defineProperty(exports, "lazy", {
	enumerable: true,
	get: function() {
		return lazy;
	}
});
Object.defineProperty(exports, "memo", {
	enumerable: true,
	get: function() {
		return memo;
	}
});
Object.defineProperty(exports, "merge", {
	enumerable: true,
	get: function() {
		return merge;
	}
});
Object.defineProperty(exports, "onCleanup", {
	enumerable: true,
	get: function() {
		return onCleanup;
	}
});
Object.defineProperty(exports, "onSettled", {
	enumerable: true,
	get: function() {
		return onSettled;
	}
});
Object.defineProperty(exports, "readShallow", {
	enumerable: true,
	get: function() {
		return readShallow;
	}
});
Object.defineProperty(exports, "render", {
	enumerable: true,
	get: function() {
		return render;
	}
});
Object.defineProperty(exports, "setAttribute", {
	enumerable: true,
	get: function() {
		return setAttribute;
	}
});
Object.defineProperty(exports, "setTrustedTypesPolicy", {
	enumerable: true,
	get: function() {
		return setTrustedTypesPolicy;
	}
});
Object.defineProperty(exports, "spread", {
	enumerable: true,
	get: function() {
		return spread;
	}
});
Object.defineProperty(exports, "template", {
	enumerable: true,
	get: function() {
		return template;
	}
});
Object.defineProperty(exports, "untrack", {
	enumerable: true,
	get: function() {
		return untrack;
	}
});
Object.defineProperty(exports, "useDevtoolsOnClose", {
	enumerable: true,
	get: function() {
		return useDevtoolsOnClose;
	}
});

//# sourceMappingURL=context-Cbfr0tIx.cjs.map