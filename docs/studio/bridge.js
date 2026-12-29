// ../../OriDrug_Workbench_Developer_0.7.0/frontend/src/device/case-mode.ts
var e = typeof location < "u" && /\/case\/(?:index\.html)?$/.test(location.pathname), t = [
	"疾病与研发目标",
	"文献与现有药物",
	"生物数据收集与整理",
	"靶点发现与优选",
	"靶点验证与风险",
	"蛋白结构获取与预测",
	"结合口袋识别与准备",
	"分子库与数据准备",
	"AI 分子生成与设计",
	"虚拟筛选与候选排序",
	"分子对接与结合模式",
	"分子动力学与结合分析",
	"命中分子确认",
	"先导优化与构效关系",
	"成药性与安全性评价",
	"实验验证与记录",
	"临床前开发",
	"临床与上市后"
], n = () => crypto.randomUUID(), r = (e) => {
	let t = Date.now();
	return e.map((e, r) => ({
		...e,
		id: n(),
		time: t + r / 1e3
	}));
};
function i(e) {
	try {
		let t = new URL(e);
		if (t.protocol === "https:" && !t.username && !t.password) return t.href;
	} catch {}
	return "";
}
function a(e) {
	if (!e || typeof e != "object") return !1;
	let t = e, n = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;
	if (!n.test(t.id) || !n.test(t.project) || !Number.isFinite(t.time) || t.time < 0 || !t.change || typeof t.change != "object") return !1;
	let r = t.change, a = (e, t) => typeof e == "string" && e.length <= t;
	return r.type === "project" ? a(r.title, 100) && !!r.title.trim() && a(r.question, 1200) : !Number.isInteger(r.stage) || r.stage < 1 || r.stage > 18 ? !1 : r.type === "focus" ? !0 : r.type === "fields" ? !!r.fields && typeof r.fields == "object" && Object.keys(r.fields).length <= 20 && Object.entries(r.fields).every(([e, t]) => /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(e) && a(t, 4500)) : r.type === "complete" ? typeof r.value == "boolean" : r.type === "job" ? n.test(r.request) && [
		"prepared",
		"running",
		"done",
		"failed"
	].includes(r.state) && a(r.message, 1500) && (r.run === void 0 || n.test(r.run)) && (r.report === void 0 || a(r.report, 28e3)) : r.type !== "record" || !r.entry ? !1 : [
		"note",
		"source",
		"table",
		"molecule",
		"calculation",
		"handoff",
		"receipt",
		"file",
		"filePart"
	].includes(r.entry.kind) && a(r.entry.title, 220) && a(r.entry.detail, 11e3) && (!r.entry.url || !!i(r.entry.url)) && (!r.entry.data || a(r.entry.data, 52e3));
}
var o = "oridrug.record.removed.v1.", s = "oridrug.project.archived.v1";
function c(e) {
	return e.type === "record" && e.entry.kind === "filePart" && e.entry.title === s;
}
function l(e) {
	return [
		"note",
		"source",
		"file"
	].includes(e.kind);
}
function ee(e) {
	let n = /* @__PURE__ */ new Map(), r = [...e].sort((e, t) => e.time - t.time || e.id.localeCompare(t.id));
	for (let e of r) {
		let r = n.get(e.project);
		r || (r = {
			id: e.project,
			title: "",
			question: "",
			created: e.time,
			updated: 0,
			focus: 1,
			stages: t.map(() => ({
				fields: {},
				records: [],
				done: !1
			})),
			jobs: []
		}, n.set(e.project, r));
		let i = e.change;
		if (r.updated = Math.max(r.updated, e.time), i.type === "project") {
			r.title = i.title, r.question = i.question;
			continue;
		}
		if (i.type === "record" && c(i)) {
			r.archivedAt = i.entry.detail === "1" ? e.time : void 0;
			continue;
		}
		let a = r.stages[i.stage - 1];
		if (i.type === "fields" && Object.assign(a.fields, i.fields), i.type === "record" && a.records.push({
			...i.entry,
			id: e.id,
			time: e.time
		}), i.type === "complete" && (a.done = i.value), i.type === "focus" && (r.focus = i.stage), i.type === "job") {
			let e = r.jobs.findIndex((e) => e.request === i.request);
			e >= 0 ? r.jobs[e] = i : r.jobs.push(i);
		}
	}
	for (let e of n.values()) for (let t of e.stages) {
		let e = new Set(t.records.filter((e) => e.kind === "filePart" && e.detail === "1" && e.title.startsWith(o)).map((e) => e.title.slice(26)));
		e.size && (t.records = t.records.filter((t) => !l(t) || !e.has(t.id)));
	}
	return [...n.values()].filter((e) => e.title).sort((e, t) => t.updated - e.updated || e.id.localeCompare(t.id));
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/typeof.js
function u(e) {
	"@babel/helpers - typeof";
	return u = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, u(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/toPrimitive.js
function te(e, t) {
	if (u(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (u(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/toPropertyKey.js
function ne(e) {
	var t = te(e, "string");
	return u(t) == "symbol" ? t : t + "";
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/defineProperty.js
function re(e, t, n) {
	return (t = ne(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// ../../OriDrug_Workbench_Developer_0.7.0/frontend/src/device/vault.ts
var d = class extends Error {
	constructor(e, t) {
		super(t), re(this, "status", void 0), this.status = e;
	}
}, f = "https://oridrug-workspace-sync.expert-root-6936.chatgpt.site".replace(/\/$/, ""), p = new TextEncoder(), m = new TextDecoder(), h = e ? "oridrug.publiccase.tab.v1" : "oridrug.workspace.tab.v1", ie = e ? "oridrug.publiccase.private.v1" : "oridrug.workspace.private.v1", g, _ = /* @__PURE__ */ new Set();
function v(e) {
	for (let t of _) t(e);
}
function y() {
	return g || (g = new Promise((e, t) => {
		let n = indexedDB.open(ie, 2);
		n.onupgradeneeded = (e) => {
			let t = n.result;
			e.oldVersion < 2 && t.createObjectStore("model-connections", { keyPath: "id" }), e.oldVersion || (t.createObjectStore("accounts", { keyPath: "name" }).createIndex("uid", "id", { unique: !0 }), t.createObjectStore("events", { keyPath: ["uid", "eid"] }).createIndex("owner", "uid"), t.createObjectStore("sessions", { keyPath: "id" }));
		}, n.onsuccess = () => {
			let t = n.result;
			t.onversionchange = () => {
				t.close(), g = void 0;
			}, e(t);
		}, n.onerror = () => {
			g = void 0, t(/* @__PURE__ */ Error("无法打开设备存储。请允许此应用保存项目，或换用常规浏览窗口。"));
		}, n.onblocked = () => {
			g = void 0, t(/* @__PURE__ */ Error("请关闭其他旧版工作台窗口后重试。"));
		};
	}), g);
}
function b(e) {
	return new Promise((t, n) => {
		e.onsuccess = () => t(e.result), e.onerror = () => n(e.error);
	});
}
function x(e) {
	return new Promise((t, n) => {
		e.oncomplete = () => t(), e.onabort = () => n(e.error || /* @__PURE__ */ Error("设备空间不足或写入被取消。")), e.onerror = () => {};
	});
}
async function S(e) {
	return b((await y()).transaction("accounts").objectStore("accounts").get(e));
}
async function ae(e, t = !1) {
	let n = (await y()).transaction("accounts", "readwrite"), r = x(n), i = n.objectStore("accounts");
	t ? i.add(e) : i.put(e), await r;
}
async function C(e) {
	return b((await y()).transaction("events").objectStore("events").index("owner").getAll(e));
}
function w(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 8192) t += String.fromCharCode(...e.subarray(n, n + 8192));
	return btoa(t);
}
function T(e) {
	return Uint8Array.from(atob(e), (e) => e.charCodeAt(0));
}
function E(e) {
	return crypto.getRandomValues(new Uint8Array(e));
}
async function D(e) {
	return crypto.subtle.importKey("raw", e, "AES-GCM", !1, ["encrypt", "decrypt"]);
}
async function O(e, t, n) {
	let r = E(12), i = await crypto.subtle.encrypt({
		name: "AES-GCM",
		iv: r,
		additionalData: p.encode(t)
	}, e, p.encode(JSON.stringify(n)));
	return {
		iv: w(r),
		box: w(new Uint8Array(i))
	};
}
async function k(e, t, n) {
	let r = await crypto.subtle.decrypt({
		name: "AES-GCM",
		iv: T(n.iv),
		additionalData: p.encode(t)
	}, e, T(n.box));
	return JSON.parse(m.decode(r));
}
async function A(t, n, r, i = 12e3, a) {
	if (e) throw new d(0, "公开案例储存在此浏览器。登录个人账号后可使用同步、社区与模型服务。");
	let o = new AbortController(), s = setTimeout(() => o.abort(), i);
	try {
		let e = await fetch(f + "/v1/" + t, {
			method: n === void 0 ? "GET" : "POST",
			credentials: "omit",
			cache: "no-store",
			redirect: "error",
			signal: a ? AbortSignal.any([o.signal, a]) : o.signal,
			headers: {
				...n === void 0 ? {} : { "Content-Type": "application/json" },
				...r ? { Authorization: "Bearer " + r } : {}
			},
			body: n === void 0 ? void 0 : JSON.stringify(n)
		}), i = await e.json().catch(() => null);
		if (!e.ok) throw new d(e.status, i?.error || "同步服务暂时不可用。");
		if (!i) throw new d(503, "同步服务暂时不可用。");
		return i;
	} catch (e) {
		throw e instanceof d ? e : new d(0, "暂时无法连接同步服务。");
	} finally {
		clearTimeout(s);
	}
}
async function oe(e) {
	try {
		if (await k(e.key, "account:" + e.account.id, e.account.check) !== e.account.id) throw Error();
	} catch {
		throw Error("用户名或密码不正确，或备份文件不完整。");
	}
}
async function se() {
	try {
		let e = sessionStorage.getItem(h);
		if (!e) return;
		let [t, n] = e.split("."), r = await b((await y()).transaction("sessions").objectStore("sessions").get(t));
		if (!r || r.expires < Date.now()) return;
		let i = await k(await D(T(n)), "tab:" + t, r.bundle), a = await S(i.name);
		if (!a || a.id !== r.uid) return;
		let o = T(i.material), s = {
			account: a,
			key: await D(o.slice(0, 32)),
			proof: w(o.slice(32)),
			token: i.token,
			expiry: i.expiry
		};
		return await oe(s), s;
	} catch {
		return;
	}
}
async function ce(e, t) {
	let n = r(t);
	if (!n.length) return [];
	let i = n.length > 120 && n.length <= 2808 && n[0].change.type === "project" && n.at(-1)?.change.type === "record" && n.every((e, t) => e.project === n[0].project && (t === 0 || e.change.type === "fields" && e.change.stage === 1 || e.change.type === "record" && e.change.stage === 1 && (e.change.entry.kind === "filePart" && e.change.entry.title.startsWith("oridrug.study.rows.v1.") || t === n.length - 1 && e.change.entry.kind === "receipt" && e.change.entry.title === "原版项目迁移回执")));
	if (n.length > 120 && !i || !n.every(a)) throw Error("记录内容超出范围，请检查名称、链接或文件大小。");
	let o = await Promise.all(n.map(async (t) => ({
		uid: e.account.id,
		eid: t.id,
		sent: !1,
		...await O(e.key, "event:" + e.account.id + ":" + t.id, t)
	}))), s = (await y()).transaction("events", "readwrite"), c = x(s);
	for (let e of o) s.objectStore("events").add(e);
	return await c, v(e.account.id), n;
}
async function j(e, t) {
	let n = await k(e.key, "event:" + e.account.id + ":" + t.eid, t);
	if (n.id !== t.eid || !a(n)) throw Error("有一条记录未通过完整性校验。");
	return n;
}
async function le(e) {
	return Promise.all((await C(e.account.id)).map((t) => j(e, t)));
}
async function M(e) {
	if (e.token && (e.expiry || 0) > Date.now() + 6e4) return;
	let t;
	try {
		t = await A("login", {
			name: e.account.name,
			proof: e.proof
		});
	} catch (n) {
		if (e.account.registered || !(n instanceof d) || n.status !== 401) throw n;
		t = await A("register", {
			...e.account,
			proof: e.proof
		});
	}
	if (t.account.id !== e.account.id) throw Error("同名账号的加密身份不同，请保留本机备份。");
	e.token = t.token, e.expiry = t.expires, e.account.registered || (e.account.registered = !0, await ae(e.account));
}
async function ue(e, t, n) {
	await M(e);
	try {
		return await A("model/complete", t, e.token, 52e3, n);
	} catch (r) {
		if (!(r instanceof d) || r.status !== 401) throw r;
		return e.token = void 0, await M(e), A("model/complete", t, e.token, 52e3, n);
	}
}
async function N(e) {
	let t = await b((await y()).transaction("model-connections").objectStore("model-connections").get(e.account.id));
	if (t) return k(e.key, "model:" + e.account.id, t.encrypted);
}
async function P(e, t) {
	let n = t === null ? null : await O(e.key, "model:" + e.account.id, t), r = (await y()).transaction("model-connections", "readwrite"), i = x(r), a = r.objectStore("model-connections");
	n ? a.put({
		id: e.account.id,
		encrypted: n
	}) : a.delete(e.account.id), await i;
}
async function F(t) {
	if (e) return "公开案例 · 已保存在此浏览器";
	if (!navigator.onLine) return "离线 · 已保存在本机";
	try {
		await M(t);
		let e = (await C(t.account.id)).filter((e) => !e.sent);
		for (let n = 0; n < e.length;) {
			let r = [], i = 0;
			for (; n < e.length && r.length < 16 && i + e[n].box.length < 79e4;) r.push(e[n]), i += e[n++].box.length;
			let a = await A("events", { events: r.map(({ eid: e, iv: t, box: n }) => ({
				eid: e,
				iv: t,
				box: n
			})) }, t.token), o = new Set(a.accepted), s = (await y()).transaction("events", "readwrite"), c = x(s);
			for (let e of r) o.has(e.eid) && s.objectStore("events").put({
				...e,
				sent: !0
			});
			await c;
		}
		let n = !0, r = !1, i = (await S(t.account.name))?.cursor || 0;
		for (; n;) {
			let e = await A("events?after=" + i, void 0, t.token);
			if (!Array.isArray(e.events) || e.cursor < i || e.more && e.cursor <= i) throw Error("同步响应无效。");
			if (await Promise.all(e.events.map((e) => j(t, e))), e.events.length) {
				let n = (await y()).transaction(["accounts", "events"], "readwrite"), i = x(n), a = n.objectStore("events");
				for (let n of e.events) a.put({
					uid: t.account.id,
					eid: n.eid,
					iv: n.iv,
					box: n.box,
					sent: !0
				});
				let o = n.objectStore("accounts"), s = o.get(t.account.name);
				s.onsuccess = () => {
					s.result?.id === t.account.id && (t.account.cursor = Math.max(s.result.cursor || 0, e.cursor), o.put({
						...s.result,
						cursor: t.account.cursor,
						registered: !0
					}));
				}, await i, r = !0;
			}
			i = e.cursor, n = e.more;
		}
		return r && v(t.account.id), "已同步";
	} catch (e) {
		return e instanceof d && e.status === 401 && (t.token = void 0, t.expiry = void 0), e instanceof d && (e.status === 0 || e.status >= 500) ? "已保存在本机 · 等待同步" : "已保存在本机 · " + (e instanceof Error ? e.message : "等待同步");
	}
}
function I(e) {
	return e.syncing || (e.syncing = F(e).finally(() => {
		e.syncing = void 0;
	})), e.syncing;
}
// ../../OriDrug_Workbench_Developer_0.7.0/frontend/src/device/model-providers.json
var L = [
	{
		id: "deepseek",
		label: "DeepSeek",
		address: "https://api.deepseek.com/v1/chat/completions",
		suggested_model: "deepseek-flash",
		portal: "https://platform.deepseek.com/api_keys",
		group: "china",
		transport: "direct",
		protocol: "deepseek"
	},
	{
		id: "openai",
		label: "OpenAI",
		address: "https://api.openai.com/v1/chat/completions",
		suggested_model: "gpt-5-mini",
		portal: "https://platform.openai.com/api-keys",
		group: "international",
		transport: "relay",
		protocol: "openai"
	},
	{
		id: "anthropic",
		label: "Anthropic Claude",
		address: "https://api.anthropic.com/v1/messages",
		suggested_model: "claude-sonnet-4-6",
		portal: "https://platform.claude.com/settings/keys",
		group: "international",
		transport: "relay",
		protocol: "anthropic"
	},
	{
		id: "google",
		label: "Google Gemini",
		address: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
		suggested_model: "gemini-3.5-flash-lite",
		portal: "https://aistudio.google.com/api-keys",
		group: "international",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "qwen",
		label: "阿里云百炼 / 通义千问",
		address: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
		suggested_model: "qwen-plus",
		portal: "https://bailian.console.aliyun.com/",
		group: "china",
		transport: "relay",
		protocol: "qwen"
	},
	{
		id: "qwen-global",
		label: "阿里云百炼 · 国际",
		address: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
		suggested_model: "qwen-plus",
		portal: "https://modelstudio.console.alibabacloud.com/",
		group: "china",
		transport: "relay",
		protocol: "qwen"
	},
	{
		id: "moonshot",
		label: "月之暗面 / Kimi",
		address: "https://api.moonshot.cn/v1/chat/completions",
		suggested_model: "kimi-k3.1-pro",
		portal: "https://platform.moonshot.cn/console/api-keys",
		group: "china",
		transport: "relay",
		protocol: "moonshot"
	},
	{
		id: "moonshot-global",
		label: "Kimi · 国际",
		address: "https://api.moonshot.ai/v1/chat/completions",
		suggested_model: "kimi-k3.1-pro",
		portal: "https://platform.moonshot.ai/",
		group: "china",
		transport: "relay",
		protocol: "moonshot"
	},
	{
		id: "zhipu",
		label: "智谱 / GLM",
		address: "https://open.bigmodel.cn/api/paas/v4/chat/completions",
		suggested_model: "glm-4.7",
		portal: "https://open.bigmodel.cn/",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "zai",
		label: "Z.ai / GLM · 国际",
		address: "https://api.z.ai/api/paas/v4/chat/completions",
		suggested_model: "glm-4.7",
		portal: "https://z.ai/manage-apikey/apikey-list",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "doubao",
		label: "火山方舟 / 豆包",
		address: "https://ark.cn-beijing.volces.com/api/v3/chat/completions",
		suggested_model: "",
		portal: "https://console.volcengine.com/ark/",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "minimax",
		label: "MiniMax",
		address: "https://api.minimaxi.com/anthropic/v1/messages",
		suggested_model: "MiniMax-M3",
		portal: "https://platform.minimaxi.com/",
		group: "china",
		transport: "relay",
		protocol: "anthropic-bearer"
	},
	{
		id: "minimax-global",
		label: "MiniMax · 国际",
		address: "https://api.minimax.io/anthropic/v1/messages",
		suggested_model: "MiniMax-M3",
		portal: "https://platform.minimax.io/",
		group: "china",
		transport: "relay",
		protocol: "anthropic-bearer"
	},
	{
		id: "siliconflow",
		label: "硅基流动 / SiliconFlow",
		address: "https://api.siliconflow.cn/v1/chat/completions",
		suggested_model: "Qwen/Qwen3-8B",
		portal: "https://cloud.siliconflow.cn/me/account/ak",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "baidu",
		label: "百度智能云 / 千帆",
		address: "https://qianfan.baidubce.com/v2/chat/completions",
		suggested_model: "ernie-4.5-turbo-128k",
		portal: "https://console.bce.baidu.com/qianfan/",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "tencent",
		label: "腾讯云 / 混元",
		address: "https://api.hunyuan.cloud.tencent.com/v1/chat/completions",
		suggested_model: "hunyuan-turbos-latest",
		portal: "https://console.cloud.tencent.com/hunyuan/api-key",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "xfyun",
		label: "讯飞星火",
		address: "https://spark-api-open.xf-yun.com/v1/chat/completions",
		suggested_model: "generalv3.5",
		portal: "https://console.xfyun.cn/",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "yi",
		label: "零一万物 / Yi",
		address: "https://api.lingyiwanwu.com/v1/chat/completions",
		suggested_model: "yi-lightning",
		portal: "https://platform.lingyiwanwu.com/",
		group: "china",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "mistral",
		label: "Mistral AI",
		address: "https://api.mistral.ai/v1/chat/completions",
		suggested_model: "mistral-small-latest",
		portal: "https://console.mistral.ai/api-keys/",
		group: "international",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "xai",
		label: "xAI Grok",
		address: "https://api.x.ai/v1/chat/completions",
		suggested_model: "grok-4-fast-non-reasoning",
		portal: "https://console.x.ai/",
		group: "international",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "perplexity",
		label: "Perplexity",
		address: "https://api.perplexity.ai/chat/completions",
		suggested_model: "sonar",
		portal: "https://www.perplexity.ai/account/api",
		group: "international",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "cerebras",
		label: "Cerebras",
		address: "https://api.cerebras.ai/v1/chat/completions",
		suggested_model: "gpt-oss-120b",
		portal: "https://cloud.cerebras.ai/",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "groq",
		label: "Groq",
		address: "https://api.groq.com/openai/v1/chat/completions",
		suggested_model: "openai/gpt-oss-20b",
		portal: "https://console.groq.com/keys",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "together",
		label: "Together AI",
		address: "https://api.together.xyz/v1/chat/completions",
		suggested_model: "",
		portal: "https://api.together.ai/settings/api-keys",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "fireworks",
		label: "Fireworks AI",
		address: "https://api.fireworks.ai/inference/v1/chat/completions",
		suggested_model: "",
		portal: "https://app.fireworks.ai/",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "openrouter",
		label: "OpenRouter",
		address: "https://openrouter.ai/api/v1/chat/completions",
		suggested_model: "openai/gpt-5-mini",
		portal: "https://openrouter.ai/settings/keys",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "nvidia",
		label: "NVIDIA API Catalog",
		address: "https://integrate.api.nvidia.com/v1/chat/completions",
		suggested_model: "",
		portal: "https://build.nvidia.com/",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "huggingface",
		label: "Hugging Face Inference",
		address: "https://router.huggingface.co/v1/chat/completions",
		suggested_model: "",
		portal: "https://huggingface.co/settings/tokens",
		group: "gateway",
		transport: "relay",
		protocol: "compatible"
	},
	{
		id: "ollama",
		label: "Ollama · 本机模型",
		address: "http://127.0.0.1:11434/v1/chat/completions",
		suggested_model: "oridrug-qwen:1.5b",
		portal: "https://ollama.com/",
		group: "local",
		transport: "direct",
		protocol: "compatible"
	},
	{
		id: "lmstudio",
		label: "LM Studio · 本机模型",
		address: "http://127.0.0.1:1234/v1/chat/completions",
		suggested_model: "",
		portal: "https://lmstudio.ai/",
		group: "local",
		transport: "direct",
		protocol: "compatible"
	}
], R = () => location.origin === "https://app.oridrug.local" && !!window.chrome?.webview;
function z(e, t = {}, n = 2e4) {
	let r = window.chrome?.webview;
	return !R() || !r ? Promise.reject(/* @__PURE__ */ Error("请在 Windows 应用中执行这项电脑操作。")) : new Promise((i, a) => {
		let o = crypto.randomUUID();
		function s() {
			clearTimeout(l), r.removeEventListener("message", c);
		}
		function c(e) {
			e.data?.channel === "oridrug.native.v1" && e.data.id === o && (s(), e.data.ok ? i(e.data.result) : a(Object.assign(Error(e.data.error?.message || "本机操作未完成。"), { code: e.data.error?.code })));
		}
		let l = setTimeout(() => {
			s(), a(/* @__PURE__ */ Error("本机操作响应超时，可重新检查任务记录。"));
		}, n);
		r.addEventListener("message", c);
		try {
			r.postMessage({
				channel: "oridrug.native.v1",
				id: o,
				command: e,
				params: t
			});
		} catch (e) {
			s(), a(e);
		}
	});
}
// ../../OriDrug_Workbench_Developer_0.7.0/frontend/src/device/connected-model.ts
var B = [...L, {
	id: "custom",
	label: "自定义兼容接口",
	address: "",
	suggested_model: "",
	portal: "",
	group: "custom",
	transport: "direct",
	protocol: "compatible"
}], V, H, U, W = 0, de = /* @__PURE__ */ new Set();
function G() {
	for (let e of de) e();
}
function K(e) {
	return B.find((t) => t.id === e);
}
function q(e) {
	return [
		"localhost",
		"127.0.0.1",
		"[::1]"
	].includes(e);
}
function J(e) {
	try {
		let t = new URL(e.trim());
		if (t.username || t.password || t.hash || t.search) throw Error();
		let n = q(t.hostname);
		if (t.protocol !== "https:" && !(n && t.protocol === "http:") || t.pathname === "/" || !t.pathname.endsWith("/chat/completions")) throw Error();
		return t.href;
	} catch {
		throw Error("请输入完整的 HTTPS /chat/completions 地址。本机服务也可用环回 HTTP 地址。");
	}
}
function fe(e) {
	try {
		return q(new URL(J(e)).hostname);
	} catch {
		return !1;
	}
}
function Y(e) {
	let t = K(e.provider);
	if (!t) throw Error("请选择模型服务。");
	let n = e.model.trim(), r = e.key.trim();
	if (n.length < 1 || n.length > 120 || /[\u0000-\u001f\u007f]/.test(n)) throw Error("请输入您的账户可以使用的模型名。");
	let i = e.provider === "custom" ? J(e.address) : t.address;
	if ((t.group !== "local" && (e.provider !== "custom" || !fe(i)) || r) && !/^[\x21-\x7e]{8,256}$/.test(r)) throw Error("请输入有效的 API Key。");
	return {
		provider: e.provider,
		model: n,
		key: r,
		address: i
	};
}
function X() {
	W++, H?.abort(), V?.lifetime.abort(), H = void 0, V = void 0, G();
}
function pe(e) {
	X(), U = e;
	let t = W;
	return N(e).then((n) => {
		!n || U !== e || W !== t || H || V || (V = {
			...Y(n),
			lifetime: new AbortController()
		}, G());
	}).catch(() => {}), () => {
		U === e && (U = void 0, X());
	};
}
var me = {
	400: "模型参数或模型名不受支持。",
	401: "API Key 校验失败。",
	402: "模型账户余额不足。",
	403: "当前密钥没有调用此模型的权限。",
	404: "没有找到对应的模型或 API 地址。",
	429: "模型请求较多，请稍后重试。"
};
async function Z(e, t, n, r, i, a = !1) {
	if (t.length + n.length > 4e4) throw Error("内容过长，请缩小本次请求范围。");
	i && (t += "\n只返回所需 JSON，不附 Markdown 标记。");
	let o = K(e.provider), s = a ? 512 : 3e3;
	if (o?.group === "local" && R()) {
		if (!U || r.aborted) throw Error("请先解锁当前工作区账户。");
		let a = await z("model.complete", {
			accountId: U.account.id,
			provider: e.provider,
			model: e.model,
			key: e.key,
			system: t,
			user: n,
			json: i,
			maxTokens: s
		}, 55e3);
		if (r.aborted) throw Error("本机模型任务已取消。");
		return a.content;
	}
	if (o?.transport === "relay") {
		if (!U) throw Error("请先登录后连接此模型。");
		try {
			return (await ue(U, {
				provider: e.provider,
				key: e.key,
				model: e.model,
				system: t,
				user: n,
				json: i,
				max_tokens: s
			}, r)).content;
		} catch (e) {
			throw e instanceof d && e.status === 404 ? Error("当前在线部署尚未启用模型转发，请使用工作台服务版或连接 DeepSeek。") : e;
		}
	}
	let c;
	try {
		c = await fetch(e.address, {
			method: "POST",
			headers: {
				...e.key ? { Authorization: "Bearer " + e.key } : {},
				"Content-Type": "application/json"
			},
			credentials: "omit",
			redirect: "error",
			cache: "no-store",
			signal: AbortSignal.any([r, AbortSignal.timeout(5e4)]),
			body: JSON.stringify({
				model: e.model,
				messages: [{
					role: "system",
					content: t
				}, {
					role: "user",
					content: n
				}],
				max_tokens: s,
				...e.provider === "deepseek" ? { thinking: { type: "disabled" } } : {},
				...i && ["deepseek", "ollama"].includes(e.provider) ? { response_format: { type: "json_object" } } : {}
			})
		});
	} catch {
		throw Error(o?.group === "local" ? "无法连接本机模型，请确认服务已启动并允许工作台访问。" : "无法连接模型，请检查网络、完整 API 地址和浏览器访问授权。");
	}
	if (!c.ok) throw Error(me[c.status] ?? "模型服务暂时不可用，请稍后重试。");
	try {
		let t = c.body?.getReader();
		if (!t) throw Error();
		let n = new TextDecoder(), r = "", i = 0;
		for (;;) {
			let { done: e, value: a } = await t.read();
			if (e) break;
			if (i += a.length, i > 1048576) throw await t.cancel(), Error();
			r += n.decode(a, { stream: !0 });
		}
		r += n.decode();
		let a = JSON.parse(r).choices?.[0]?.message?.content;
		if (typeof a != "string" || !a.trim()) throw Error();
		return (e.key.length >= 8 ? a.replaceAll(e.key, "[已隐藏 API Key]") : a).trim();
	} catch {
		throw Error("模型回复为空或格式无法读取，请重试。");
	}
}
function he() {
	return V ? `${K(V.provider)?.label || V.provider} · ${V.model}` : "";
}
async function ge(e) {
	let t = Y(e), n = U;
	H?.abort();
	let r = new AbortController(), i = ++W;
	H = r;
	try {
		if (await Z(t, "你正在进行账户连接测试。请回复两个英文字符 OK。", "OK", r.signal, !1, !0), H !== r || W !== i || U !== n || (n && await P(n, t), H !== r || W !== i || U !== n)) return;
		V?.lifetime.abort(), V = {
			...t,
			lifetime: r
		}, G();
	} finally {
		H === r && (H = void 0);
	}
}
async function _e() {
	let e = U;
	X(), e && await P(e, null);
}
async function ve(e, t, n = !1) {
	let r = V;
	if (!r) throw Error("请在个人空间的「模型连接」中先测试并连接一个模型。");
	if (!t.trim()) throw Error("请先输入要发送的内容。");
	return Z(r, e, t, r.lifetime.signal, n);
}
// bridge.ts
var Q;
async function ye() {
	return Q = await se(), Q && pe(Q), Q ? {
		id: Q.account.id,
		title: Q.account.label || Q.account.name
	} : null;
}
var be = () => Q?.key;
async function $(e = !1) {
	return Q ? (e && await I(Q), ee(await le(Q)).filter((e) => !e.archivedAt)) : [];
}
async function xe(e, t, n, r) {
	if (!Q || !(await $()).find((t) => t.id === e)) throw Error("请先打开个人工作区中的课题");
	if (r.length > 11e3) throw Error("内容较长，请精简复核意见后再写入");
	await ce(Q, [{
		project: e,
		change: {
			type: "record",
			stage: t,
			entry: {
				kind: "note",
				title: n.slice(0, 220),
				detail: r
			}
		}
	}]);
}
export { xe as attach, _e as clearConnectedProvider, ve as completeWithConnectedProvider, ge as connectProvider, he as connectedProviderLabel, ye as init, be as localKey, $ as projects };
