window.__ModuleLoader__.load({
	id: "dsh-workbuddy-connect-community",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/context-menu.ts
		/** Locate only this composer's open model root menu, never a different session. */
		function findContextMenu(anchor, provider, model) {
			let scope = anchor.parentElement;
			for (let depth = 0; scope !== null && depth < 6; depth++, scope = scope.parentElement) {
				const triggers = Array.from(scope.querySelectorAll("button[aria-haspopup=\"menu\"][aria-expanded=\"true\"][aria-controls]")).filter((button) => Array.from(button.querySelectorAll("[data-provider-id][data-model-id]")).some((label) => label.dataset["providerId"] === provider && label.dataset["modelId"] === model));
				if (triggers.length !== 1) continue;
				const id = triggers[0]?.getAttribute("aria-controls");
				const menu = id ? document.getElementById(id) : null;
				if (!(menu instanceof HTMLElement) || menu.getAttribute("role") !== "menu") return void 0;
				const items = Array.from(menu.children).filter((child) => child.getAttribute("role") === "menuitem");
				if (items.length < 1 || !items[0]?.querySelector("[data-provider-id][data-model-id]")) return void 0;
				return menu;
			}
		}
		// src/status-paths.ts
		/** Plugin-owned status endpoint consumed by its browser half. */
		const WORKBUDDY_STATUS_PATH = "/plugins/dsh-workbuddy-connect/status";
		/**
		* Plugin-owned probe control endpoint.
		*
		* Both status and control routes require the Host's authenticated owner, plus
		* loopback Host/Origin checks. Controls also require the in-process key the
		* authenticated browser receives with the status document.
		*/
		const WORKBUDDY_PROBE_PATH = "/plugins/dsh-workbuddy-connect/probe";
		/**
		* The international (WorkBuddy AI) variant's own pair of routes.
		*
		* Kept as separate constants rather than a computed suffix so both halves
		* reference literal strings: the browser bundle and the host bundle are built
		* independently, and a shared expression is one build-config drift away from
		* the desk asking a route the host never mounted.
		*/
		const WORKBUDDY_AI_STATUS_PATH = "/plugins/dsh-workbuddy-connect/ai/status";
		const WORKBUDDY_AI_PROBE_PATH = "/plugins/dsh-workbuddy-connect/ai/probe";
		/**
		* Same-origin route backing the browser's update reminder.
		*
		* Loopback Host/Origin gated; it answers public npm/GitHub metadata only.
		* Unlike account status and controls it carries no private state or key.
		*/
		const WORKBUDDY_UPDATE_PATH = "/plugins/dsh-workbuddy-connect/update";
		/** Every reason code, for validation without trusting a wire value. */
		const SIGNED_OUT_REASON_CODES = [
			"no-credential",
			"credential-region-mismatch",
			"encrypted-credential-unreadable",
			"electron-binary-not-found",
			"electron-binary-ambiguous",
			"electron-binary-unavailable",
			"electron-path-invalid",
			"electron-discovery-incomplete"
		];
		/** Whether a value is one of the closed set of signed-out reason codes. */
		function isWorkBuddySignedOutReasonCode(value) {
			return typeof value === "string" && SIGNED_OUT_REASON_CODES.includes(value);
		}
		// src/client/status-document.ts
		/**
		* Whether a parsed status response really is a status document.
		*
		* A 200 is not a promise about the body: it may be empty, literal `null`, a
		* non-JSON page from a proxy, or an array. Both halves of the browser plugin
		* read the same route, so both must agree on what is valid — storing an
		* unreadable value puts something in state that the next render dereferences.
		*
		* The check is deliberately limited to the discriminator (plus `error`'s
		* `message`, which the error paragraph renders): validating optional fields
		* here would reject documents the host legitimately omits fields from.
		*
		* `reasonCode` is therefore *not* rejected here — a card renders `reason`
		* either way — but every reader must narrow it with
		* `isWorkBuddySignedOutReasonCode` before branching on it, since the wire
		* value is not guaranteed to be inside the enum.
		*/
		function isWorkBuddyWebStatus(value) {
			if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
			const wrapped = value;
			const status = wrapped["status"];
			if (status === "signed-out" || status === "signed-in") return true;
			return status === "error" && typeof wrapped["message"] === "string";
		}
		// src/toolkit-types.ts
		function toolkitPath(provider) {
			return `/plugins/dsh-workbuddy-connect/${provider === "workbuddy-ai" ? "ai/" : ""}toolkit`;
		}
		// src/client/toolkit-observations.ts
		function object$1(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		const number = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER;
		const count = (value, max = 5e3) => number(value) && Number.isInteger(value) && value <= max;
		const time = (value) => number(value) && Number.isSafeInteger(value) && value <= 864e13;
		const text = (value, max = 512) => typeof value === "string" && value.length > 0 && value.length <= max && !/[\u0000-\u001f\u007f]/u.test(value);
		const label$1 = (value, max) => typeof value === "string" && value.length <= max && !/[\u0000-\u001f\u007f]/u.test(value);
		const optional = (value, validate) => value === void 0 || validate(value);
		const choice = (value, allowed) => typeof value === "string" && allowed.includes(value);
		function horizon(value) {
			return object$1(value) && number(value["total"]) && count(value["packages"], 100) && optional(value["earliestEndTimeMs"], time);
		}
		function credits(value) {
			return object$1(value) && number(value["total"]) && optional(value["unlimited"], (flag) => flag === true) && optional(value["cycleResetTime"], (value) => label$1(value, 80)) && Array.isArray(value["accounts"]) && value["accounts"].length <= 100 && value["accounts"].every((row) => object$1(row) && label$1(row["packageName"], 160) && number(row["remain"]) && number(row["size"]) && optional(row["unlimited"], (flag) => flag === true) && optional(row["endTimeMs"], time)) && optional(value["expiry"], (value) => object$1(value) && [
				"within24h",
				"within3d",
				"within7d"
			].every((key) => horizon(value[key])));
		}
		function windows(value) {
			return object$1(value) && [
				"1",
				"7",
				"30"
			].every((key) => {
				const row = value[key];
				return object$1(row) && count(row["requests"]) && count(row["knownCreditRequests"]) && count(row["unknownCreditRequests"]) && number(row["observedCredits"]) && Number(row["knownCreditRequests"]) + Number(row["unknownCreditRequests"]) === row["requests"];
			});
		}
		/** Optional extensions are bounded and region scoped before any values reach presentation. */
		function validToolkitObservations(value, expectedId, savedIds) {
			const account = (id) => typeof id === "string" && expectedId.test(id);
			const map = (value, validate) => object$1(value) && Object.keys(value).length <= 100 && Object.entries(value).every(([id, row]) => savedIds.has(id) && account(id) && object$1(row) && validate(row, id));
			if (!optional(value["accountCredits"], (value) => map(value, (row) => optional(row["credits"], credits) && optional(row["refreshedAt"], time) && optional(row["error"], (error) => error === "credits-unavailable")))) return false;
			if (!optional(value["checkinResults"], (value) => map(value, (row, id) => row["account"] === id && time(row["time"]) && choice(row["source"], ["manual", "automatic"]) && choice(row["outcome"], [
				"succeeded",
				"failed",
				"unknown",
				"disabled",
				"not-eligible",
				"already-checked-in",
				"day-unavailable",
				"already-admitted"
			]) && optional(row["credit"], number)))) return false;
			return optional(value["usage"], (value) => {
				if (!object$1(value) || !choice(value["status"], [
					"available",
					"history-invalid",
					"storage-unavailable"
				]) || !choice(value["persistence"], [
					"persisted",
					"pending",
					"unavailable"
				])) return false;
				const coverage = value["coverage"];
				return object$1(coverage) && coverage["retentionDays"] === 31 && count(coverage["maxRecords"]) && Number(coverage["maxRecords"]) >= 1 && count(coverage["maxBytes"], 4194304) && Number(coverage["maxBytes"]) >= 512 && (coverage["from"] === null || time(coverage["from"])) && time(coverage["to"]) && (coverage["from"] === null || Number(coverage["from"]) <= Number(coverage["to"])) && typeof coverage["truncated"] === "boolean" && windows(value["windows"]) && Array.isArray(value["byAccount"]) && value["byAccount"].length <= 101 && value["byAccount"].every((row) => object$1(row) && account(row["account"]) && windows(row["windows"])) && Array.isArray(value["byModel"]) && value["byModel"].length <= 5e3 && value["byModel"].every((row) => object$1(row) && text(row["model"]) && windows(row["windows"])) && Array.isArray(value["recent"]) && value["recent"].length <= 100 && value["recent"].every((row) => object$1(row) && account(row["account"]) && text(row["model"]) && text(row["responseId"]) && time(row["completedAt"]) && optional(row["credit"], number));
			});
		}
		// src/client/ToolkitAccountUsage.tsx
		const small$1 = {
			margin: 0,
			color: "var(--dsw-alias-label-tertiary)",
			fontSize: 12,
			lineHeight: "18px",
			overflowWrap: "anywhere"
		};
		const column$1 = {
			display: "flex",
			flexDirection: "column",
			gap: 8,
			minWidth: 0
		};
		const formatNumber$1 = (value) => new Intl.NumberFormat(void 0, { maximumFractionDigits: 4 }).format(value);
		function formatTime$1(value, t) {
			if (value === void 0) return t("toolkitUnknownTime");
			try {
				return new Intl.DateTimeFormat(void 0, {
					dateStyle: "medium",
					timeStyle: "short"
				}).format(new Date(value));
			} catch {
				return t("toolkitUnknownTime");
			}
		}
		function checkinOutcome(value) {
			switch (value) {
				case "succeeded": return "toolkitCheckinSucceeded";
				case "failed": return "toolkitCheckinFailed";
				case "already-checked-in": return "toolkitCheckinAlready";
				case "not-eligible": return "toolkitCheckinIneligible";
				case "disabled": return "toolkitCheckinDisabled";
				case "day-unavailable": return "toolkitCheckinDayUnavailable";
				case "already-admitted": return "toolkitCheckinAdmitted";
				default: return "toolkitCheckinUnknown";
			}
		}
		function AccountObservation({ overview, checkin, name, t }) {
			const credits = overview?.credits;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: column$1,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						children: credits === void 0 ? t("toolkitCreditsUnknown") : credits.unlimited ? t("toolkitCreditsUnlimited") : t("toolkitCreditsTotal", { credits: formatNumber$1(credits.total) })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						children: credits?.expiry === void 0 ? t("toolkitCreditExpiryUnknown") : `${t("toolkitCredits24h", { credits: formatNumber$1(credits.expiry.within24h.total) })} · ${t("toolkitCredits7d", { credits: formatNumber$1(credits.expiry.within7d.total) })}`
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						style: small$1,
						children: [t("toolkitCreditsRefreshed", { time: formatTime$1(overview?.refreshedAt, t) }), overview?.error ? ` · ${t("toolkitCreditsError")}` : ""]
					}),
					checkin === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						style: small$1,
						role: "status",
						children: [
							name,
							" · ",
							t(checkin.source === "automatic" ? "toolkitCheckinAutomatic" : "toolkitCheckinManual"),
							" · ",
							formatTime$1(checkin.time, t),
							" · ",
							t(checkinOutcome(checkin.outcome)),
							checkin.credit === void 0 ? "" : ` · ${t("toolkitCheckinCredits", { credits: formatNumber$1(checkin.credit) })}`
						]
					})
				]
			});
		}
		function ToolkitUsage({ usage, accounts, owner, t }) {
			const [period, setPeriod] = (0, react.useState)("1");
			const accountName = (id) => {
				const index = accounts.findIndex((account) => account.id === id);
				return index >= 0 ? accounts[index].label?.trim() || t("toolkitAccountName", { number: index + 1 }) : id === owner ? t("toolkitPrimaryAccount") : t("toolkitUnknownAccount");
			};
			const summary = (totals) => t("toolkitUsageTotals", {
				requests: formatNumber$1(totals.requests),
				credits: formatNumber$1(totals.observedCredits),
				unknown: formatNumber$1(totals.unknownCreditRequests)
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: column$1,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: small$1,
					children: t("toolkitUsageCoverage")
				}), usage === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: small$1,
					children: t("toolkitUsageUnavailable")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: {
							...small$1,
							display: "flex",
							flexWrap: "wrap",
							alignItems: "center",
							gap: 8
						},
						children: [t("toolkitUsagePeriod"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							"aria-label": t("toolkitUsagePeriod"),
							value: period,
							style: {
								font: "inherit",
								color: "var(--dsw-alias-label-primary)",
								background: "var(--dsw-alias-bg-layer-1)",
								border: "1px solid var(--dsw-alias-border-l2)",
								borderRadius: 6,
								padding: 6
							},
							onChange: (event) => {
								if ([
									"1",
									"7",
									"30"
								].includes(event.currentTarget.value)) setPeriod(event.currentTarget.value);
							},
							children: [
								"1",
								"7",
								"30"
							].map((days) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: days,
								children: t("toolkitUsageDays", { days })
							}, days))
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						children: summary(usage.windows[period])
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						children: t("toolkitUsageLimits", {
							days: usage.coverage.retentionDays,
							records: formatNumber$1(usage.coverage.maxRecords),
							mib: formatNumber$1(usage.coverage.maxBytes / 1024 / 1024)
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						children: t("toolkitUsageRange", {
							from: formatTime$1(usage.coverage.from ?? void 0, t),
							to: formatTime$1(usage.coverage.to, t)
						})
					}),
					usage.coverage.truncated ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						role: "status",
						children: t("toolkitUsageTruncated")
					}) : null,
					usage.status !== "available" || usage.persistence !== "persisted" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						role: "status",
						children: t(usage.status === "history-invalid" ? "toolkitUsageInvalid" : usage.status === "storage-unavailable" || usage.persistence === "unavailable" ? "toolkitUsageStorageError" : "toolkitUsagePending")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: small$1,
						children: t("toolkitUsageAccounts")
					}),
					usage.byAccount.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small$1,
						children: t("toolkitUsageEmpty")
					}) : usage.byAccount.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						style: small$1,
						children: [
							accountName(row.account),
							" · ",
							summary(row.windows[period])
						]
					}, row.account)),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", {
						style: {
							...small$1,
							cursor: "pointer"
						},
						children: t("toolkitUsageModels", { count: usage.byModel.length })
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...column$1,
							maxHeight: 240,
							overflowY: "auto",
							marginTop: 8
						},
						children: usage.byModel.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							style: small$1,
							children: [
								row.model,
								" · ",
								summary(row.windows[period])
							]
						}, row.model))
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", {
						style: {
							...small$1,
							cursor: "pointer"
						},
						children: t("toolkitUsageRecent", { count: usage.recent.length })
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...column$1,
							maxHeight: 320,
							overflowY: "auto",
							marginTop: 8
						},
						children: usage.recent.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							style: small$1,
							children: [
								accountName(row.account),
								" · ",
								row.model,
								" · ",
								formatTime$1(row.completedAt, t),
								" · ",
								row.credit === void 0 ? t("toolkitCreditsUnknown") : t("toolkitObservedCredits", { credits: formatNumber$1(row.credit) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("br", {}),
								t("toolkitUsageResponse", { id: row.responseId })
							]
						}, `${row.account}:${row.responseId}`))
					})] })
				] })]
			});
		}
		// src/client/WorkBuddyToolkitPanel.tsx
		const column = {
			display: "flex",
			flexDirection: "column",
			gap: 12,
			minWidth: 0
		};
		const row = {
			display: "flex",
			alignItems: "center",
			flexWrap: "wrap",
			gap: 8,
			minWidth: 0
		};
		const small = {
			margin: 0,
			color: "var(--dsw-alias-label-tertiary)",
			fontSize: 12,
			lineHeight: "18px",
			overflowWrap: "anywhere"
		};
		const button = {
			minHeight: 34,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 18,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			padding: "6px 12px",
			font: "inherit",
			fontSize: 13,
			cursor: "pointer"
		};
		const input = {
			boxSizing: "border-box",
			minHeight: 34,
			width: "100%",
			minWidth: 0,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 6,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			padding: "6px 8px",
			font: "inherit",
			fontSize: 13
		};
		const group = {
			...column,
			margin: 0,
			padding: "12px 0",
			border: 0,
			borderTop: "1px solid var(--dsw-alias-border-l2)"
		};
		const legend = {
			padding: "0 8px 0 0",
			color: "var(--dsw-alias-label-primary)",
			fontSize: 13,
			fontWeight: 600
		};
		const label = {
			display: "flex",
			alignItems: "flex-start",
			gap: 8,
			fontSize: 13,
			lineHeight: "20px",
			color: "var(--dsw-alias-label-primary)"
		};
		const EFFORTS = [
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		];
		function object(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		/** Only validated owner-scoped facts reach controls; missing capabilities remain unavailable. */
		function parseToolkitWebState(value, provider) {
			if (!object(value) || value["provider"] !== provider || typeof value["key"] !== "string" || value["key"].length === 0 || value["key"].length > 256) return void 0;
			const expectedId = provider === "workbuddy-ai" ? /^global-[a-f0-9]{32}$/u : /^cn-[a-f0-9]{32}$/u;
			const accounts = value["accounts"];
			if (!object(accounts) || typeof accounts["revision"] !== "string" || accounts["revision"].length === 0 || accounts["revision"].length > 80 || !["saved-account", "follow-desktop"].includes(accounts["mode"]) || !Array.isArray(accounts["accounts"]) || accounts["accounts"].length > 100) return void 0;
			const ids = /* @__PURE__ */ new Set();
			for (const account of accounts["accounts"]) {
				if (!object(account) || typeof account["id"] !== "string" || !expectedId.test(account["id"]) || ids.has(account["id"]) || account["region"] !== (provider === "workbuddy-ai" ? "global" : "cn") || typeof account["selected"] !== "boolean" || typeof account["expiresAtMs"] !== "number" || !Number.isFinite(account["expiresAtMs"]) || account["label"] !== void 0 && (typeof account["label"] !== "string" || account["label"].length > 80)) return void 0;
				ids.add(account["id"]);
			}
			if (value["account"] !== void 0 && (typeof value["account"] !== "string" || !expectedId.test(value["account"]))) return void 0;
			if (!validToolkitObservations(value, expectedId, ids)) return void 0;
			const settings = value["settings"];
			if (settings !== void 0) {
				if (!object(settings) || typeof settings["revision"] !== "string" || settings["revision"].length === 0 || settings["revision"].length > 80) return void 0;
				const features = settings["features"];
				const automation = settings["automation"];
				const cli = settings["cli"];
				if (!object(features) || ![
					"images",
					"videos",
					"cli",
					"contextRescue"
				].every((key) => typeof features[key] === "boolean") || !object(automation) || typeof automation["rotate"] !== "boolean" || typeof automation["checkin"] !== "boolean" || !Array.isArray(automation["members"]) || automation["members"].length > 100 || !automation["members"].every((id) => typeof id === "string" && expectedId.test(id)) || !Number.isInteger(automation["maxSwitches"]) || Number(automation["maxSwitches"]) < 1 || Number(automation["maxSwitches"]) > 3 || !object(cli) || typeof cli["workspace"] !== "string" || cli["workspace"].length > 4096 || typeof cli["model"] !== "string" || cli["model"].length > 128 || typeof cli["effort"] !== "string" || !Number.isInteger(cli["timeoutMs"]) || Number(cli["timeoutMs"]) < 1e4 || Number(cli["timeoutMs"]) > 3e5 || !Number.isInteger(cli["maxTurns"]) || Number(cli["maxTurns"]) < 1 || Number(cli["maxTurns"]) > 8) return void 0;
			}
			const reported = object(value["capabilities"]) ? value["capabilities"] : {};
			const capabilities = Object.fromEntries([
				"tools",
				"approval",
				"context",
				"cli",
				"media",
				"checkin"
			].map((key) => [key, reported[key] === true]));
			const parsed = {
				...value,
				capabilities
			};
			if (value["account"] === void 0) for (const key of [
				"settings",
				"decision",
				"checkin",
				"usage",
				"accountCredits",
				"checkinResults"
			]) delete parsed[key];
			return parsed;
		}
		function expiry(account, t) {
			try {
				return account.expiresAtMs > 0 ? t("toolkitExpiry", { time: new Intl.DateTimeFormat(void 0, {
					dateStyle: "medium",
					timeStyle: "short"
				}).format(new Date(account.expiresAtMs)) }) : t("toolkitExpiryUnknown");
			} catch {
				return t("toolkitExpiryUnknown");
			}
		}
		function AccountRow({ account, number, pending, revision, checkin, overview, result, consentOwner, mutate, t }) {
			const [name, setName] = (0, react.useState)(account.label ?? "");
			(0, react.useEffect)(() => {
				setName(account.label ?? "");
			}, [account.label]);
			const display = account.label?.trim() || t("toolkitAccountName", { number });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...column,
					gap: 8,
					padding: "8px 0"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							...row,
							justifyContent: "space-between"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: {
								color: "var(--dsw-alias-label-primary)",
								fontSize: 13,
								overflowWrap: "anywhere"
							},
							children: [display, account.selected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", {
								style: {
									...small,
									marginLeft: 8
								},
								children: t("toolkitSelected")
							}) : null]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: row,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: button,
									"aria-label": t("toolkitRefreshCreditsLabel", { name: display }),
									disabled: pending || consentOwner === void 0,
									onClick: () => {
										if (consentOwner !== void 0) mutate({
											action: "refresh-account-credits",
											id: account.id,
											revision,
											account: consentOwner
										});
									},
									children: t("toolkitRefreshCredits")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: button,
									"aria-label": t("toolkitUseLabel", { name: display }),
									disabled: pending || account.selected,
									onClick: () => {
										mutate({
											action: "select-account",
											id: account.id,
											revision
										});
									},
									children: t("toolkitUse")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: button,
									"aria-label": t("toolkitCheckinLabel", { name: display }),
									disabled: pending || !checkin || consentOwner === void 0,
									onClick: () => {
										if (consentOwner !== void 0) mutate({
											action: "checkin",
											id: account.id,
											revision,
											account: consentOwner
										});
									},
									children: t("toolkitManualCheckin")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: button,
									"aria-label": t("toolkitRemoveLabel", { name: display }),
									title: account.selected ? t("toolkitSelectedRemove") : void 0,
									disabled: pending || account.selected,
									onClick: () => {
										mutate({
											action: "remove-account",
											id: account.id,
											revision
										});
									},
									children: t("toolkitRemove")
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: small,
						children: expiry(account, t)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountObservation, {
						overview,
						checkin: result,
						name: display,
						t
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						style: row,
						onSubmit: (event) => {
							event.preventDefault();
							if (name.trim() && name.trim() !== account.label) mutate({
								action: "rename-account",
								revision,
								id: account.id,
								label: name.trim()
							});
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							style: {
								...input,
								flex: "1 1 160px"
							},
							"aria-label": t("toolkitNameLabel", { name: display }),
							maxLength: 80,
							value: name,
							disabled: pending,
							onChange: (event) => {
								setName(event.currentTarget.value);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							style: button,
							disabled: pending || name.trim() === "" || name.trim() === account.label,
							children: t("toolkitRename")
						})]
					})
				]
			});
		}
		function cliValid(cli) {
			return /^(?:[A-Za-z]:[\\/]|\/|\\\\)/u.test(cli.workspace) && !/[\u0000-\u001f\u007f]/u.test(cli.workspace) && /^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/u.test(cli.model) && EFFORTS.includes(cli.effort) && Number.isInteger(cli.timeoutMs) && cli.timeoutMs >= 1e4 && cli.timeoutMs <= 3e5 && Number.isInteger(cli.maxTurns) && cli.maxTurns >= 1 && cli.maxTurns <= 4;
		}
		function CliForm({ settings, disabled, save, t }) {
			const [draft, setDraft] = (0, react.useState)({ ...settings.cli });
			(0, react.useEffect)(() => {
				setDraft({ ...settings.cli });
			}, [settings.revision]);
			const edit = (key, value) => {
				setDraft((previous) => ({
					...previous,
					[key]: value
				}));
			};
			const submit = (event) => {
				event.preventDefault();
				if (cliValid(draft)) save({ cli: draft });
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				style: column,
				onSubmit: submit,
				"data-toolkit-cli-form": true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							...legend,
							fontWeight: 500
						},
						children: t("toolkitCliConfiguration")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
							gap: 10
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								style: column,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: small,
									children: t("toolkitWorkspace")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									style: input,
									name: "workspace",
									value: draft.workspace,
									maxLength: 4096,
									disabled,
									onChange: (event) => {
										edit("workspace", event.currentTarget.value);
									}
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								style: column,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: small,
									children: t("toolkitModel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									style: input,
									name: "model",
									value: draft.model,
									maxLength: 128,
									disabled,
									onChange: (event) => {
										edit("model", event.currentTarget.value);
									}
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								style: column,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: small,
									children: t("toolkitEffort")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									style: input,
									name: "effort",
									value: draft.effort,
									disabled,
									onChange: (event) => {
										edit("effort", event.currentTarget.value);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "",
										children: t("toolkitChooseEffort")
									}), EFFORTS.map((effort) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: effort,
										children: effort
									}, effort))]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								style: column,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: small,
									children: t("toolkitTimeout")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									style: input,
									name: "timeout",
									type: "number",
									min: 10,
									max: 300,
									step: 1,
									value: draft.timeoutMs / 1e3,
									disabled,
									onChange: (event) => {
										edit("timeoutMs", Number(event.currentTarget.value) * 1e3);
									}
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								style: column,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: small,
									children: t("toolkitTurns")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									style: input,
									name: "turns",
									type: "number",
									min: 1,
									max: 4,
									step: 1,
									value: draft.maxTurns,
									disabled,
									onChange: (event) => {
										edit("maxTurns", Number(event.currentTarget.value));
									}
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "submit",
						style: button,
						disabled: disabled || !cliValid(draft),
						children: t("toolkitSaveCli")
					}) })
				]
			});
		}
		function WorkBuddyToolkitPanel({ provider, t }) {
			const [expanded, setExpanded] = (0, react.useState)(false);
			const [state, setState] = (0, react.useState)();
			const stateRef = (0, react.useRef)(void 0);
			const [pending, setPending] = (0, react.useState)(false);
			const [notice, setNotice] = (0, react.useState)();
			const [failure, setFailure] = (0, react.useState)(false);
			const [stale, setStale] = (0, react.useState)(false);
			const writable = (0, react.useRef)(false);
			const providerRef = (0, react.useRef)(provider);
			providerRef.current = provider;
			const requestFlight = (0, react.useRef)(void 0);
			const bodyId = (0, react.useId)();
			const request = (0, react.useCallback)(async (action) => {
				if (providerRef.current !== provider || requestFlight.current !== void 0 || action !== void 0 && !writable.current) return;
				const controller = new AbortController();
				requestFlight.current = controller;
				setPending(true);
				setNotice(void 0);
				setFailure(false);
				let outcome;
				let failed = false;
				let unauthorized = false;
				const deny = () => {
					unauthorized = true;
					writable.current = false;
					stateRef.current = void 0;
					setState(void 0);
					setStale(false);
				};
				try {
					if (action !== void 0) {
						const key = stateRef.current?.key;
						if (key === void 0) return;
						try {
							const result = await fetch(toolkitPath(provider), {
								method: "POST",
								credentials: "same-origin",
								cache: "no-store",
								signal: controller.signal,
								headers: {
									"Content-Type": "application/json",
									"X-WorkBuddy-Toolkit-Key": key
								},
								body: JSON.stringify(action)
							});
							if (controller.signal.aborted || requestFlight.current !== controller) return;
							if (result.status === 401 || result.status === 403) {
								deny();
								throw new Error("unauthorized");
							}
							outcome = result.ok ? "toolkitSaved" : result.status === 409 ? "toolkitStale" : "toolkitFailure";
							failed = !result.ok;
						} catch {
							if (controller.signal.aborted) return;
							if (unauthorized) throw new Error("unauthorized");
							outcome = "toolkitUncertain";
							failed = true;
						}
					}
					const response = await fetch(toolkitPath(provider), {
						credentials: "same-origin",
						cache: "no-store",
						signal: controller.signal
					});
					if (controller.signal.aborted || requestFlight.current !== controller) return;
					if (response.status === 401 || response.status === 403) {
						deny();
						throw new Error("unauthorized");
					}
					if (!response.ok) throw new Error("unavailable");
					const next = parseToolkitWebState(await response.json(), provider);
					if (next === void 0) throw new Error("invalid document");
					if (!controller.signal.aborted && requestFlight.current === controller) {
						stateRef.current = next;
						writable.current = true;
						setStale(false);
						setState(next);
						setNotice(outcome);
						setFailure(failed);
					}
				} catch {
					if (!controller.signal.aborted && requestFlight.current === controller) {
						writable.current = false;
						setStale(!unauthorized && stateRef.current !== void 0);
						setNotice(action === void 0 || unauthorized ? "toolkitLoadFailure" : "toolkitUncertain");
						setFailure(true);
					}
				} finally {
					if (requestFlight.current === controller) {
						requestFlight.current = void 0;
						if (!controller.signal.aborted) setPending(false);
					}
				}
			}, [provider]);
			(0, react.useEffect)(() => {
				writable.current = false;
				stateRef.current = void 0;
				setState(void 0);
				setStale(false);
				setPending(false);
				setNotice(void 0);
				if (expanded) request();
				return () => {
					requestFlight.current?.abort();
					requestFlight.current = void 0;
				};
			}, [request]);
			const mutate = (action) => {
				request(action);
			};
			const blocked = pending || stale;
			const settings = state?.settings;
			const save = (patch) => {
				if (settings !== void 0 && state?.account !== void 0) mutate({
					action: "update-settings",
					revision: settings.revision,
					account: state.account,
					patch
				});
			};
			const setMember = (id, checked) => {
				if (settings === void 0 || state === void 0) return;
				const available = new Set(state.accounts.accounts.map((account) => account.id));
				const members = settings.automation.members.filter((member) => member !== id && available.has(member));
				save({ automation: { members: checked ? [...members, id] : members } });
			};
			const controlled = settings !== void 0 && state?.account !== void 0;
			const hasMembers = state?.accounts.accounts.some((account) => settings?.automation.members.includes(account.id)) === true;
			const servingIndex = state?.accounts.accounts.findIndex((account) => account.id === state.decision?.servingAccount) ?? -1;
			const serving = servingIndex < 0 ? void 0 : state?.accounts.accounts[servingIndex];
			const servingName = serving?.label?.trim() || (serving === void 0 ? state?.decision?.servingAccount === state?.account ? t("toolkitPrimaryAccount") : t("toolkitUnknownAccount") : t("toolkitAccountName", { number: servingIndex + 1 }));
			const canMedia = state?.capabilities.tools === true && state.capabilities.approval === true && state.capabilities.media === true;
			const canCli = state?.capabilities.tools === true && state.capabilities.approval === true && state.capabilities.cli === true;
			const choices = [
				{
					key: "images",
					title: "toolkitImages",
					available: canMedia
				},
				{
					key: "videos",
					title: "toolkitVideos",
					available: canMedia
				},
				{
					key: "contextRescue",
					title: "toolkitContext",
					available: state?.capabilities.context === true
				},
				{
					key: "cli",
					title: "toolkitCli",
					available: canCli && settings !== void 0 && cliValid(settings.cli)
				}
			];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: {
					...column,
					gap: 0,
					width: "100%",
					boxSizing: "border-box",
					margin: "8px 0 16px",
					border: "1px solid var(--dsw-alias-border-l2)",
					borderRadius: 8
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					style: {
						...row,
						justifyContent: "space-between",
						width: "100%",
						padding: "10px 12px",
						border: 0,
						background: "transparent",
						font: "inherit",
						fontSize: 13,
						color: "var(--dsw-alias-label-primary)",
						textAlign: "left",
						cursor: "pointer"
					},
					"aria-expanded": expanded,
					"aria-controls": bodyId,
					"data-toolkit-disclosure": true,
					onClick: () => {
						setExpanded((previous) => !previous);
						if (!expanded && stateRef.current === void 0) request();
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("toolkitTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: expanded ? "−" : "+"
					})]
				}), expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					id: bodyId,
					style: {
						...column,
						padding: "0 12px 12px"
					},
					"aria-busy": pending,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: small,
							children: t("toolkitIntro")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: row,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: button,
								disabled: pending,
								onClick: () => {
									request();
								},
								children: t("toolkitRefresh")
							}), pending ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: small,
								role: "status",
								children: t(state === void 0 ? "toolkitLoading" : "toolkitPending")
							}) : null]
						}),
						notice === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: {
								...small,
								...failure ? { color: "var(--dsw-alias-state-error-primary)" } : {}
							},
							role: failure ? "alert" : "status",
							children: t(notice)
						}),
						stale ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: small,
							role: "status",
							children: t("toolkitReadOnly")
						}) : null,
						state === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
								style: group,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
										style: legend,
										children: t("toolkitAccounts")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t(state.accounts.mode === "follow-desktop" ? "toolkitFollowing" : "toolkitUsingSaved")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: row,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											style: button,
											disabled: blocked,
											onClick: () => {
												mutate({
													action: "save-account",
													revision: state.accounts.revision
												});
											},
											children: t("toolkitSaveAccount")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											style: button,
											disabled: blocked || state.accounts.mode === "follow-desktop",
											onClick: () => {
												mutate({
													action: "follow-desktop",
													revision: state.accounts.revision
												});
											},
											children: t("toolkitFollowDesktop")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: row,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											style: button,
											disabled: blocked || state.account === void 0 || state.accounts.accounts.length === 0,
											onClick: () => {
												if (state.account !== void 0) mutate({
													action: "refresh-account-credits",
													revision: state.accounts.revision,
													account: state.account
												});
											},
											children: t("toolkitRefreshAllCredits")
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitCreditsHint")
									}),
									state.accounts.accounts.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitEmptyAccounts")
									}) : state.accounts.accounts.map((account, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountRow, {
										account,
										number: index + 1,
										pending: blocked,
										revision: state.accounts.revision,
										checkin: state.capabilities.checkin,
										overview: state.accountCredits?.[account.id],
										result: state.checkinResults?.[account.id],
										consentOwner: state.account,
										mutate,
										t
									}, account.id)),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitCheckinHint")
									}),
									object(state.checkin) && Object.keys(state.checkinResults ?? {}).length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
										style: small,
										role: "status",
										children: [t(state.checkin.state === "succeeded" ? "toolkitCheckinSucceeded" : state.checkin.state === "already-checked-in" ? "toolkitCheckinAlready" : state.checkin.state === "not-eligible" ? "toolkitCheckinIneligible" : state.checkin.state === "failed" ? "toolkitCheckinFailed" : "toolkitCheckinUnknown"), state.checkin.state === "succeeded" && typeof state.checkin.credits === "number" && Number.isFinite(state.checkin.credits) ? ` · ${t("toolkitCheckinCredits", { credits: new Intl.NumberFormat(void 0).format(state.checkin.credits) })}` : ""]
									}) : null
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
								style: group,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
									style: legend,
									children: t("toolkitUsageTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolkitUsage, {
									usage: state.usage,
									accounts: state.accounts.accounts,
									owner: state.account,
									t
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
								style: group,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
										style: legend,
										children: t("toolkitFeatures")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitCosts")
									}),
									controlled ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitNeedsAccount")
									}),
									choices.map((feature) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: label,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"data-toolkit-feature": feature.key,
											checked: settings?.features[feature.key] === true,
											disabled: blocked || !controlled || !settings?.features[feature.key] && !feature.available,
											onChange: (event) => {
												save({ features: { [feature.key]: event.currentTarget.checked } });
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t(feature.title), feature.available ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", {
											style: {
												...small,
												display: "block"
											},
											children: feature.key === "cli" && canCli ? t("toolkitCliConfigureFirst") : t("toolkitUnavailable")
										})] })]
									}, feature.key)),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitContextHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitCliHint")
									}),
									settings === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CliForm, {
										settings,
										disabled: blocked || !controlled,
										save,
										t
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
								style: group,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
										style: legend,
										children: t("toolkitAutomation")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: label,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"data-toolkit-automation": "rotate",
											checked: settings?.automation.rotate === true,
											disabled: blocked || !controlled || !settings?.automation.rotate && !hasMembers,
											onChange: (event) => {
												save({ automation: { rotate: event.currentTarget.checked } });
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("toolkitRotate") })]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitRotateHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: label,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"data-toolkit-automation": "checkin",
											checked: settings?.automation.checkin === true,
											disabled: blocked || !controlled || !settings?.automation.checkin && (!state.capabilities.checkin || !hasMembers),
											onChange: (event) => {
												save({ automation: { checkin: event.currentTarget.checked } });
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t("toolkitAutoCheckin"), state.capabilities.checkin ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", {
											style: {
												...small,
												display: "block"
											},
											children: t("toolkitUnavailable")
										})] })]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitAutoCheckinHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: legend,
										children: t("toolkitMembers")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitMembersHint")
									}),
									state.accounts.accounts.map((account, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: label,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"data-toolkit-member": true,
											checked: settings?.automation.members.includes(account.id) === true,
											disabled: blocked || !controlled,
											onChange: (event) => {
												setMember(account.id, event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: account.label?.trim() || t("toolkitAccountName", { number: index + 1 }) })]
									}, account.id)),
									hasMembers ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										children: t("toolkitChooseMembers")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: {
											...row,
											fontSize: 13,
											color: "var(--dsw-alias-label-primary)"
										},
										children: [t("toolkitRotationLimit"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
											style: {
												...input,
												width: "auto"
											},
											value: settings?.automation.maxSwitches ?? 1,
											disabled: blocked || !controlled,
											onChange: (event) => {
												save({ automation: { maxSwitches: Number(event.currentTarget.value) } });
											},
											children: [
												1,
												2,
												3
											].map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value,
												children: value
											}, value))
										})]
									}),
									state.decision?.servingAccount === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										role: "status",
										"data-toolkit-serving-account": true,
										children: t("toolkitServingAccount", { name: servingName })
									}),
									state.decision?.state === "serving" || state.decision?.state === "exhausted" || state.decision?.state === "pending" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: small,
										role: "status",
										children: t(state.decision.state === "serving" ? "toolkitDecisionRotated" : state.decision.state === "exhausted" ? "toolkitDecisionStopped" : "toolkitDecisionPending")
									}) : null
								]
							})
						] })
					]
				}) : null]
			});
		}
		// src/client/WorkBuddyPluginCard.tsx
		/**
		* WorkBuddy status card, rendered on whichever settings surface the host
		* provides: dispatched directly by DSH 0.1.5's settings Plugins tab (one card
		* per variant), or mounted by the bundle configuration page DSH 0.1.6+'s
		* Plugins page renders. The component itself is surface-agnostic — its props
		* are only the injected copy and variant.
		*/
		/** CN WorkBuddy; the plugin's long-standing card and default. */
		const CN_CARD_VARIANT = {
			id: "workbuddy",
			titleKey: "title",
			introKey: "intro",
			signedOutKey: "signedOutHint",
			statusPath: WORKBUDDY_STATUS_PATH,
			probePath: WORKBUDDY_PROBE_PATH,
			appName: "WorkBuddy",
			unavailableKey: "assistUnavailableCN",
			creditPrefix: "WB."
		};
		/** International WorkBuddy AI. */
		const AI_CARD_VARIANT = {
			id: "workbuddy-ai",
			titleKey: "titleAI",
			introKey: "introAI",
			signedOutKey: "signedOutHintAI",
			statusPath: WORKBUDDY_AI_STATUS_PATH,
			probePath: WORKBUDDY_AI_PROBE_PATH,
			appName: "WorkBuddy AI",
			unavailableKey: "assistUnavailableAI",
			creditPrefix: "WB AI."
		};
		/** Both cards, in display order. */
		const CARD_VARIANTS = [CN_CARD_VARIANT, AI_CARD_VARIANT];
		const POLL_INTERVAL_MS = 6e4;
		/**
		* The reason codes whose failures the Agent assist block covers: the plugin
		* cannot reach a decryption program, for any of the five reasons in §5.5.
		*
		* This is the *only* place the card decides whether the block applies. It
		* branches on the code, never on `reason` text: the prose is written for a
		* human and is expected to change, so matching it would silently stop
		* matching after any wording edit.
		*
		* `encrypted-credential-unreadable` is deliberately absent — the app was found
		* and ran, so "look for the app" is not the fix for it.
		*/
		const ASSIST_REASON_CODES = [
			"electron-binary-not-found",
			"electron-binary-ambiguous",
			"electron-binary-unavailable",
			"electron-path-invalid",
			"electron-discovery-incomplete"
		];
		/** Locale key for one failure's summary inside the Agent prompt. */
		function assistSummaryKey(code, variant) {
			switch (code) {
				case "electron-binary-not-found": return "assistNotFound";
				case "electron-binary-ambiguous": return "assistAmbiguous";
				case "electron-discovery-incomplete": return "assistIncomplete";
				case "electron-path-invalid": return "assistPathInvalid";
				default: return variant.unavailableKey;
			}
		}
		/** Copy text to the clipboard, reporting whether it worked. */
		async function copyPrompt(text) {
			try {
				if (navigator.clipboard?.writeText === void 0) return false;
				await navigator.clipboard.writeText(text);
				return true;
			} catch {
				return false;
			}
		}
		/**
		* The Agent assist block for a path failure: what is wrong, one copyable
		* request, and a re-check. Rendered only for the codes above.
		*/
		function AssistBlock({ t, variant, failureSummary, busy, onRecheck }) {
			const [copied, setCopied] = (0, react.useState)(false);
			const [copyFailed, setCopyFailed] = (0, react.useState)(false);
			const prompt = t("assistantPrompt", {
				appName: variant.appName,
				failureSummary
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: assistStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
						style: assistHeadingStyle,
						children: t("assistantHeading")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("assistantIntro")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: assistPromptRowStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: assistPromptStyle,
							children: prompt
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$2,
							onClick: () => {
								(async () => {
									const ok = await copyPrompt(prompt);
									setCopied(ok);
									setCopyFailed(!ok);
								})();
							},
							children: t("assistantCopy")
						})]
					}),
					copied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: assistFeedbackStyle,
						role: "status",
						children: t("assistantCopied")
					}) : null,
					copyFailed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: assistFeedbackStyle,
						role: "status",
						children: t("assistantCopyFailed")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("assistantAfter")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: rowStyle$1,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$2,
							disabled: busy,
							onClick: onRecheck,
							children: busy ? t("assistantRechecking") : t("assistantRecheck")
						})
					})
				]
			});
		}
		const cardStyle = {
			overflow: "hidden",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10,
			background: "var(--dsw-alias-bg-module-platform)",
			listStyle: "none"
		};
		const headerStyle = {
			boxSizing: "border-box",
			width: "100%",
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 16,
			border: 0,
			padding: "13px 14px",
			background: "transparent",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			textAlign: "left",
			cursor: "pointer"
		};
		const headTextStyle = {
			display: "flex",
			minWidth: 0,
			flexDirection: "column",
			gap: 3
		};
		const nameStyle = {
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600
		};
		const descriptionStyle = {
			fontSize: 13,
			lineHeight: "18px",
			color: "var(--dsw-alias-label-tertiary)"
		};
		const chevronStyle = {
			flex: "0 0 auto",
			fontSize: 18,
			lineHeight: 1,
			transition: "transform 120ms ease"
		};
		const cardBodyStyle = {
			borderTop: "1px solid var(--dsw-alias-border-l2)",
			padding: "16px 14px 18px"
		};
		const bodyStyle$1 = {
			margin: 0,
			fontSize: 14,
			lineHeight: "22px",
			color: "var(--dsw-alias-label-secondary)"
		};
		const rowStyle$1 = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 12
		};
		const statusStyle = {
			display: "flex",
			alignItems: "center",
			gap: 9,
			fontSize: 15,
			fontWeight: 500,
			color: "var(--dsw-alias-label-primary)"
		};
		const buttonStyle$2 = {
			boxSizing: "border-box",
			minHeight: 34,
			padding: "6px 14px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 18,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 14,
			cursor: "pointer"
		};
		const errorStyle = {
			...bodyStyle$1,
			color: "var(--dsw-alias-state-error-primary)"
		};
		const noticeStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 2,
			padding: "10px 12px",
			borderRadius: 8,
			border: "1px solid",
			fontSize: 13,
			lineHeight: "18px"
		};
		const noticeDetailStyle = {
			fontSize: 12,
			lineHeight: "16px",
			opacity: .8
		};
		const urgentNoticeStyle = {
			background: "var(--dsw-alias-state-warn-tertiary, #fff4e5)",
			borderColor: "var(--dsw-alias-state-warn-primary, #d97706)",
			color: "var(--dsw-alias-label-primary)"
		};
		const warnNoticeStyle = {
			background: "var(--dsw-alias-bg-l2, #f6f7f9)",
			borderColor: "var(--dsw-alias-border-l2)",
			color: "var(--dsw-alias-label-primary)"
		};
		const quotaListStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 18,
			paddingTop: 2
		};
		const quotaGroupStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10
		};
		const quotaTitleStyle = {
			margin: 0,
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		const quotaLabelStyle = {
			display: "flex",
			justifyContent: "space-between",
			gap: 12,
			fontSize: 13,
			lineHeight: "20px",
			color: "var(--dsw-alias-label-secondary)"
		};
		const modelBadgeStyle = {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexWrap: "wrap"
		};
		const modelOfferStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 2
		};
		const modelRateStyle = {
			fontSize: 12,
			lineHeight: "18px",
			color: "var(--dsw-alias-label-tertiary)"
		};
		const contextPreferenceStyle = {
			display: "flex",
			alignItems: "flex-start",
			gap: 9,
			padding: "10px 12px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			color: "var(--dsw-alias-label-primary)",
			fontSize: 13,
			lineHeight: "20px"
		};
		const contextPreferenceCopyStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 2
		};
		/**
		* The Agent assist block. Sits beside the existing error line rather than
		* replacing it: the short diagnosis stays the headline, this adds the way out.
		*/
		const assistStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10,
			padding: "12px 14px",
			marginTop: 12,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.04))"
		};
		const assistHeadingStyle = {
			margin: 0,
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		const assistPromptRowStyle = {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "flex-start",
			gap: 8,
			padding: "8px 9px 8px 11px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-1)"
		};
		const assistPromptStyle = {
			flex: "1 1 220px",
			minWidth: 0,
			margin: 0,
			color: "var(--dsw-alias-label-primary)",
			fontSize: 12,
			lineHeight: "19px",
			whiteSpace: "pre-wrap",
			overflowWrap: "anywhere",
			userSelect: "text"
		};
		const assistFeedbackStyle = {
			margin: 0,
			fontSize: 12,
			lineHeight: "19px",
			color: "var(--dsw-alias-label-secondary)"
		};
		/**
		* Left half of one merged context/visibility row: the visibility checkbox (when
		* the account has one) beside the model's name and rate. Kept as a flex span so
		* the capacity column stays flush right no matter how long the name runs.
		*/
		const contextRowMainStyle = {
			display: "flex",
			alignItems: "center",
			gap: 9,
			minWidth: 0
		};
		const modelBadgeChipStyle = {
			padding: "1px 8px",
			borderRadius: 999,
			fontSize: 11,
			lineHeight: "18px",
			background: "var(--dsw-alias-state-success-subtle, rgba(34, 160, 107, 0.12))",
			color: "var(--dsw-alias-state-success-primary, #22a06b)"
		};
		/**
		* Chip for a probe that came back `non-validating`.
		*
		* Amber rather than the success green: the upstream accepted a sentinel effort,
		* which tells us it does not check the parameter — not that any level works.
		* The state is an observation, and it used to share the green chip with the
		* verified levels, which read as "these are the supported levels".
		*/
		const probeChipNotValidatingStyle = {
			padding: "1px 8px",
			borderRadius: 999,
			fontSize: 11,
			lineHeight: "18px",
			background: "var(--dsw-alias-state-warning-subtle, rgba(214, 142, 23, 0.14))",
			color: "var(--dsw-alias-state-warning-primary, #b26a00)"
		};
		/** Chip for a probe that never produced an answer (cancelled or failed). */
		const probeChipUnknownStyle = {
			padding: "1px 8px",
			borderRadius: 999,
			fontSize: 11,
			lineHeight: "18px",
			background: "var(--dsw-alias-fill-tertiary, rgba(127, 127, 127, 0.12))",
			color: "var(--dsw-alias-label-tertiary, #8a8a8a)"
		};
		/** Pick the chip style that matches what the observation actually says. */
		function probeChipStyleFor(result) {
			if (result.validation === "validating" && result.efforts.length > 0) return modelBadgeChipStyle;
			if (result.validation === "non-validating") return probeChipNotValidatingStyle;
			return probeChipUnknownStyle;
		}
		/**
		* Localize an upstream promotional badge label, with an unknown-badge fallback.
		*
		* The CN catalog spells badges in Chinese (`限时免费`, `夜间折扣`); the
		* international document's `modelPromotions` carries English (`Free now`). Both
		* are mapped so the same promotion reads consistently in either UI language,
		* and anything else passes through verbatim — an unrecognized badge is still
		* information the upstream chose to show.
		*/
		function modelBadgeLabel(badge, t) {
			if (badge === "限时免费") return t("badgeLimitedFree");
			if (badge === "夜间折扣") return t("badgeNightDiscount");
			if (badge === "夜间免费") return t("badgeNightFree");
			if (badge === "独家限免") return t("badgeExclusiveFree");
			if (badge === "Free now") return t("badgeFreeNow");
			return badge;
		}
		/**
		* Upstream badge labels that already say "you pay nothing", in either language.
		*
		* The catalog reports both `free: true` and a promotional badge for the same
		* row (`hy3` carries `限时免费`, `step-5-preview` carries `独家限免`). Rendering
		* the generic free chip on top of those printed the same fact twice and, worse,
		* pushed the second chip past the row's horizontal budget — it collapsed into a
		* sliver instead of wrapping. One chip per row is enough: a badge that already
		* states the offer is preferred over the bare "Free".
		*/
		const FREE_STATEMENT_BADGES = /* @__PURE__ */ new Set([
			"限时免费",
			"夜间免费",
			"独家限免",
			"Free now"
		]);
		/** Whether a row still needs the generic free chip next to its badges. */
		function needsFreeChip(free, badges) {
			if (free !== true) return false;
			return !(badges ?? []).some((badge) => FREE_STATEMENT_BADGES.has(badge));
		}
		const progressTrackStyle = {
			height: 8,
			overflow: "hidden",
			borderRadius: 999,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.08))"
		};
		/**
		* Inline confirmation box for a paid detection. Replaces the previous
		* `window.confirm`: the decision is one line plus two buttons, and a modal
		* alert for that is heavier than the action it guards.
		*/
		const confirmBoxStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10,
			padding: "10px 12px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-layer-1)"
		};
		const confirmRowStyle$1 = {
			display: "flex",
			justifyContent: "flex-end",
			gap: 8
		};
		/** One probeable model's row: name on the left, state and action on the right. */
		const probeRowStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 12
		};
		const probeRowEndStyle = {
			display: "inline-flex",
			alignItems: "center",
			gap: 8,
			flex: "0 0 auto"
		};
		/**
		* Tab strip for the card body. Kept visually light — a full pill would compete
		* with the section headings, and the card is already the densest surface the
		* plugin owns.
		*/
		const tabBarStyle = {
			display: "flex",
			gap: 4,
			marginTop: 4,
			borderBottom: "1px solid var(--dsw-alias-border-l2)"
		};
		const tabStyle = {
			padding: "6px 12px",
			border: 0,
			borderBottom: "2px solid transparent",
			background: "transparent",
			color: "var(--dsw-alias-label-tertiary)",
			font: "inherit",
			fontSize: 13,
			lineHeight: "20px",
			cursor: "pointer"
		};
		const tabActiveStyle = {
			borderBottom: "2px solid var(--dsw-alias-brand-primary)",
			color: "var(--dsw-alias-label-primary)",
			fontWeight: 600
		};
		const tabPanelStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 18,
			paddingTop: 16
		};
		/**
		* Primary action of the inline confirmation. Fill and text colour come from the
		* theme as a pair: `brand-primary` is a light accent here, so pairing it with a
		* hardcoded white would render white-on-white.
		*/
		const primaryButtonStyle$2 = {
			...buttonStyle$2,
			border: "1px solid var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-button-primary-fill)",
			color: "var(--dsw-alias-label-primary-foreground)"
		};
		function progressFillStyle(percent) {
			return {
				width: `${Math.max(0, Math.min(100, percent))}%`,
				height: "100%",
				borderRadius: "inherit",
				background: "var(--dsw-alias-brand-primary, #1677ff)"
			};
		}
		/**
		* Status dot colour. Takes `'loading'` as well as the document's own states:
		* before the first response the card knows nothing about the account, so it must
		* not borrow the signed-out grey — that would read as "nothing is wrong, nobody
		* is signed in" when the truth is "not read yet".
		*/
		function dotStyle(status) {
			return {
				width: 9,
				height: 9,
				borderRadius: "50%",
				flex: "0 0 auto",
				background: status === "signed-in" ? "var(--dsw-alias-state-success-primary, #22a06b)" : status === "error" ? "var(--dsw-alias-state-error-primary, #d92d20)" : "var(--dsw-alias-label-dimmed, #9aa0a6)"
			};
		}
		function formatNumber(value) {
			return new Intl.NumberFormat(void 0).format(value);
		}
		function formatTime(ms) {
			return new Intl.DateTimeFormat(void 0, {
				dateStyle: "medium",
				timeStyle: "short"
			}).format(new Date(ms));
		}
		function formatCycleReset(time) {
			const parsed = Date.parse(time);
			if (!Number.isNaN(parsed)) return formatTime(parsed);
			return time;
		}
		/**
		* A warning that credit is about to lapse.
		*
		* The total alone cannot express this: a package expiring in an hour and one
		* expiring next month both render as "500 credit", so a user watching only the
		* total loses the first one silently. The banner names the amount, the package
		* count and the soonest expiry, and escalates 7d → 24h.
		*
		* Only future horizons are covered: the billing query behind this returns
		* `valid` + `usedUp` packages from the current time forward, so an
		* already-lapsed package never reaches here.
		*
		* Renders nothing when the upstream reported no end times at all — absence of
		* expiry data is not evidence that nothing expires, so the component stays
		* silent rather than reassuring.
		*/
		function ExpiryNotice({ expiry, t }) {
			const { within24h, within7d } = expiry;
			let message;
			let soonest;
			let tone;
			if (within24h.packages > 0) {
				message = t("expiryWarningSoon", {
					total: formatNumber(Math.round(within24h.total * 100) / 100),
					packages: String(within24h.packages)
				});
				soonest = within24h.earliestEndTimeMs;
				tone = urgentNoticeStyle;
			} else if (within7d.packages > 0) {
				message = t("expiryWarningWeek", {
					total: formatNumber(Math.round(within7d.total * 100) / 100),
					packages: String(within7d.packages)
				});
				soonest = within7d.earliestEndTimeMs;
				tone = warnNoticeStyle;
			} else return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...noticeStyle,
					...tone
				},
				role: "status",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: message }), soonest === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: noticeDetailStyle,
					children: t("expiryExpiresAt", { time: formatTime(soonest) })
				})]
			});
		}
		/** Combine same-name packages for display; expiry data stays per package upstream. */
		function groupCreditPackages(accounts) {
			const groups = /* @__PURE__ */ new Map();
			for (const account of accounts) {
				const group = groups.get(account.packageName);
				if (group === void 0) groups.set(account.packageName, {
					packageName: account.packageName,
					remain: account.remain,
					size: account.size,
					...account.unlimited === true ? { unlimited: true } : {}
				});
				else {
					group.remain += account.remain;
					group.size = group.size > 0 && account.size > 0 ? group.size + account.size : 0;
					if (account.unlimited === true) group.unlimited = true;
				}
			}
			return [...groups.values()];
		}
		/**
		* One billing package as a labeled progress bar.
		*
		* A package whose allowance the upstream never reported (`size` not positive)
		* has no percentage to state. It must not fall back to 100%: the plugin would be
		* claiming a full quota it knows nothing about, which is the opposite of the
		* honest "remaining N" line printed below it. Unknown size therefore renders the
		* percent slot as unknown copy and an unfilled, indeterminate track.
		*/
		function CreditBar({ label, remain, size, unlimited, t }) {
			if (unlimited === true) {
				const quotaText = t("unlimitedQuota");
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: quotaGroupStyle,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: quotaLabelStyle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: quotaText })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: progressTrackStyle,
							role: "progressbar",
							"aria-label": label,
							"aria-valuetext": quotaText
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: bodyStyle$1,
							children: quotaText
						})
					]
				});
			}
			const sizeKnown = size > 0;
			const detail = sizeKnown ? t("exactRemaining", {
				remain: formatNumber(remain),
				size: formatNumber(size)
			}) : t("creditPackageUnknownSize", { remain: formatNumber(remain) });
			const percent = sizeKnown ? remain / size * 100 : void 0;
			const display = percent === void 0 ? t("percentUnknown") : t("percentRemaining", { percent: new Intl.NumberFormat(void 0, { maximumFractionDigits: 1 }).format(percent) });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: quotaGroupStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: quotaLabelStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: display })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: progressTrackStyle,
						role: "progressbar",
						"aria-label": label,
						...percent === void 0 ? { "aria-valuetext": detail } : {
							"aria-valuemin": 0,
							"aria-valuemax": 100,
							"aria-valuenow": percent
						},
						children: percent === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: progressFillStyle(percent) })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: detail
					})
				]
			});
		}
		/**
		* One model offer row: name, promotional badges, and the billing rate.
		*
		* The rate sits under the name rather than beside it because the row already
		* spends its horizontal budget on badges; stacking keeps long model names and
		* several badges from squeezing the rate into an ellipsis.
		*/
		function ModelOfferRow({ model, t }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: modelOfferStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: quotaLabelStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: model.name }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: modelBadgeStyle,
							children: [model.badges?.map((badge) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: modelBadgeChipStyle,
								children: modelBadgeLabel(badge, t)
							}, badge)), needsFreeChip(model.free, model.badges) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: modelBadgeChipStyle,
								children: t("freeModel")
							}) : null]
						})]
					}),
					model.credits === void 0 ? model.rateUnknown === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: modelRateStyle,
						children: t("rateUnknown")
					}) : null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: modelRateStyle,
						children: t("rate", { rate: model.credits })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelFacts, {
						model,
						t
					})
				]
			});
		}
		function ModelFacts({ model, t }) {
			const availability = model.availability !== void 0 && model.availability.expiresAt > Date.now() ? model.availability : void 0;
			const activity = model.promotion;
			const stateKey = activity?.state === "active" ? "promotionActive" : activity?.state === "inactive" ? "promotionInactive" : activity?.state === "expired" ? "promotionExpired" : "promotionUnknown";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [availability === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				style: modelRateStyle,
				title: `${t("observedAt", { time: formatTime(availability.observedAt) })}${availability.retryAt === void 0 ? "" : ` · ${t("retryAt", { time: formatTime(availability.retryAt) })}`}`,
				children: t(availability.kind === "model_busy" ? "availabilityBusy" : availability.code === 6021 ? "availabilityQueueFull" : availability.code === 6022 ? "availabilityQueueLimit" : "availabilityQueue")
			}), activity === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				style: modelRateStyle,
				title: `${t("promotionSource", {
					source: t(activity.source === "product-config" ? "promotionProduct" : "promotionConsole"),
					time: formatTime(activity.fetchedAt)
				})}${activity.timeZone === void 0 ? "" : ` · ${activity.timeZone}`}${activity.daily === void 0 ? "" : ` ${activity.daily.map((window) => `${window.start}–${window.end}`).join(", ")}`}${activity.validUntil === void 0 ? "" : ` · ${formatTime(activity.validUntil)}`}`,
				children: t("promotionObserved", { state: t(stateKey) })
			})] });
		}
		/**
		* Context window and model visibility, one row per catalog model.
		*
		* The list is driven by the full current catalog, not by context metadata:
		* hiding a model is a statement about the picker, and a model without a
		* declared window is still hideable — its row just shows an em dash where the
		* capacity would be. Rows with a window keep the original ordering (largest
		* first); rows without one trail at the end in catalog order.
		*
		* Each row is one <label>, so the checkbox is named by its row without a
		* duplicated aria string. The checkbox state comes from the status document
		* only — no optimistic flip — so a save that fails leaves the box where the
		* host's truth says it is, next to the failure notice `control` records.
		* Checkboxes render only when the document carries a visibility section (a
		* signed-in account with a stable user id); a uid-less credential shows the
		* plain capacity list rather than editing a bucket every such account would
		* share.
		*
		* When the upstream declares multiple windows, the account can choose a tier.
		* The chosen tier is the context budget DSH receives for that model.
		*/
		function ContextTable({ models, t, useMaximumContextWindow, contextPreferenceDisabled, onUseMaximumContextWindow, visibility, visibilityControlsDisabled, visibilityToggling, onVisibilityToggle, onContextWindow, onDefaultEffort }) {
			const rows = [...models ?? []].sort((a, b) => {
				if (a.contextWindow === void 0) return b.contextWindow === void 0 ? 0 : 1;
				if (b.contextWindow === void 0) return -1;
				return b.contextWindow - a.contextWindow;
			});
			const canSelectMaximum = rows.some((model) => model.maxContextWindow !== void 0 && model.maxContextWindow > (model.defaultContextWindow ?? model.contextWindow ?? 0));
			const showPreference = onUseMaximumContextWindow !== void 0 && (canSelectMaximum || useMaximumContextWindow === true);
			if (rows.length === 0 && !showPreference) return null;
			const hidden = new Set(visibility?.disabled ?? []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: quotaListStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						style: quotaTitleStyle,
						children: t("contextHeading")
					}),
					showPreference && onUseMaximumContextWindow !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: contextPreferenceStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: useMaximumContextWindow === true,
							disabled: contextPreferenceDisabled,
							onChange: (event) => {
								onUseMaximumContextWindow(event.currentTarget.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: contextPreferenceCopyStyle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("useMaximumContextWindow") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: modelRateStyle,
								children: t("useMaximumContextWindowHint")
							})]
						})]
					}) : null,
					visibility === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("visibilityIntro")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: quotaGroupStyle,
						children: rows.map((model) => {
							const capacity = model.contextWindow;
							const alternative = capacity !== void 0 && model.maxContextWindow !== void 0 && model.maxContextWindow > capacity ? model.maxContextWindow : void 0;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								style: quotaLabelStyle,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: contextRowMainStyle,
									children: [visibility === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: !hidden.has(model.id),
										disabled: visibilityControlsDisabled || visibilityToggling.has(model.id),
										onChange: (event) => {
											onVisibilityToggle?.(model.id, event.currentTarget.checked);
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										style: modelOfferStyle,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												style: modelBadgeStyle,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: model.name }),
													model.badges?.map((badge) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: modelBadgeChipStyle,
														children: modelBadgeLabel(badge, t)
													}, badge)),
													needsFreeChip(model.free, model.badges) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: modelBadgeChipStyle,
														children: t("freeModel")
													}) : null
												]
											}),
											model.credits === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: modelRateStyle,
												children: model.credits
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelFacts, {
												model,
												t
											})
										]
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: modelOfferStyle,
									children: [
										visibility !== void 0 && onDefaultEffort !== void 0 && (model.availableEfforts?.length ?? 0) > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: modelRateStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("modelDefaultEffort") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
												"aria-label": `${model.name} ${t("modelDefaultEffort")}`,
												value: model.savedDefaultEffort ?? "",
												disabled: contextPreferenceDisabled,
												onChange: (event) => onDefaultEffort(model.id, event.currentTarget.value || void 0),
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
													value: "",
													children: [t("modelDefaultAutomatic"), model.upstreamDefaultEffort === void 0 ? "" : ` (${model.upstreamDefaultEffort})`]
												}), model.availableEfforts.map((effort) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: effort,
													children: effort
												}, effort))]
											})]
										}) : null,
										visibility !== void 0 && onContextWindow !== void 0 && (model.supportedContextWindows?.length ?? 0) > 1 && capacity !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											"aria-label": `${model.name} ${t("contextHeading")}`,
											value: capacity,
											disabled: contextPreferenceDisabled,
											onChange: (event) => onContextWindow(model.id, Number(event.currentTarget.value)),
											children: [!model.supportedContextWindows.includes(capacity) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: capacity,
												children: formatTokens(capacity)
											}) : null, model.supportedContextWindows.map((window) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: window,
												children: formatTokens(window)
											}, window))]
										}) : capacity === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: modelRateStyle,
											"aria-label": t("contextUnknown"),
											children: "—"
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: { textAlign: "right" },
											children: formatTokens(capacity)
										}),
										alternative !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: modelRateStyle,
											children: t("contextUpTo", { size: formatTokens(alternative) })
										}) : capacity !== void 0 && model.defaultContextWindow !== void 0 && model.defaultContextWindow < capacity ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: modelRateStyle,
											children: t("contextDefault", { size: formatTokens(model.defaultContextWindow) })
										}) : null
									]
								})]
							}, model.id);
						})
					})
				]
			});
		}
		/**
		* Compact token count for display: the catalog's own round numbers (`200000`,
		* `1000000`) read better as `200K` / `1M`, and no precision is lost because
		* these values are always whole thousands.
		*/
		function formatTokens(tokens) {
			if (tokens >= 1e6 && tokens % 1e6 === 0) return `${tokens / 1e6}M`;
			if (tokens >= 1e3 && tokens % 1e3 === 0) return `${tokens / 1e3}K`;
			return String(tokens);
		}
		/**
		* Reasoning-effort detection section: consent switches, per-model detection,
		* and the recorded observations.
		*
		* Two deliberate UX rules from the plan (§3.1, §3.2):
		* - the confirmation is shown *before* any request, and its copy states the
		*   credit caveat;
		* - a `non-validating` result is presented as an observation about the
		*   parameter ("this model does not check it"), never as a statement that a
		*   level is unsupported.
		*/
		function ProbeSection({ probe, models, t, onDetect, onClear, busy }) {
			const [pending, setPending] = (0, react.useState)();
			const [runningModel, setRunningModel] = (0, react.useState)();
			(0, react.useEffect)(() => {
				if (pending !== void 0 && !probe.candidates.includes(pending)) setPending(void 0);
			}, [pending, probe.candidates]);
			const runningArmed = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (runningModel === void 0) return;
				if (busy || probe.running) {
					runningArmed.current = true;
					return;
				}
				if (!runningArmed.current) return;
				runningArmed.current = false;
				setRunningModel(void 0);
			}, [
				runningModel,
				busy,
				probe.running
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: quotaListStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						style: quotaTitleStyle,
						children: t("probeHeading")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("probeIntro")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("probeConsentHint")
					}),
					probe.running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("probeRunningGeneric")
					}) : null,
					models?.filter((model) => (model.declaredEfforts?.length ?? 0) > 0).map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: probeRowStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: model.name }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: bodyStyle$1,
							children: t("probeDeclaredSuffix", { levels: model.declaredEfforts.join(" / ") })
						})]
					}, model.id)),
					probe.candidates.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("probeResultEmpty")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: quotaGroupStyle,
						children: probe.candidates.map((id) => {
							const result = probe.results.find((entry) => entry.id === id);
							const row = models?.find((model) => model.id === id);
							const name = row?.name ?? result?.name ?? id;
							const declared = (row?.declaredEfforts?.length ?? 0) > 0 ? row.declaredEfforts.join(" / ") : row?.defaultEffort;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: modelOfferStyle,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: probeRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: name }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: probeRowEndStyle,
											children: [result === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: probeChipStyleFor(result),
												children: result.validation === "validating" && result.efforts.length > 0 ? result.efforts.join(" / ") : result.validation === "non-validating" ? t("probeResultNotValidating") + (declared === void 0 ? "" : t("probeDeclaredSuffix", { levels: declared })) : t("probeResultUnknown")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												style: buttonStyle$2,
												disabled: probe.running || busy,
												onClick: () => {
													setPending(id);
												},
												children: runningModel === id ? t("probeRunning", { model: name }) : t(result === void 0 ? "probeStart" : "probeRedetect")
											})]
										})]
									}),
									result === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: modelRateStyle,
										children: t("probeResultAt", { time: formatTime(result.probedAt) })
									}),
									pending === id ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: confirmBoxStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											style: bodyStyle$1,
											children: t("probeConfirmBody", { model: name })
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: confirmRowStyle$1,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												style: buttonStyle$2,
												onClick: () => {
													setPending(void 0);
												},
												children: t("cancel")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												style: primaryButtonStyle$2,
												disabled: probe.running || busy,
												onClick: () => {
													setRunningModel(id);
													setPending(void 0);
													onDetect(id);
												},
												children: t("probeConfirmAction")
											})]
										})]
									}) : null
								]
							}, id);
						})
					}),
					probe.results.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: buttonStyle$2,
						disabled: busy,
						onClick: () => {
							onClear();
						},
						children: t("probeClear")
					})
				]
			});
		}
		/** Render WorkBuddy sign-in state and credit as one expandable card. */
		function WorkBuddyPluginCard({ t, variant = CN_CARD_VARIANT }) {
			if (t === void 0) throw new Error("WorkBuddy plugin card requires its translation function");
			const [open, setOpen] = (0, react.useState)(false);
			/**
			* The document to render. `undefined` means *not read yet*, which is a
			* distinct state from "signed out": seeding this with a signed-out document
			* told an already-signed-in user they were signed out for the whole first
			* round trip (and forever, if the read never settled).
			*/
			const [status, setStatus] = (0, react.useState)();
			/**
			* Whether the last **successful** read found a usable credential.
			*
			* Kept apart from `status` because the poll's liveness must depend on what the
			* account actually is, not on what the card last displayed: a failed read
			* leaves this untouched, so a transient failure cannot disarm the interval,
			* while a genuine signed-out answer still stops it.
			*
			* `undefined` therefore means "no successful read yet", which is also the
			* condition that decides whether a failed read has anything to preserve.
			*/
			const [signedIn, setSignedIn] = (0, react.useState)();
			/**
			* Why the most recent read failed, when it did. Rendered as a notice beside
			* whatever document is still on screen, rather than replacing it.
			*/
			const [readFailure, setReadFailure] = (0, react.useState)();
			const [busy, setBusy] = (0, react.useState)(false);
			/**
			* The model ids whose visibility writes are in flight, empty when none are.
			* Deliberately NOT the card-wide `busy` (that flag drives the Refresh
			* buttons' labels, which must not claim a refresh the user never pressed)
			* and deliberately per-row rather than whole-list: a visibility write only
			* adds or removes one model's id, so the rows are independent — locking
			* every checkbox for one row's write made the whole list visibly blink for
			* no correctness gain. A set, because two writes can be open at once when
			* the user moves down the list; only the rows being written lock.
			*/
			const [togglingModels, setTogglingModels] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const [tab, setTab] = (0, react.useState)("status");
			const mounted = (0, react.useRef)(true);
			/**
			* Identity of the newest read that may write. Assigned when a read *starts*,
			* so a response is superseded by anything begun after it — "the response whose
			* request started last wins". Without this, a slow poll begun before a manual
			* action could settle after the action's own refresh and restore the older
			* document.
			*/
			const readSeq = (0, react.useRef)(0);
			/** Manual requests in flight, so unmount can abort them like the poll's. */
			const manualControllers = (0, react.useRef)(/* @__PURE__ */ new Set());
			(0, react.useEffect)(() => {
				mounted.current = true;
				return () => {
					mounted.current = false;
					for (const controller of manualControllers.current) controller.abort();
					manualControllers.current.clear();
				};
			}, []);
			/** Register a manual request's controller so unmount aborts it. */
			const trackController = (0, react.useCallback)(() => {
				const controller = new AbortController();
				manualControllers.current.add(controller);
				return controller;
			}, []);
			/**
			* Read the status document and apply it under the two policies the card's
			* correctness rests on:
			*
			* - a non-document body (empty, `null`, a non-JSON page) is a failed read, not
			*   something to store and then dereference in the render;
			* - a failed read never discards a document already on screen. It is recorded
			*   and shown as a notice beside that document; only when nothing has been
			*   read yet does the failure itself become the rendered state.
			*
			* Returns whether this read produced the current document.
			*/
			const refresh = (0, react.useCallback)(async (signal) => {
				const seq = ++readSeq.current;
				const current = () => mounted.current && signal?.aborted !== true && seq === readSeq.current;
				try {
					const response = await fetch(variant.statusPath, {
						headers: { accept: "application/json" },
						credentials: "same-origin",
						...signal === void 0 ? {} : { signal }
					});
					const value = await response.json().catch(() => void 0);
					if (!response.ok) throw new Error(`HTTP ${response.status}`);
					if (!isWorkBuddyWebStatus(value)) throw new Error(t("statusResponseInvalid"));
					if (!current()) return false;
					setStatus(value);
					if (value.status === "signed-in") setSignedIn(true);
					else if (value.status === "signed-out") setSignedIn(false);
					setReadFailure(void 0);
					return true;
				} catch (error) {
					const message = error instanceof Error ? error.message : t("requestFailed");
					if (current()) {
						setReadFailure(message);
						setStatus((previous) => previous === void 0 ? {
							status: "error",
							message
						} : previous);
					}
					return false;
				}
			}, [t, variant.statusPath]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const controller = new AbortController();
				refresh(controller.signal);
				return () => {
					controller.abort();
				};
			}, [open, refresh]);
			(0, react.useEffect)(() => {
				if (!open || signedIn === false) return;
				const controller = new AbortController();
				const timer = window.setInterval(() => {
					refresh(controller.signal);
				}, POLL_INTERVAL_MS);
				return () => {
					window.clearInterval(timer);
					controller.abort();
				};
			}, [
				open,
				refresh,
				signedIn
			]);
			const manualRefresh = async () => {
				setBusy(true);
				const controller = trackController();
				try {
					await refresh(controller.signal);
				} finally {
					manualControllers.current.delete(controller);
					if (mounted.current) setBusy(false);
				}
			};
			/**
			* Ask the host to re-read the credential and re-fetch this variant's catalog.
			*
			* Shares the probe route's key and guards: it is a write that spends an
			* upstream request, so it does not belong on the read-only status GET. A
			* failure is surfaced through the refreshed document's `catalog.error` rather
			* than thrown away, so the reason survives the round trip.
			*/
			const refreshModels = (0, react.useCallback)(async () => {
				const key = status?.status === "signed-in" ? status.probeKey : void 0;
				if (key === void 0) return;
				setBusy(true);
				const controller = trackController();
				try {
					const response = await fetch(variant.probePath, {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
							"X-WorkBuddy-Probe-Key": key
						},
						credentials: "same-origin",
						signal: controller.signal,
						body: JSON.stringify({ action: "refresh" })
					});
					if (!response.ok) throw new Error(`HTTP ${response.status}`);
				} catch (error) {
					if (mounted.current && controller.signal.aborted !== true) setReadFailure(error instanceof Error ? error.message : t("requestFailed"));
					manualControllers.current.delete(controller);
					return;
				} finally {
					if (mounted.current) setBusy(false);
				}
				try {
					await refresh(controller.signal);
				} finally {
					manualControllers.current.delete(controller);
				}
			}, [
				refresh,
				status,
				t,
				trackController,
				variant.probePath
			]);
			/**
			* Run one control action and refresh the card's state afterwards.
			*
			* The key travels in a header, not the body: it authorizes the write, and
			* the host never accepts a prompt, a sentinel, or a model outside its own
			* catalog from here.
			*/
			const control = (0, react.useCallback)(async (action) => {
				const key = status?.status === "signed-in" ? status.probeKey : void 0;
				if (key === void 0) return;
				const visibility = action.action === "set-model-visibility";
				if (visibility) setTogglingModels((previous) => new Set(previous).add(action.model));
				else setBusy(true);
				const controller = trackController();
				try {
					const response = await fetch(variant.probePath, {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
							"X-Workbuddy-Probe-Key": key
						},
						credentials: "same-origin",
						signal: controller.signal,
						body: JSON.stringify(action)
					});
					const value = await response.json().catch(() => void 0);
					if (!response.ok) {
						const message = typeof value === "object" && value !== null && "error" in value ? String(value["error"]) : `HTTP ${response.status}`;
						throw new Error(message);
					}
					if ((action.action === "set-maximum-context-window" || action.action === "set-model-visibility" || action.action === "set-model-context-window" || action.action === "set-model-default-effort") && (typeof value !== "object" || value === null || value["state"] !== "updated")) {
						const state = typeof value === "object" && value !== null ? value["state"] : void 0;
						if ((action.action === "set-model-visibility" || action.action === "set-model-context-window" || action.action === "set-model-default-effort") && state === "stale-account") {
							await refresh(controller.signal);
							throw new Error(t("visibilityStaleAccount"));
						}
						const reason = typeof value === "object" && value !== null && "reason" in value ? String(value["reason"]) : t("requestFailed");
						throw new Error(reason);
					}
					await refresh(controller.signal);
				} catch (error) {
					if (mounted.current && controller.signal.aborted !== true) setReadFailure(error instanceof Error ? error.message : t("requestFailed"));
				} finally {
					manualControllers.current.delete(controller);
					if (!mounted.current) return;
					if (visibility) setTogglingModels((previous) => {
						const next = new Set(previous);
						next.delete(action.model);
						return next;
					});
					else setBusy(false);
				}
			}, [
				refresh,
				status,
				t,
				trackController,
				variant.probePath
			]);
			/**
			* Start a detection. Confirmation happens inline in the section, so this is
			* only ever called after the user has already agreed.
			*/
			const confirmDetect = (0, react.useCallback)((modelId) => {
				control({
					action: "probe",
					model: modelId
				});
			}, [control]);
			const title = t(variant.titleKey);
			/**
			* The failure the assist block covers, when this document has one. Computed
			* once so the block and the header's refresh button agree on whether the
			* block owns the re-check action — showing both would put two buttons with
			* the same effect side by side.
			*/
			const assistCode = status?.status === "signed-out" && isWorkBuddySignedOutReasonCode(status.reasonCode) && ASSIST_REASON_CODES.includes(status.reasonCode) ? status.reasonCode : void 0;
			const label = status === void 0 ? t("loading") : status.status === "signed-in" ? status.nickname === void 0 ? t("signedInAs", { nickname: "" }).trimEnd().replace(/[:：]$/, "") : t("signedInAs", { nickname: status.nickname }) : status.status === "error" ? t("requestFailed") : t("signedOut");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				style: cardStyle,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					style: headerStyle,
					"aria-expanded": open,
					"aria-label": `${t(open ? "collapse" : "expand")}: ${title}`,
					onClick: () => {
						setOpen(!open);
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						style: headTextStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: nameStyle,
							children: title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: descriptionStyle,
							children: t(variant.introKey)
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						style: {
							...chevronStyle,
							transform: open ? "rotate(180deg)" : "none"
						},
						children: "⌄"
					})]
				}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: cardBodyStyle,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkBuddyToolkitPanel, {
							provider: variant.id,
							t
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							style: quotaTitleStyle,
							children: t("accountHeading")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: rowStyle$1,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: statusStyle,
								role: "status",
								"aria-busy": status === void 0,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									style: dotStyle(status === void 0 ? "loading" : status.status)
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label })]
							}), assistCode === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle$2,
								disabled: busy,
								onClick: () => {
									manualRefresh();
								},
								children: busy ? t("refreshing") : t("refresh")
							}) : null]
						}),
						readFailure === void 0 || signedIn === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: errorStyle,
							children: t("statusRefreshFailed", { message: readFailure })
						}),
						status?.status === "signed-in" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							status.expiresAt === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: bodyStyle$1,
								children: t("accessTokenExpires", { time: formatTime(status.expiresAt) })
							}),
							status.catalog === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: rowStyle$1,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: bodyStyle$1,
									children: [status.catalog.source === "live" && status.catalog.fetchedAt !== void 0 ? t("catalogLive", { time: formatTime(status.catalog.fetchedAt) }) : status.catalog.source === "saved" && status.catalog.fetchedAt !== void 0 ? t("catalogSaved", { time: formatTime(status.catalog.fetchedAt) }) : t("catalogFallback"), status.catalog.appVersion === void 0 ? "" : ` · ${t("catalogAppVersion", { version: status.catalog.appVersion })}`]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: buttonStyle$2,
									disabled: busy,
									onClick: () => {
										refreshModels();
									},
									children: busy ? t("refreshingModels") : t("refreshModels")
								})]
							}),
							status.catalog?.error === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: errorStyle,
								children: t("catalogError", { message: status.catalog.error })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "tablist",
								style: tabBarStyle,
								children: [
									"status",
									"context",
									"details"
								].map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									role: "tab",
									"aria-selected": tab === id,
									onClick: () => {
										setTab(id);
									},
									style: {
										...tabStyle,
										...tab === id ? tabActiveStyle : {}
									},
									children: t(id === "status" ? "tabStatus" : id === "context" ? "tabContext" : "tabDetails")
								}, id))
							}),
							tab === "status" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: tabPanelStyle,
								children: [
									status.credits === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: quotaListStyle,
										children: [
											status.credits.expiry === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExpiryNotice, {
												expiry: status.credits.expiry,
												t
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: rowStyle$1,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
													style: quotaTitleStyle,
													children: t("creditsHeading")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: bodyStyle$1,
													children: status.credits.unlimited === true ? t("creditsTotalUnlimited") : t("creditsTotal", { total: formatNumber(status.credits.total) })
												})]
											}),
											status.credits.cycleResetTime === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
												style: descriptionStyle,
												children: t("cycleResetAt", { time: formatCycleReset(status.credits.cycleResetTime) })
											})
										]
									}),
									status.creditsError === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: errorStyle,
										children: t("creditsError", { message: status.creditsError })
									}),
									status.probe === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProbeSection, {
										probe: status.probe,
										models: status.models,
										t,
										busy,
										onDetect: confirmDetect,
										onClear: () => {
											control({ action: "clear" });
										}
									})
								]
							}) : tab === "context" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: tabPanelStyle,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ContextTable, {
									models: status.models,
									t,
									contextPreferenceDisabled: busy,
									...variant.id === AI_CARD_VARIANT.id && status.useMaximumContextWindow !== void 0 ? {
										useMaximumContextWindow: status.useMaximumContextWindow,
										onUseMaximumContextWindow: (enabled) => {
											control({
												action: "set-maximum-context-window",
												enabled
											});
										}
									} : {},
									onDefaultEffort: (modelId, effort) => {
										control({
											action: "set-model-default-effort",
											model: modelId,
											...effort === void 0 ? {} : { effort },
											account: status.visibility?.account ?? ""
										});
									},
									onContextWindow: (modelId, window) => {
										control({
											action: "set-model-context-window",
											model: modelId,
											window,
											account: status.visibility?.account ?? ""
										});
									},
									visibility: status.visibility,
									visibilityControlsDisabled: busy,
									visibilityToggling: togglingModels,
									onVisibilityToggle: (modelId, visible) => {
										control({
											action: "set-model-visibility",
											model: modelId,
											visible,
											account: status.visibility?.account ?? ""
										});
									}
								})
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: tabPanelStyle,
								children: [status.credits === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: quotaListStyle,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
										style: quotaTitleStyle,
										children: t("creditsDetailHeading")
									}), groupCreditPackages(status.credits.accounts).filter((account) => account.packageName === "enterprise" || account.remain > 0 || account.unlimited === true).map((account) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreditBar, {
										label: account.packageName === "enterprise" ? t("packageEnterprise") : account.packageName,
										remain: account.remain,
										size: account.size,
										unlimited: account.unlimited,
										t
									}, account.packageName))]
								}), status.models === void 0 || status.models.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: quotaListStyle,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
										style: quotaTitleStyle,
										children: t("modelsHeading")
									}), status.models.filter((model) => model.free === true || (model.badges?.length ?? 0) > 0).map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelOfferRow, {
										model,
										t
									}, model.id))]
								})]
							})
						] }) : null,
						status?.status === "signed-out" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: status.reason === void 0 ? bodyStyle$1 : errorStyle,
							children: status.reason ?? t(variant.signedOutKey)
						}), assistCode === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AssistBlock, {
							t,
							variant,
							failureSummary: status.reason ?? t(assistSummaryKey(assistCode, variant)),
							busy,
							onRecheck: () => {
								manualRefresh();
							}
						})] }) : null,
						status?.status === "error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: errorStyle,
							children: status.message
						}) : null
					]
				}) : null]
			});
		}
		// src/client/WorkBuddyProbeControl.tsx
		/**
		* Per-model reasoning-effort entry beside the Composer's model selector.
		*
		* Interaction follows the Fast Mode control `dsh-codex-connect` ships in this
		* same seat, which is the established shape for composer chrome here:
		*
		* - a **static inline label** next to the icon names the feature ("Reasoning
		*   levels"), set smaller and dimmer than the surrounding chrome so it reads as
		*   an annotation on the icon. It never carries state: the verified levels
		*   already appear in the model dropdown (the adapter exposes them as
		*   selectable efforts), so repeating them here would duplicate the real answer
		*   and make the label's width jump as results change.
		* - a **hover/focus tooltip** carries the state and the click's purpose, the way
		*   Fast Mode's tooltip explains its current speed.
		* - the **confirmation** is a small bubble anchored to the control, not a
		*   `window.confirm`. Probing spends real credit, so a confirmation stays — but
		*   it belongs next to the thing it acts on, sized to one line plus two small
		*   buttons.
		* - a **credit badge** (#99): the account's remaining balance as one tiny
		*   annotation on the same seat, read from the same status document as the
		*   probe entry. Hidden whenever the document has no answer (signed-out,
		*   error, missing `credits`); zero is a real balance and is shown, `unlimited`
		*   renders as ∞ rather than as 0. The badge is why the control stays mounted
		*   for non-candidate models: the probe entry alone is what disappears for
		*   them.
		* - a **↻ beside the badge** is the only re-read after the mount fetch: there
		*   is no interval and no focus polling, because every status GET also queries
		*   billing upstream and the balance should not refresh behind the user's
		*   back. A failed manual read hides the balance rather than passing the old
		*   one off as current; a click also picks up probes started elsewhere, which
		*   is the reconcile the removed poll used to provide.
		*
		* @module dsh-workbuddy-connect/client/probe-control
		*/
		/**
		* The card (and therefore the routes) a selected provider belongs to.
		*
		* The control serves both WorkBuddy providers from one seat, so the provider id
		* is what selects the status and probe endpoints. Returning `undefined` for any
		* other provider is what keeps the icon off every non-WorkBuddy model.
		*/
		function cardVariantFor(provider) {
			return CARD_VARIANTS.find((card) => card.id === provider);
		}
		const wrapperStyle = {
			display: "inline-flex",
			position: "relative",
			alignItems: "center",
			transform: "translateY(2px)",
			marginRight: -8
		};
		const buttonStyle$1 = {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			gap: 2,
			height: 30,
			padding: "0 6px",
			border: 0,
			borderRadius: 8,
			background: "transparent",
			color: "var(--dsw-alias-label-secondary)",
			font: "inherit",
			whiteSpace: "nowrap",
			cursor: "pointer"
		};
		/**
		* The inline label. Smaller and dimmer than the surrounding chrome on purpose:
		* it names the feature, so it should read as an annotation attached to the icon
		* rather than compete with the adjacent model selector.
		*/
		const labelStyle = {
			fontSize: 11,
			lineHeight: "16px",
			color: "var(--dsw-alias-label-tertiary)"
		};
		/**
		* The credit badge (#99). The same annotation register as {@link labelStyle} —
		* small and dim, on the model name's side of the seat — so a changing balance
		* reads as a note on the selection, not composer chrome of its own.
		*/
		const creditStyle = {
			fontSize: 11,
			lineHeight: "16px",
			color: "var(--dsw-alias-label-tertiary)",
			whiteSpace: "nowrap",
			padding: "0 4px 0 0"
		};
		/**
		* The badge's ↻ (#99): the only re-read after the mount fetch. An icon-only
		* button in the same dim register, so it reads as part of the annotation
		* rather than a fourth composer control.
		*/
		const refreshStyle = {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			width: 20,
			height: 20,
			padding: 0,
			border: 0,
			borderRadius: 6,
			background: "transparent",
			color: "var(--dsw-alias-label-tertiary)"
		};
		/** Tooltip bubble: the Fast Mode shape (nowrap, one line, above the control). */
		const tooltipStyle = {
			position: "absolute",
			left: "50%",
			bottom: "calc(100% + 8px)",
			zIndex: 1e3,
			transform: "translateX(-50%)",
			padding: "4px 8px",
			borderRadius: 6,
			background: "var(--dsw-specific-tip, #1f2329)",
			boxShadow: "var(--dsw-shadow-lv2)",
			color: "var(--dsw-alias-label-primary, #fff)",
			fontSize: 12,
			lineHeight: "18px",
			whiteSpace: "nowrap",
			pointerEvents: "none"
		};
		/** Confirmation bubble: same anchor, but interactive and allowed to wrap. */
		const confirmStyle = {
			position: "absolute",
			right: 0,
			bottom: "calc(100% + 8px)",
			zIndex: 1001,
			display: "flex",
			flexDirection: "column",
			gap: 8,
			width: 260,
			padding: "10px 12px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-layer-1, #fff)",
			boxShadow: "var(--dsw-shadow-lv2)",
			color: "var(--dsw-alias-label-primary)",
			fontSize: 12,
			lineHeight: "18px"
		};
		const confirmRowStyle = {
			display: "flex",
			justifyContent: "flex-end",
			gap: 8
		};
		const confirmButtonStyle = {
			padding: "3px 10px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 6,
			background: "transparent",
			color: "inherit",
			font: "inherit",
			fontSize: 12,
			cursor: "pointer"
		};
		/**
		* Primary action inside the confirmation bubble.
		*
		* The fill and its text colour must come as a pair: `brand-primary` resolves to
		* a light accent in this theme, so hardcoding `color: #fff` on top of it renders
		* white-on-white. `button-primary-fill` + `label-primary-foreground` is the
		* theme's own pair for exactly this, and is what `dsh-codex-connect` uses for
		* the same job.
		*/
		const primaryButtonStyle$1 = {
			...confirmButtonStyle,
			border: "1px solid var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-button-primary-fill)",
			color: "var(--dsw-alias-label-primary-foreground)"
		};
		/**
		* Result note: a single line + a dismiss button, anchored to the control's
		* right side. Smaller than the confirmation bubble because it carries an
		* *outcome*, not a *decision* — the work is done, the user only has to read
		* and dismiss.
		*/
		const noteStyle = {
			position: "absolute",
			right: 0,
			bottom: "calc(100% + 8px)",
			zIndex: 1001,
			display: "flex",
			alignItems: "center",
			gap: 12,
			padding: "6px 10px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-layer-1)",
			boxShadow: "var(--dsw-shadow-lv2)",
			color: "var(--dsw-alias-label-primary)",
			fontSize: 12,
			lineHeight: "18px",
			whiteSpace: "nowrap"
		};
		/**
		* The note's dismiss action. Outlined rather than bare text: inside an already
		* bordered bubble, an unbordered word does not read as something you can click.
		* Matches the outlined pill convention the plugin's other secondary actions use.
		*/
		const noteDismissStyle = {
			padding: "2px 8px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 6,
			background: "transparent",
			color: "var(--dsw-alias-label-secondary)",
			font: "inherit",
			fontSize: 12,
			lineHeight: "18px",
			cursor: "pointer"
		};
		/**
		* The feature's static inline label. Deliberately not a state readout — see the
		* module comment.
		*/
		function useLabel(t) {
			return t("probeLabel");
		}
		/** Pick the model's recorded observation out of the probe section. */
		function resultFor(status, model) {
			if (status.status !== "signed-in") return void 0;
			return status.probe?.results.find((result) => result.id === model);
		}
		/**
		* The credit badge's one line, or `undefined` whenever there is no honest
		* answer to show (#99).
		*
		* Every non-answer collapses to hidden: a signed-out or errored document, a
		* missing `credits` section (which is also all a `creditsError` leaves behind),
		* or a total that is not a finite number — the status guard deliberately does
		* not validate optional fields, so this narrows before reading. Zero is a real
		* balance and is shown; `unlimited` renders as ∞, never as 0.
		*/
		function creditBadge(status, card, t) {
			if (status === void 0 || status.status !== "signed-in") return void 0;
			if (status.creditsError !== void 0) return void 0;
			const credits = status.credits;
			if (credits === void 0) return void 0;
			const total = credits.unlimited === true ? "∞" : typeof credits.total === "number" && Number.isFinite(credits.total) ? new Intl.NumberFormat(void 0, { maximumFractionDigits: 2 }).format(credits.total) : void 0;
			if (total === void 0) return void 0;
			return t("composerCredit", {
				prefix: card.creditPrefix,
				total
			});
		}
		/**
		* The one-line tooltip: current state first, then what a click does — the same
		* two-part shape Fast Mode uses.
		*
		* A recorded result outranks a remembered failure. `failed` only means "the last
		* run from this control did not complete"; the host can record a result for the
		* same model at any time (a detection started from the settings card, another
		* conversation, or a finished sweep), and the levels the user paid for are the
		* more useful answer than the stale failure. Failure copy is what remains when
		* there is no result to report.
		*/
		function tooltipText(t, model, state) {
			if (state.busy) return t("probeRunning", { model });
			const result = state.result;
			if (result !== void 0) {
				if (result.validation === "validating" && result.efforts.length > 0) return t("probeTooltipVerified", { levels: result.efforts.join(" / ") });
				if (result.validation === "non-validating") return t("probeTooltipNotValidating");
				return t("probeTooltipRetry");
			}
			if (state.failed) return t("probeTooltipRetry");
			return t("probeTooltipIdle", { model });
		}
		/** Model-independent shell: resolves the selection, then delegates per model. */
		function WorkBuddyProbeControl({ directory, t }) {
			const subscribe = (0, react.useCallback)((listener) => directory.subscribe(listener), [directory]);
			const snapshot = (0, react.useCallback)(() => directory.getSnapshot(), [directory]);
			const selection = (0, react.useSyncExternalStore)(subscribe, snapshot, snapshot).current;
			if (selection == null) return null;
			const card = cardVariantFor(selection.provider);
			return card === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelProbe, {
				model: selection.model,
				card,
				label: useLabel(t),
				t
			}, `${card.id}:${selection.model}`);
		}
		function ModelProbe({ model, card, label, t }) {
			const [status, setStatus] = (0, react.useState)();
			const [busy, setBusy] = (0, react.useState)(false);
			const [confirming, setConfirming] = (0, react.useState)(false);
			const [tooltipVisible, setTooltipVisible] = (0, react.useState)(false);
			const [failed, setFailed] = (0, react.useState)(false);
			const [note, setNote] = (0, react.useState)();
			/**
			* A manual credit read failed (#99). The balance hides until a later read
			* succeeds, so the old number can never pose as current; the probe state is
			* untouched — the two features merely share one document.
			*/
			const [creditFailed, setCreditFailed] = (0, react.useState)(false);
			const [contextBusy, setContextBusy] = (0, react.useState)(false);
			const [contextOpen, setContextOpen] = (0, react.useState)(false);
			const [contextError, setContextError] = (0, react.useState)();
			const [contextMenu, setContextMenu] = (0, react.useState)();
			const contextAnchor = (0, react.useRef)(null);
			const contextPanel = (0, react.useRef)(null);
			const contextRow = (0, react.useRef)(null);
			/** Whether a manual credit refresh is in flight, for the ↻'s busy state. */
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const inFlight = (0, react.useRef)(false);
			const refreshingRef = (0, react.useRef)(false);
			const mounted = (0, react.useRef)(false);
			const readSeq = (0, react.useRef)(0);
			const tooltipId = (0, react.useId)();
			const refresh = (0, react.useCallback)(async (signal) => {
				const seq = ++readSeq.current;
				const response = await fetch(card.statusPath, {
					credentials: "same-origin",
					cache: "no-store",
					headers: { accept: "application/json" },
					...signal === void 0 ? {} : { signal }
				});
				if (!response.ok) throw new Error(`HTTP ${response.status}`);
				const value = await response.json().catch(() => void 0);
				if (!isWorkBuddyWebStatus(value)) throw new Error(t("statusResponseInvalid"));
				if (mounted.current && !signal?.aborted && seq === readSeq.current) {
					setStatus(value);
					setCreditFailed(false);
				}
			}, [card.statusPath, t]);
			(0, react.useEffect)(() => {
				mounted.current = true;
				const controller = new AbortController();
				refresh(controller.signal).catch(() => {});
				return () => {
					mounted.current = false;
					controller.abort();
				};
			}, [refresh]);
			/**
			* The ↻'s action (#99): one manual re-read through the same status route.
			*
			* The guard is a ref, not the state: two clicks inside one act batch both
			* see the same stale `refreshing` closure, and only a synchronous check can
			* keep the second click from sending a second billing read.
			*
			* A failure hides the balance (see `creditFailed`) instead of leaving the old
			* number on screen as though it were fresh — but only when the failed read is
			* still the newest one (`refresh` bumped `readSeq` for it, and nothing newer
			* has started since). An out-of-date manual failure racing a successful
			* probe's trailing read must not hide the fresh balance that just arrived:
			* `readSeq` is what decides, and `refresh` itself already clears the flag on
			* any newer successful write.
			*/
			const checkNow = async () => {
				if (refreshingRef.current) return;
				refreshingRef.current = true;
				setRefreshing(true);
				const seqAtStart = readSeq.current + 1;
				try {
					await refresh();
				} catch {
					if (mounted.current && readSeq.current === seqAtStart) setCreditFailed(true);
				} finally {
					refreshingRef.current = false;
					if (mounted.current) setRefreshing(false);
				}
			};
			const probe = status?.status === "signed-in" ? status.probe : void 0;
			const key = status?.status === "signed-in" ? status.probeKey : void 0;
			const result = status === void 0 ? void 0 : resultFor(status, model);
			const visible = probe?.candidates.includes(model) === true || result !== void 0;
			(0, react.useEffect)(() => {
				if (result !== void 0) setFailed(false);
			}, [result]);
			(0, react.useEffect)(() => {
				setConfirming(false);
				setNote(void 0);
			}, [model]);
			const detect = async () => {
				if (key === void 0 || inFlight.current || probe?.running === true) return;
				inFlight.current = true;
				setNote(void 0);
				setConfirming(false);
				setBusy(true);
				setFailed(false);
				try {
					const response = await fetch(card.probePath, {
						method: "POST",
						credentials: "same-origin",
						headers: {
							"Content-Type": "application/json",
							"X-WorkBuddy-Probe-Key": key
						},
						body: JSON.stringify({
							action: "probe",
							model
						})
					});
					const body = await response.json();
					if (!response.ok || body.state !== "ok" || body.validation !== "validating" && body.validation !== "non-validating" || !Array.isArray(body.efforts) || !body.efforts.every((effort) => typeof effort === "string")) throw new Error("probe failed");
					if (mounted.current) {
						const completed = {
							id: model,
							name: model,
							validation: body.validation,
							efforts: body.efforts,
							probedAt: Date.now()
						};
						setNote(completed);
					}
					refresh().catch(() => {});
				} catch {
					if (mounted.current) setFailed(true);
				} finally {
					inFlight.current = false;
					if (mounted.current) setBusy(false);
				}
			};
			const credit = creditFailed ? void 0 : creditBadge(status, card, t);
			const contextModel = status?.status === "signed-in" ? status.models?.find((item) => item.id === model) : void 0;
			const contextAccount = status?.status === "signed-in" ? status.visibility?.account : void 0;
			const contextKey = status?.status === "signed-in" ? status.probeKey : void 0;
			const contextSelectable = (contextModel?.supportedContextWindows?.length ?? 0) > 1;
			(0, react.useEffect)(() => {
				if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
				const update = () => {
					const anchor = contextAnchor.current;
					const menu = anchor === null ? void 0 : findContextMenu(anchor, card.id, model);
					setContextMenu((previous) => previous === menu ? previous : menu);
				};
				update();
				const observer = new MutationObserver(update);
				observer.observe(document.body, {
					childList: true,
					subtree: true,
					attributes: true,
					attributeFilter: [
						"aria-expanded",
						"aria-controls",
						"role"
					]
				});
				return () => observer.disconnect();
			}, [card.id, model]);
			(0, react.useEffect)(() => {
				setContextOpen(false);
			}, [contextMenu]);
			(0, react.useEffect)(() => {
				if (!contextOpen || !contextSelectable || contextAccount === void 0 || contextKey === void 0 || contextMenu === void 0) return;
				const rows = Array.from(contextMenu.children).filter((element) => element instanceof HTMLElement && element.getAttribute("role") === "menuitem");
				const old = rows.map((row) => ({
					hidden: row.hidden,
					display: row.style.display
				}));
				rows.forEach((row) => {
					row.hidden = true;
					row.style.display = "none";
				});
				contextPanel.current?.querySelector("button[aria-checked=\"true\"]")?.focus();
				return () => rows.forEach((row, index) => {
					row.hidden = old[index]?.hidden ?? false;
					row.style.display = old[index]?.display ?? "";
				});
			}, [
				contextMenu,
				contextOpen,
				contextSelectable,
				contextAccount,
				contextKey
			]);
			const setContextWindow = async (window) => {
				if (contextAccount === void 0 || contextKey === void 0 || contextBusy) return;
				setContextBusy(true);
				setContextError(void 0);
				try {
					const response = await fetch(card.probePath, {
						method: "POST",
						credentials: "same-origin",
						headers: {
							"Content-Type": "application/json",
							"X-Workbuddy-Probe-Key": contextKey
						},
						body: JSON.stringify({
							action: "set-model-context-window",
							model,
							account: contextAccount,
							window
						})
					});
					const value = await response.json();
					if (!response.ok || typeof value !== "object" || value === null || value["state"] !== "updated") throw new Error(t("requestFailed"));
					await refresh();
					if (mounted.current) {
						setContextOpen(false);
						requestAnimationFrame(() => contextRow.current?.focus());
					}
				} catch {
					if (mounted.current) setContextError(t("requestFailed"));
				} finally {
					if (mounted.current) setContextBusy(false);
				}
			};
			const hostRow = contextMenu?.querySelector(":scope > [role=\"menuitem\"]");
			const hostLabelClass = hostRow?.children[0]?.getAttribute("class") ?? void 0;
			const hostValueClass = hostRow?.children[1]?.getAttribute("class") ?? void 0;
			const hostChevronClass = hostRow?.children[2]?.getAttribute("class") ?? void 0;
			const stylePrefix = hostRow?.className.split(/\s+/).find((value) => value.endsWith("_cell"))?.slice(0, -5);
			const hostClass = (suffix) => stylePrefix === void 0 ? void 0 : `${stylePrefix}_${suffix}`;
			const text = tooltipText(t, model, {
				busy,
				result,
				failed
			});
			const disabled = busy || probe?.running === true || key === void 0;
			const showTooltip = tooltipVisible && !confirming && note === void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				ref: contextAnchor,
				style: wrapperStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: {
							...refreshStyle,
							opacity: refreshing ? .6 : 1,
							cursor: refreshing ? "default" : "pointer"
						},
						title: t("composerCreditRefresh"),
						"aria-label": t("composerCreditRefresh"),
						"aria-busy": refreshing,
						disabled: refreshing,
						onClick: () => {
							checkNow();
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
							width: "12",
							height: "12",
							viewBox: "0 0 24 24",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "2",
							strokeLinecap: "round",
							strokeLinejoin: "round",
							"aria-hidden": "true",
							focusable: "false",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20 12a8 8 0 1 1-2.34-5.66" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20 4v4h-4" })]
						})
					}),
					credit === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: creditStyle,
						children: credit
					}),
					contextMenu !== void 0 && contextModel?.contextWindow !== void 0 ? (0, react_dom.createPortal)(contextOpen && contextSelectable && contextAccount !== void 0 && contextKey !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: contextPanel,
						role: "group",
						"aria-label": t("contextHeading"),
						onKeyDown: (event) => {
							if (event.key === "Escape") {
								event.preventDefault();
								event.stopPropagation();
								setContextOpen(false);
								requestAnimationFrame(() => contextRow.current?.focus());
							}
							if (event.key === "ArrowDown" || event.key === "ArrowUp") {
								event.preventDefault();
								event.stopPropagation();
								const options = Array.from(event.currentTarget.querySelectorAll("button[role=\"menuitemradio\"]:not(:disabled)"));
								options[(options.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : options.length - 1) + options.length) % options.length]?.focus();
							}
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: hostRow?.className,
								onClick: () => {
									setContextOpen(false);
									requestAnimationFrame(() => contextRow.current?.focus());
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
									className: hostChevronClass,
									width: "12",
									height: "12",
									viewBox: "0 0 24 24",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "2",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m15 5-7 7 7 7" })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: hostLabelClass,
									children: t("contextHeading")
								})]
							}),
							contextModel.supportedContextWindows.map((window) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "menuitemradio",
								"aria-checked": window === contextModel.contextWindow,
								disabled: contextBusy,
								className: [hostClass("option"), window === contextModel.contextWindow ? hostClass("selected") : void 0].filter(Boolean).join(" "),
								onClick: () => {
									setContextWindow(window);
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: hostClass("optionCopy"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: hostClass("modelName"),
										children: window >= 1e3 && window % 1e3 === 0 ? `${window / 1e3}K` : window
									})
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: hostClass("check"),
									children: window === contextModel.contextWindow ? "✓" : null
								})]
							}, window)),
							contextError === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								role: "alert",
								children: contextError
							})
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						ref: contextRow,
						type: "button",
						role: "menuitem",
						"data-workbuddy-context-row": true,
						className: hostRow?.className,
						disabled: contextBusy || !contextSelectable || contextAccount === void 0 || contextKey === void 0,
						title: contextSelectable ? void 0 : t("contextTiersUnavailable"),
						onClick: () => setContextOpen(true),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: hostLabelClass,
								children: t("contextHeading")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: hostValueClass,
								children: contextModel.contextWindow >= 1e3 && contextModel.contextWindow % 1e3 === 0 ? `${contextModel.contextWindow / 1e3}K` : contextModel.contextWindow
							}),
							contextSelectable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
								className: hostChevronClass,
								width: "12",
								height: "12",
								viewBox: "0 0 24 24",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "2",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m9 5 7 7-7 7" })
							}) : null
						]
					}), contextMenu) : null,
					visible && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": text,
						"aria-describedby": showTooltip ? tooltipId : void 0,
						"aria-busy": busy,
						"aria-expanded": confirming,
						disabled,
						onClick: () => {
							setConfirming(true);
						},
						onMouseEnter: () => {
							setTooltipVisible(true);
						},
						onMouseLeave: () => {
							setTooltipVisible(false);
						},
						onFocus: () => {
							setTooltipVisible(true);
						},
						onBlur: () => {
							setTooltipVisible(false);
						},
						style: {
							...buttonStyle$1,
							opacity: disabled && !confirming ? .6 : 1,
							cursor: disabled ? "default" : "pointer"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
							width: "16",
							height: "16",
							viewBox: "0 0 24 24",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "1.6",
							"aria-hidden": "true",
							focusable: "false",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
									cx: "12",
									cy: "12",
									r: "9"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
									cx: "12",
									cy: "12",
									r: "4"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 12 20 4" }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
									cx: "12",
									cy: "12",
									r: "1"
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: labelStyle,
							children: label
						})]
					}),
					visible && showTooltip && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						id: tooltipId,
						role: "tooltip",
						style: tooltipStyle,
						children: text
					}),
					visible && confirming && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						style: confirmStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("probeBubbleBody") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: confirmRowStyle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: confirmButtonStyle,
								onClick: () => {
									setConfirming(false);
								},
								children: t("cancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: primaryButtonStyle$1,
								onClick: () => {
									detect();
								},
								children: t("probeConfirmAction")
							})]
						})]
					}),
					visible && note !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						role: "status",
						"aria-live": "polite",
						style: noteStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: noteText(t, note) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: noteDismissStyle,
							onClick: () => {
								setNote(void 0);
							},
							children: t("probeNoteDismiss")
						})]
					})
				]
			});
		}
		/** Compose the one-line outcome string the note bubble shows. */
		function noteText(t, result) {
			if (result.validation === "validating" && result.efforts.length > 0) return t("probeNoteVerified", { levels: result.efforts.join(" / ") });
			if (result.validation === "non-validating") return t("probeNoteNotValidating");
			return t("probeNoteUnknown");
		}
		// src/update.ts
		/**
		* Public, bounded stable-release checks for the community repository.
		* GitHub Releases supplies both version evidence and notes. No credentials
		* are sent. Missing release evidence fails unavailable, never up-to-date.
		* Host/browser shared and dependency-free.
		* @module dsh-workbuddy-connect-community/update
		*/
		const WORKBUDDY_REPOSITORY_URL = "https://github.com/tangyixiao/dsh-workbuddy-connect-community";
		`${WORKBUDDY_REPOSITORY_URL.replace("https://github.com", "https://api.github.com/repos")}`;
		const WORKBUDDY_RELEASE_PAGE_BASE = `${WORKBUDDY_REPOSITORY_URL}/releases/tag/`;
		/** GitHub caps one page at 100 releases; ours is far below that today. */
		const RELEASES_LIST_MAX = 100;
		const RELEASE_NAME_MAX_CHARS = 200;
		const RELEASE_NOTES_MAX_CHARS = 16e3;
		/** Parse one exact SemVer version, accepting the conventional leading `v`. */
		function parseWorkBuddyVersion(raw) {
			if (typeof raw !== "string") return void 0;
			const normalized = raw.startsWith("v") ? raw.slice(1) : raw;
			const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u.exec(normalized);
			if (match === null) return void 0;
			const rawPrerelease = match[4] === void 0 ? [] : match[4].split(".");
			if (rawPrerelease.some((identifier) => /^\d+$/u.test(identifier) && !/^(0|[1-9]\d*)$/u.test(identifier))) return void 0;
			const prerelease = rawPrerelease.map((identifier) => /^(0|[1-9]\d*)$/u.test(identifier) ? Number(identifier) : identifier);
			if (prerelease.some((identifier) => typeof identifier === "number" && !Number.isSafeInteger(identifier))) return void 0;
			const parsed = {
				major: Number(match[1]),
				minor: Number(match[2]),
				patch: Number(match[3]),
				prerelease
			};
			return [
				parsed.major,
				parsed.minor,
				parsed.patch
			].every(Number.isSafeInteger) ? parsed : void 0;
		}
		/**
		* One canonical spelling per SemVer value: leading `v` and build metadata
		* fold away, so `v0.6.4`, `0.6.4`, and `0.6.4+build` dedupe as one release.
		* Returns `undefined` for unparseable input; callers drop those first.
		*/
		function canonicalWorkBuddyVersion(version) {
			const parsed = parseWorkBuddyVersion(version);
			if (parsed === void 0) return void 0;
			return `${String(parsed.major)}.${String(parsed.minor)}.${String(parsed.patch)}` + (parsed.prerelease.length === 0 ? "" : `-${parsed.prerelease.join(".")}`);
		}
		function compareIdentifiers(left, right) {
			if (typeof left === "number" && typeof right === "number") return left < right ? -1 : left > right ? 1 : 0;
			if (typeof left === "number") return -1;
			if (typeof right === "number") return 1;
			return left < right ? -1 : left > right ? 1 : 0;
		}
		/** Compare two versions using SemVer precedence (build metadata ignored). */
		function compareWorkBuddyVersions(left, right) {
			const a = parseWorkBuddyVersion(left);
			const b = parseWorkBuddyVersion(right);
			if (a === void 0 || b === void 0) throw new TypeError("invalid WorkBuddy Connect version");
			for (const [aPart, bPart] of [
				[a.major, b.major],
				[a.minor, b.minor],
				[a.patch, b.patch]
			]) if (aPart !== bPart) return aPart < bPart ? -1 : 1;
			if (a.prerelease.length === 0 && b.prerelease.length !== 0) return 1;
			if (a.prerelease.length !== 0 && b.prerelease.length === 0) return -1;
			for (let index = 0; index < Math.max(a.prerelease.length, b.prerelease.length); index += 1) {
				const aPart = a.prerelease[index];
				const bPart = b.prerelease[index];
				if (aPart === void 0) return -1;
				if (bPart === void 0) return 1;
				const comparison = compareIdentifiers(aPart, bPart);
				if (comparison !== 0) return comparison;
			}
			return 0;
		}
		/** Strip control characters, normalize newlines, and cap the length. */
		function cleanReleaseText(value, maxLength) {
			if (typeof value !== "string" || value.length === 0) return void 0;
			const clean = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/gu, "").replace(/\r\n?/gu, "\n").trim().slice(0, maxLength);
			return clean.length === 0 ? void 0 : clean;
		}
		function cleanPublishedAt(value) {
			return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/iu.test(value) ? value.slice(0, 64) : void 0;
		}
		function releaseTagUrl(tag) {
			return `${WORKBUDDY_RELEASE_PAGE_BASE}${encodeURIComponent(tag)}`;
		}
		/** Accept only an exact tag URL on our repository matching this version. */
		function validReleaseUrl(value, version) {
			if (typeof value !== "string" || !value.startsWith("https://github.com/tangyixiao/dsh-workbuddy-connect-community/releases/tag/")) return false;
			try {
				const tag = decodeURIComponent(value.slice(WORKBUDDY_RELEASE_PAGE_BASE.length));
				return parseWorkBuddyVersion(tag)?.prerelease.length === 0 && canonicalWorkBuddyVersion(tag) === canonicalWorkBuddyVersion(version) && value === releaseTagUrl(tag);
			} catch {
				return false;
			}
		}
		/**
		* Validate a route response before the browser renders it. Same distrust as
		* the host side: the versions must parse, `update-available` must still hold
		* under a fresh comparison, the release URL must match a version tag in our
		* repository, and every listed release must fall in (current, latest] — a
		* host that invents content fails closed here.
		*/
		function parseWorkBuddyUpdateResult(value) {
			if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
			const record = value;
			const currentVersion = record["currentVersion"];
			if (typeof currentVersion !== "string" || parseWorkBuddyVersion(currentVersion) === void 0) return void 0;
			const rawManifestVersion = record["manifestVersion"];
			const manifestVersion = typeof rawManifestVersion === "string" && parseWorkBuddyVersion(rawManifestVersion) !== void 0 ? rawManifestVersion : void 0;
			const drift = manifestVersion === void 0 || manifestVersion === currentVersion ? {} : { manifestVersion };
			if (record["status"] === "unavailable") {
				const reason = record["reason"];
				return reason === "invalid-current-version" || reason === "registry-unavailable" || reason === "invalid-registry-response" ? {
					status: "unavailable",
					currentVersion,
					reason,
					...drift
				} : void 0;
			}
			const latestVersion = record["latestVersion"];
			if (typeof latestVersion !== "string" || parseWorkBuddyVersion(latestVersion) === void 0) return void 0;
			if (record["status"] === "up-to-date") {
				if (compareWorkBuddyVersions(latestVersion, currentVersion) > 0) return void 0;
				return {
					status: "up-to-date",
					currentVersion,
					latestVersion,
					...drift
				};
			}
			if (record["status"] !== "update-available" || compareWorkBuddyVersions(latestVersion, currentVersion) <= 0) return void 0;
			const expectedUrl = record["releaseUrl"];
			if (!validReleaseUrl(expectedUrl, latestVersion)) return void 0;
			if (!Array.isArray(record["releases"]) || record["releases"].length > RELEASES_LIST_MAX) return void 0;
			const seen = /* @__PURE__ */ new Set();
			const releases = [];
			for (const raw of record["releases"]) {
				if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return void 0;
				const entry = raw;
				const version = entry["version"];
				if (typeof version !== "string" || parseWorkBuddyVersion(version)?.prerelease.length !== 0) return void 0;
				if (compareWorkBuddyVersions(version, currentVersion) <= 0 || compareWorkBuddyVersions(version, latestVersion) > 0) return void 0;
				const canonical = canonicalWorkBuddyVersion(version);
				if (canonical === void 0 || seen.has(canonical)) return void 0;
				seen.add(canonical);
				const name = cleanReleaseText(entry["name"], RELEASE_NAME_MAX_CHARS);
				const notes = cleanReleaseText(entry["notes"], RELEASE_NOTES_MAX_CHARS);
				const publishedAt = cleanPublishedAt(entry["publishedAt"]);
				releases.push({
					version,
					...name === void 0 ? {} : { name },
					...notes === void 0 ? {} : { notes },
					...publishedAt === void 0 ? {} : { publishedAt }
				});
			}
			const rawVersionsBehind = record["versionsBehind"];
			if (rawVersionsBehind !== void 0 && (typeof rawVersionsBehind !== "number" || !Number.isSafeInteger(rawVersionsBehind) || rawVersionsBehind !== releases.length)) return void 0;
			return {
				status: "update-available",
				...drift,
				currentVersion,
				latestVersion,
				releaseUrl: expectedUrl,
				releases,
				...rawVersionsBehind === void 0 ? {} : { versionsBehind: rawVersionsBehind }
			};
		}
		// src/client/WorkBuddyUpdateNotice.tsx
		/**
		* The bottom-right update reminder: one floating panel, rendered only while a
		* newer release exists and has not been dismissed. Each in-range release
		* shows as a collapsed title row (our release titles are written as bilingual
		* user-facing summaries, so the row doubles as the highlight line); opening
		* one reveals its notes under the markdown whitelist below.
		*/
		const DEFAULT_T = (key, _params) => String(key);
		const panelStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10,
			padding: "13px 15px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 12,
			background: "var(--dsw-alias-bg-module-platform)",
			color: "var(--dsw-alias-label-primary)"
		};
		const overlayStyle = {
			position: "fixed",
			bottom: 16,
			right: 20,
			zIndex: 30,
			width: "min(440px, calc(100vw - 40px))",
			pointerEvents: "auto",
			maxHeight: "calc(100vh - 32px)",
			overflowY: "auto",
			boxSizing: "border-box",
			boxShadow: "0 8px 28px rgba(0, 0, 0, 0.16)"
		};
		const rowStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 12,
			flexWrap: "wrap"
		};
		const titleStyle = {
			margin: 0,
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600
		};
		const bodyStyle = {
			margin: 0,
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 13,
			lineHeight: "20px"
		};
		const sectionStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 6
		};
		const releaseRowStyle = {
			display: "flex",
			alignItems: "flex-start",
			gap: 8,
			padding: "7px 9px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.04))",
			border: 0,
			width: "100%",
			boxSizing: "border-box",
			color: "inherit",
			font: "inherit",
			fontSize: 13,
			lineHeight: "19px",
			textAlign: "left",
			cursor: "pointer",
			overflowWrap: "anywhere"
		};
		const buttonStyle = {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			minHeight: 32,
			padding: "4px 11px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 12,
			lineHeight: "20px",
			whiteSpace: "nowrap",
			cursor: "pointer"
		};
		const primaryButtonStyle = {
			...buttonStyle,
			borderColor: "var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-button-primary-fill)",
			color: "var(--dsw-alias-label-primary-foreground)"
		};
		const textButtonStyle = {
			border: 0,
			padding: 0,
			background: "transparent",
			color: "var(--dsw-alias-brand-primary)",
			font: "inherit",
			fontSize: 12,
			lineHeight: "20px",
			cursor: "pointer",
			textDecoration: "underline",
			textUnderlineOffset: 2
		};
		const promptRowStyle = {
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "7px 8px 7px 10px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.06))"
		};
		const promptTextStyle = {
			flex: "1 1 auto",
			minWidth: 0,
			margin: 0,
			padding: 0,
			background: "transparent",
			color: "var(--dsw-alias-label-primary)",
			fontSize: 12,
			lineHeight: "19px",
			whiteSpace: "pre-wrap",
			overflowWrap: "anywhere"
		};
		const notesStyle = {
			maxHeight: 220,
			overflowY: "auto",
			margin: "4px 0 0",
			padding: "9px 10px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.06))",
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 12,
			lineHeight: "19px",
			overflowWrap: "anywhere"
		};
		const notesListStyle = {
			margin: "4px 0",
			paddingLeft: 18
		};
		const notesHeadingStyle = {
			margin: "0 0 4px",
			fontSize: 12,
			lineHeight: "19px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		async function copyAgentPrompt(prompt) {
			try {
				if (navigator.clipboard?.writeText === void 0) return false;
				await navigator.clipboard.writeText(prompt);
				return true;
			} catch {
				return false;
			}
		}
		/** Only same-origin GitHub links may render as anchors; everything else is text. */
		function safeReleaseUrl(value) {
			try {
				const url = new URL(value);
				return url.protocol === "https:" && url.hostname === "github.com" ? url.href : void 0;
			} catch {
				return;
			}
		}
		function renderInlineMarkdown(text, keyPrefix) {
			const tokens = /(?:\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)\s]+\)|https:\/\/[^\s<]+)/gu;
			const children = [];
			let lastIndex = 0;
			let match;
			let tokenIndex = 0;
			while ((match = tokens.exec(text)) !== null) {
				if (match.index > lastIndex) children.push(text.slice(lastIndex, match.index));
				const token = match[0];
				const bold = /^\*\*([^*]+)\*\*$/u.exec(token);
				const markdownLink = /^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/u.exec(token);
				const bareUrl = /^https:\/\/[^\s<]+$/u.test(token) ? token.replace(/[.,]$/u, "") : void 0;
				if (bold !== null) children.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: bold[1] ?? "" }, `${keyPrefix}-bold-${tokenIndex}`));
				else if (markdownLink !== null) {
					const label = markdownLink[1] ?? token;
					const href = markdownLink[2] === void 0 ? void 0 : safeReleaseUrl(markdownLink[2]);
					children.push(href === void 0 ? label : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						href,
						target: "_blank",
						rel: "noopener noreferrer",
						children: label
					}, `${keyPrefix}-link-${tokenIndex}`));
				} else if (bareUrl !== void 0) {
					const href = safeReleaseUrl(bareUrl);
					children.push(href === void 0 ? token : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						href,
						target: "_blank",
						rel: "noopener noreferrer",
						children: token
					}, `${keyPrefix}-url-${tokenIndex}`));
				} else children.push(token);
				lastIndex = match.index + token.length;
				tokenIndex += 1;
			}
			if (lastIndex < text.length) children.push(text.slice(lastIndex));
			return children;
		}
		function renderReleaseNotes(markdown) {
			const content = [];
			let bullets = [];
			const flushBullets = () => {
				if (bullets.length === 0) return;
				content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					style: notesListStyle,
					children: bullets
				}, `list-${content.length}`));
				bullets = [];
			};
			markdown.split("\n").forEach((line, index) => {
				const trimmed = line.trim();
				const bullet = /^[-*]\s+(.+)$/u.exec(trimmed);
				const heading = /^#{1,6}\s+(.+)$/u.exec(trimmed);
				if (bullet !== null) bullets.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: renderInlineMarkdown(bullet[1] ?? "", `item-${index}`) }, `item-${index}`));
				else if (heading !== null) {
					flushBullets();
					content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
						style: notesHeadingStyle,
						children: renderInlineMarkdown(heading[1] ?? "", `heading-${index}`)
					}, `heading-${index}`));
				} else if (trimmed !== "") {
					flushBullets();
					content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: {
							...bodyStyle,
							fontSize: 12,
							lineHeight: "19px"
						},
						children: renderInlineMarkdown(trimmed, `paragraph-${index}`)
					}, `paragraph-${index}`));
				} else flushBullets();
			});
			flushBullets();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: notesStyle,
				children: content
			});
		}
		/** One in-range release: a collapsed title row that opens its notes. */
		function ReleaseRow({ release, t }) {
			const [open, setOpen] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				style: releaseRowStyle,
				"aria-expanded": open,
				onClick: () => {
					setOpen(!open);
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					"aria-hidden": true,
					children: open ? "▾" : "▸"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: {
						flex: "1 1 auto",
						minWidth: 0
					},
					children: release.name ?? `v${release.version}`
				})]
			}), open ? release.notes === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				style: {
					...bodyStyle,
					fontSize: 12,
					padding: "4px 9px 0",
					margin: 0
				},
				children: t("releaseNotesUnavailable")
			}) : renderReleaseNotes(release.notes) : null] });
		}
		/** Bottom-right reminder registered in the shell.overlay list seat. */
		function WorkBuddyUpdateOverlay({ t = DEFAULT_T, updater }) {
			if (updater === void 0) return null;
			const snapshot = (0, react.useSyncExternalStore)(updater.subscribe, updater.getSnapshot, updater.getSnapshot);
			const latestVersion = snapshot.latestVersion;
			const [copied, setCopied] = (0, react.useState)(false);
			const [copyFailed, setCopyFailed] = (0, react.useState)(false);
			const [recheckRequested, setRecheckRequested] = (0, react.useState)(false);
			const driftVersion = snapshot.manifestVersion !== void 0 && snapshot.manifestVersion !== snapshot.currentVersion ? snapshot.manifestVersion : void 0;
			const available0 = snapshot.status === "update-available";
			const versionPair = latestVersion !== void 0 ? `${snapshot.currentVersion}:${latestVersion}` : driftVersion === void 0 ? void 0 : `${snapshot.currentVersion}:${driftVersion}`;
			const noticeKey = driftVersion === void 0 ? versionPair : `${versionPair}:manifest:${driftVersion}`;
			if (!(recheckRequested && (snapshot.status === "checking" || snapshot.status === "unavailable")) && (!available0 && driftVersion === void 0 || noticeKey === void 0 || snapshot.dismissedNotice === noticeKey)) return null;
			const available = snapshot.status === "update-available";
			const releases = snapshot.releases ?? [];
			const agentPrompt = t("agentUpgradePrompt", { repository: WORKBUDDY_REPOSITORY_URL });
			const copy = async () => {
				setCopyFailed(false);
				const ok = await copyAgentPrompt(agentPrompt);
				setCopied(ok);
				setCopyFailed(!ok);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...panelStyle,
					...overlayStyle
				},
				role: "status",
				"aria-label": t("updateNoticeLabel"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: rowStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							style: titleStyle,
							children: available ? t("newVersionAvailable", { version: latestVersion }) : t("updateNoticeLabel")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle,
							"aria-label": t("dismissUpdate"),
							onClick: () => {
								setRecheckRequested(false);
								if (noticeKey !== void 0) updater.dismiss(noticeKey);
							},
							children: t("dismissUpdate")
						})]
					}),
					available ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						style: bodyStyle,
						children: [t("versionSummary", {
							current: snapshot.currentVersion,
							latest: latestVersion
						}), snapshot.versionsBehind === void 0 ? ` · ${t("versionsBehindUnknown")}` : ` · ${t("versionsBehind", { count: snapshot.versionsBehind })}`]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: sectionStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							style: titleStyle,
							children: t("releasesHeading")
						}), releases.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: bodyStyle,
							children: t("releaseListUnavailable")
						}) : releases.map((release) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReleaseRow, {
							release,
							t
						}, release.version))]
					})] }) : driftVersion === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle,
						children: t("updateCheckUnavailable")
					}) : null,
					driftVersion === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: {
							...bodyStyle,
							fontSize: 12,
							margin: 0
						},
						children: t("manifestVersionDrift", {
							build: snapshot.currentVersion,
							manifest: driftVersion
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: sectionStyle,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: promptRowStyle,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
									style: promptTextStyle,
									children: agentPrompt
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: buttonStyle,
									onClick: () => {
										copy();
									},
									children: copied ? t("agentPromptCopied") : t("copyForAgent")
								})]
							}),
							copyFailed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: {
									...bodyStyle,
									fontSize: 12,
									margin: 0
								},
								children: t("agentPromptCopyFailed")
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: rowStyle,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: primaryButtonStyle,
									disabled: !available && driftVersion === void 0,
									onClick: () => {
										setRecheckRequested(true);
										updater.refresh(true);
									},
									children: snapshot.status === "checking" ? t("checkingForUpdates") : t("recheckAfterUpgrade")
								}), snapshot.releaseUrl === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									href: snapshot.releaseUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									style: textButtonStyle,
									children: t("openReleasePage")
								})]
							}),
							recheckRequested && snapshot.status === "update-available" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: {
									...bodyStyle,
									fontSize: 12,
									margin: 0
								},
								children: t("upgradeStillAvailable", { version: snapshot.currentVersion })
							}) : null
						]
					})
				]
			});
		}
		// src/client/update-store.ts
		/**
		* Browser-owned cache and observable state for the update reminder.
		*
		* One reminder for the whole bundle — the check compares this npm package's
		* own version, so both provider cards share it. The cache is localStorage
		* with a 7-day TTL and the current version embedded, so an upgrade
		* invalidates it by itself. `unavailable` answers are never cached: the next
		* mount retries, and one in-page retry is scheduled after five minutes while
		* the page stays open.
		*/
		const WORKBUDDY_UPDATE_CACHE_KEY = "dsh-workbuddy-connect:update-check";
		const WORKBUDDY_UPDATE_DISMISSED_KEY = "dsh-workbuddy-connect:update-dismissed";
		/** Retry transient update-check failures while the page remains open. */
		const WORKBUDDY_UPDATE_RECHECK_MS = 3e5;
		/** The reminder's own fetch deadline, independent of the host's upstream one. */
		const ROUTE_TIMEOUT_MS = 3e4;
		function storage() {
			try {
				return typeof localStorage === "undefined" ? void 0 : localStorage;
			} catch {
				return;
			}
		}
		function resultSnapshot(result, dismissedNotice) {
			return {
				status: result.status,
				currentVersion: result.currentVersion,
				...result.manifestVersion === void 0 ? {} : { manifestVersion: result.manifestVersion },
				...result.status === "up-to-date" || result.status === "update-available" ? { latestVersion: result.latestVersion } : {},
				...result.status === "update-available" ? {
					releaseUrl: result.releaseUrl,
					releases: result.releases,
					...result.versionsBehind === void 0 ? {} : { versionsBehind: result.versionsBehind }
				} : {},
				...dismissedNotice === void 0 ? {} : { dismissedNotice }
			};
		}
		/** Observable browser state behind the bottom-right reminder. */
		var WorkBuddyUpdateStore = class {
			currentVersion;
			snapshot;
			listeners = /* @__PURE__ */ new Set();
			request;
			disposed = false;
			recheckTimer;
			constructor(currentVersion) {
				this.currentVersion = currentVersion;
				this.snapshot = {
					status: "idle",
					currentVersion
				};
			}
			getSnapshot = () => this.snapshot;
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			setSnapshot(next) {
				if (this.disposed) return;
				this.snapshot = next;
				for (const listener of this.listeners) listener();
			}
			dismissedNotice() {
				try {
					const value = storage()?.getItem(WORKBUDDY_UPDATE_DISMISSED_KEY);
					return value === null || value === "" ? void 0 : value;
				} catch {
					return;
				}
			}
			readCached() {
				try {
					const raw = storage()?.getItem(WORKBUDDY_UPDATE_CACHE_KEY);
					if (raw === null || raw === void 0) return void 0;
					const cached = JSON.parse(raw);
					if (!Number.isSafeInteger(cached.checkedAt) || cached.checkedAt > Date.now() || Date.now() - cached.checkedAt > 6048e5) return void 0;
					const result = parseWorkBuddyUpdateResult(cached.result);
					if (result === void 0 || result.status === "unavailable") return void 0;
					return {
						result,
						checkedAt: cached.checkedAt
					};
				} catch {
					return;
				}
			}
			writeCached(result, checkedAt) {
				try {
					if (result.status === "unavailable") storage()?.removeItem(WORKBUDDY_UPDATE_CACHE_KEY);
					else storage()?.setItem(WORKBUDDY_UPDATE_CACHE_KEY, JSON.stringify({
						checkedAt,
						result
					}));
				} catch {}
			}
			acceptResult(result) {
				if (this.disposed) return;
				const checkedAt = Date.now();
				this.writeCached(result, checkedAt);
				const next = resultSnapshot(result, this.dismissedNotice());
				if (result.status === "unavailable" && this.snapshot.latestVersion !== void 0) next.latestVersion = this.snapshot.latestVersion;
				this.setSnapshot({
					...next,
					checkedAt
				});
				if (result.status === "unavailable") this.recheckTimer = setTimeout(() => {
					this.refresh(true);
				}, WORKBUDDY_UPDATE_RECHECK_MS);
			}
			/** Reuse a result for a week; force bypasses the cache. */
			async refresh(force = false) {
				if (this.disposed || this.request !== void 0) return;
				clearTimeout(this.recheckTimer);
				this.recheckTimer = void 0;
				const controller = new AbortController();
				this.request = controller;
				const timer = setTimeout(() => {
					controller.abort(/* @__PURE__ */ new Error("update route timed out"));
				}, ROUTE_TIMEOUT_MS);
				this.setSnapshot({
					status: "checking",
					currentVersion: this.currentVersion,
					...this.snapshot.latestVersion === void 0 ? {} : { latestVersion: this.snapshot.latestVersion },
					...this.snapshot.manifestVersion === void 0 ? {} : { manifestVersion: this.snapshot.manifestVersion },
					...this.snapshot.dismissedNotice === void 0 ? {} : { dismissedNotice: this.snapshot.dismissedNotice }
				});
				try {
					if (!force) {
						const cached = this.readCached();
						if (cached !== void 0 && cached.result.currentVersion === this.currentVersion) {
							this.setSnapshot({
								...resultSnapshot(cached.result, this.dismissedNotice()),
								checkedAt: cached.checkedAt
							});
							return;
						}
					}
					const response = await fetch(WORKBUDDY_UPDATE_PATH, {
						method: "GET",
						headers: { accept: "application/json" },
						credentials: "same-origin",
						signal: controller.signal
					});
					const value = await response.json().catch(() => void 0);
					const result = response.ok ? parseWorkBuddyUpdateResult(value) : void 0;
					this.acceptResult(result ?? {
						status: "unavailable",
						currentVersion: this.currentVersion,
						reason: "registry-unavailable"
					});
				} catch {
					if (!this.disposed) this.acceptResult({
						status: "unavailable",
						currentVersion: this.currentVersion,
						reason: "registry-unavailable"
					});
				} finally {
					clearTimeout(timer);
					if (this.request === controller) this.request = void 0;
				}
			}
			dismiss(notice) {
				try {
					storage()?.setItem(WORKBUDDY_UPDATE_DISMISSED_KEY, notice);
				} catch {}
				this.setSnapshot({
					...this.snapshot,
					dismissedNotice: notice
				});
			}
			dispose() {
				this.disposed = true;
				clearTimeout(this.recheckTimer);
				this.request?.abort();
				this.request = void 0;
				this.listeners.clear();
			}
		};
		// src/client/WorkBuddyMessageCredit.tsx
		const feeds = /* @__PURE__ */ new Map();
		function subscribe(provider, sessionId, listener) {
			const key = `${provider}\0${sessionId}`;
			let feed = feeds.get(key);
			if (feed === void 0) {
				const listeners = /* @__PURE__ */ new Set();
				const refresh = async () => {
					const current = feeds.get(key);
					if (current === void 0 || current.inflight || typeof document !== "undefined" && document.hidden) return;
					current.inflight = true;
					const controller = new AbortController();
					current.controller = controller;
					try {
						const response = await fetch(`/plugins/dsh-workbuddy-connect/${provider === "workbuddy-ai" ? "ai/" : ""}credits?sessionId=${encodeURIComponent(sessionId)}`, {
							cache: "no-store",
							signal: controller.signal
						});
						if (!response.ok) throw new Error("credit observation unavailable");
						const snapshot = await response.json();
						if (snapshot.sessionId !== sessionId || typeof snapshot.credits !== "object" || snapshot.credits === null) throw new Error("invalid credit observation");
						const credits = Object.create(null);
						for (const [messageId, credit] of Object.entries(snapshot.credits)) if (Number.isFinite(credit) && credit >= 0) credits[messageId] = credit;
						const active = feeds.get(key);
						if (active === current && !controller.signal.aborted) active.snapshot = {
							sessionId,
							credits
						};
					} catch {
						if (!controller.signal.aborted) {
							const active = feeds.get(key);
							if (active === current) active.snapshot = void 0;
						}
					} finally {
						const active = feeds.get(key);
						if (active === current) {
							active.inflight = false;
							delete active.controller;
							for (const notify of listeners) notify();
						}
					}
				};
				const visibilityChanged = () => {
					const current = feeds.get(key);
					if (current === void 0) return;
					if (document.hidden) {
						window.clearInterval(current.timer);
						current.timer = 0;
						current.controller?.abort();
					} else if (current.timer === 0) {
						refresh();
						current.timer = window.setInterval(() => {
							refresh();
						}, 2e3);
					}
				};
				feed = {
					listeners,
					snapshot: void 0,
					timer: 0,
					inflight: false,
					cleanup: () => {
						if (typeof document !== "undefined") document.removeEventListener("visibilitychange", visibilityChanged);
					}
				};
				feeds.set(key, feed);
				if (typeof document !== "undefined") document.addEventListener("visibilitychange", visibilityChanged);
				if (typeof document === "undefined" || !document.hidden) {
					refresh();
					feed.timer = window.setInterval(() => {
						refresh();
					}, 2e3);
				}
			}
			feed.listeners.add(listener);
			return () => {
				const current = feeds.get(key);
				if (current === void 0) return;
				current.listeners.delete(listener);
				if (current.listeners.size === 0) {
					window.clearInterval(current.timer);
					current.controller?.abort();
					current.cleanup();
					feeds.delete(key);
				}
			};
		}
		/** Shows only the credit observed for this exact completed assistant message. */
		function WorkBuddyMessageCredit({ sessionId, messageId, provider, t }) {
			const [revision, setRevision] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				return subscribe(provider, sessionId, () => setRevision((value) => value + 1));
			}, [
				sessionId,
				messageId,
				provider
			]);
			const credit = feeds.get(`${provider}\0${sessionId}`)?.snapshot?.credits?.[messageId];
			if (credit === void 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "wb-message-credit",
				title: t("observedCreditTitle"),
				children: t("observedCredit").replace("{credit}", String(credit))
			});
		}
		// src/version.ts
		const WORKBUDDY_CONNECT_VERSION = "0.1.35";
		// src/client/WorkBuddyConfigPage.tsx
		/**
		* The cards' list; the page supplies no other chrome. A semantic `<ul>` —
		* each card below is an `<li>` — with the user-agent list defaults cleared so
		* only the column/gap rhythm remains, keeping the layout identical to the
		* flex column it replaced while giving the page real list semantics.
		*/
		const pageStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 12,
			listStyle: "none",
			margin: 0,
			padding: 0
		};
		/**
		* Render the bundle's configuration: one status card per WorkBuddy variant.
		*
		* Both variants share one page. DSH 0.1.6 replaced the settings section's
		* keyed `settings.plugin.item` slot — dispatched once per served settings
		* namespace, which is why the two variants used to be two cards — with the
		* Plugins page's `plugins.bundle.config`, keyed by the bundle's package name.
		* A bundle therefore carries exactly one configuration entry, so the cards are
		* stacked here instead of being dispatched separately. (The 0.1.5 settings tab
		* and its two dispatched cards still exist on 0.1.5 hosts; this page only
		* mounts where the Plugins page declares its slot.)
		*/
		function WorkBuddyConfigPage({ view, t }) {
			if (view === "summary") return t("intro");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				style: pageStyle,
				children: CARD_VARIANTS.map((variant) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkBuddyPluginCard, {
					t,
					variant
				}, variant.id))
			});
		}
		// src/client/toolkit-locales.ts
		/** Additional copy merged into the existing settings.workbuddy namespace. */
		const toolkitEn = {
			toolkitTitle: "Accounts and optional features",
			toolkitIntro: "Saved accounts and feature choices are separate for each product and account. New features start off.",
			toolkitLoading: "Reading saved accounts and settings…",
			toolkitPending: "Saving and reading back the latest state…",
			toolkitRefresh: "Refresh",
			toolkitReadOnly: "Showing the last successful read. Controls are read-only until refresh succeeds.",
			toolkitFailure: "The operation could not be completed. The latest state has been read again.",
			toolkitLoadFailure: "Accounts and settings are unavailable. Refresh to try again.",
			toolkitUncertain: "The result could not be confirmed. Check the latest state before repeating the action.",
			toolkitStale: "The account or settings changed. The latest state is shown; review it before trying again.",
			toolkitSaved: "The latest state is shown below.",
			toolkitUnavailable: "Currently unavailable",
			toolkitAccounts: "Saved accounts",
			toolkitSaveAccount: "Save current account",
			toolkitFollowDesktop: "Follow desktop sign-in",
			toolkitFollowing: "Primary account follows desktop sign-in",
			toolkitUsingSaved: "Primary account is selected from saved accounts",
			toolkitEmptyAccounts: "No saved accounts yet. Sign in to the desktop app, then save the current account here.",
			toolkitAccountName: "Saved account {number}",
			toolkitSelected: "Selected primary",
			toolkitExpiry: "Saved sign-in valid until {time}",
			toolkitExpiryUnknown: "Sign-in expiry is unknown",
			toolkitUse: "Select as primary",
			toolkitUseLabel: "Select {name} as primary",
			toolkitRemove: "Remove",
			toolkitRemoveLabel: "Remove {name}",
			toolkitRename: "Save name",
			toolkitNameLabel: "Name for {name}",
			toolkitSelectedRemove: "Switch to another account or follow desktop sign-in before removing this account.",
			toolkitManualCheckin: "Check in",
			toolkitCheckinLabel: "Check in {name}",
			toolkitCheckinHint: "Each check-in is an explicit action for that saved account. It does not switch the account in use.",
			toolkitCheckinSucceeded: "Check-in confirmed",
			toolkitCheckinAlready: "Already checked in today",
			toolkitCheckinIneligible: "Daily check-in is not available for this account.",
			toolkitCheckinFailed: "Check-in did not complete",
			toolkitCheckinUnknown: "Check-in result needs confirmation. Do not repeat an uncertain claim.",
			toolkitCheckinCredits: "Confirmed reward: {credits} credits",
			toolkitFeatures: "Optional features",
			toolkitNeedsAccount: "Save the current account before choosing its optional features.",
			toolkitCosts: "Image, video and CodeBuddy calls can consume credits. Enabling a feature does not start a call; each call still needs your approval.",
			toolkitImages: "Image generation and editing",
			toolkitVideos: "Video generation",
			toolkitContext: "Context rescue",
			toolkitContextHint: "Export the original conversation first. Preview with /workbuddy-rescue preview, then explicitly apply to the same idle conversation. A failed message is never resent.",
			toolkitCli: "CodeBuddy review",
			toolkitCliHint: "Only file reading and search are available, under CodeBuddy’s normal permissions. Extra permission requests are never answered automatically. Uses CodeBuddy’s own signed-in account and may consume its credits.",
			toolkitCliConfigureFirst: "Save a workspace, model and reasoning level before enabling CodeBuddy.",
			toolkitCliConfiguration: "CodeBuddy configuration",
			toolkitWorkspace: "Workspace folder",
			toolkitModel: "Model ID",
			toolkitEffort: "Reasoning level",
			toolkitChooseEffort: "Choose a reasoning level",
			toolkitTimeout: "Time limit (seconds)",
			toolkitTurns: "Maximum turns",
			toolkitSaveCli: "Save CodeBuddy configuration",
			toolkitAutomation: "Optional automation",
			toolkitMembers: "Accounts permitted for automation",
			toolkitMembersHint: "Choose each account explicitly. Saving an account does not add it to this list.",
			toolkitRotate: "Switch after confirmed credit exhaustion",
			toolkitRotateHint: "Use only the selected accounts for the next new request after confirmed credit exhaustion. The failed conversation is not replayed.",
			toolkitRotationLimit: "Maximum switches",
			toolkitAutoCheckin: "Automatic daily check-in",
			toolkitAutoCheckinHint: "Only the selected accounts participate. Uncertain claims are kept for confirmation and are not repeatedly submitted.",
			toolkitChooseMembers: "Choose at least one saved account first.",
			toolkitDecisionRotated: "A selected backup account is used for new requests.",
			toolkitDecisionStopped: "Automatic switching has stopped; review the selected accounts.",
			toolkitDecisionPending: "The next new request will try another permitted account. The failed message will not be resent.",
			toolkitServingAccount: "Request account: {name}",
			toolkitPrimaryAccount: "Current primary account",
			toolkitUnknownAccount: "Account identity unavailable",
			toolkitRefreshCredits: "Refresh credits",
			toolkitRefreshCreditsLabel: "Refresh credits for {name}",
			toolkitRefreshAllCredits: "Refresh all account credits",
			toolkitCreditsHint: "Credits are cached. Use these buttons to query saved accounts without selecting them. Reading this panel does not query account credits.",
			toolkitCreditsUnknown: "Credits unknown",
			toolkitCreditsUnlimited: "Unlimited",
			toolkitCreditsTotal: "Available: {credits} credits",
			toolkitCredits24h: "Expiring within 24 hours: {credits} credits",
			toolkitCredits7d: "Expiring within 7 days: {credits} credits",
			toolkitCreditExpiryUnknown: "Expiry information unavailable",
			toolkitCreditsRefreshed: "Last successful credit refresh: {time}",
			toolkitCreditsError: "Credit refresh failed; previous values and time are retained",
			toolkitUnknownTime: "Unknown",
			toolkitCheckinAutomatic: "Automatic check-in",
			toolkitCheckinManual: "Manual check-in",
			toolkitCheckinDisabled: "Automatic check-in is off",
			toolkitCheckinDayUnavailable: "Server day unavailable; no check-in submitted",
			toolkitCheckinAdmitted: "Already admitted; no additional check-in submitted",
			toolkitUsageTitle: "Observed usage",
			toolkitUsageCoverage: "Only completed requests observed through this plugin are counted. This is not the official billing total; other clients, tools and earlier activity may be missing. Missing credits remain unknown.",
			toolkitUsageUnavailable: "Usage history is unavailable. No total can be confirmed.",
			toolkitUsagePeriod: "Usage period",
			toolkitUsageDays: "Last {days} day(s) · rolling UTC window",
			toolkitUsageTotals: "{requests} requests · {credits} observed credits · {unknown} unknown-credit requests",
			toolkitUsageLimits: "Retained for {days} days, up to {records} records and {mib} MiB. Recent details show at most 100 retained requests, across all periods.",
			toolkitUsageRange: "Oldest retained request: {from} · Summary as of: {to}",
			toolkitUsageTruncated: "History has been truncated by retention or storage limits; totals may be incomplete.",
			toolkitUsageInvalid: "Stored history is invalid. Earlier records could not be read; shown observations are incomplete.",
			toolkitUsageStorageError: "History storage is unavailable. Shown observations may not survive restart; totals may be incomplete.",
			toolkitUsagePending: "History persistence is pending. Shown observations are not yet confirmed on disk.",
			toolkitUsageAccounts: "By account · selected period",
			toolkitUsageModels: "By model · selected period ({count})",
			toolkitUsageEmpty: "No retained requests in this view.",
			toolkitUsageRecent: "Recent retained requests ({count}, maximum 100)",
			toolkitObservedCredits: "Observed: {credits} credits",
			toolkitUsageResponse: "Response: {id}"
		};
		const toolkitZh = {
			toolkitTitle: "账号与扩展能力",
			toolkitIntro: "两个产品、不同账号分别保存账号与功能选择。新增功能默认关闭。",
			toolkitLoading: "正在读取已保存账号与设置…",
			toolkitPending: "正在保存并读取最新状态…",
			toolkitRefresh: "刷新",
			toolkitReadOnly: "当前显示上次成功读取的数据。刷新成功前，所有操作均已锁定。",
			toolkitFailure: "操作未完成，已重新读取最新状态。",
			toolkitLoadFailure: "暂时无法读取账号与设置，请刷新重试。",
			toolkitUncertain: "暂时无法确认操作结果，请先核对最新状态，再决定是否重试。",
			toolkitStale: "账号或设置已发生变化，现已显示最新状态，请核对后再操作。",
			toolkitSaved: "已读取最新状态，结果见下方。",
			toolkitUnavailable: "当前无法使用",
			toolkitAccounts: "已保存账号",
			toolkitSaveAccount: "保存当前账号",
			toolkitFollowDesktop: "跟随桌面登录",
			toolkitFollowing: "主账号跟随桌面登录",
			toolkitUsingSaved: "主账号为手动选定的已保存账号",
			toolkitEmptyAccounts: "尚未保存账号。请先在桌面端登录，再在此保存当前账号。",
			toolkitAccountName: "已保存账号 {number}",
			toolkitSelected: "手动选定的主账号",
			toolkitExpiry: "已保存登录状态的有效期至 {time}",
			toolkitExpiryUnknown: "登录状态的有效期未知",
			toolkitUse: "选为主账号",
			toolkitUseLabel: "将 {name} 设为主账号",
			toolkitRemove: "移除",
			toolkitRemoveLabel: "移除 {name}",
			toolkitRename: "保存名称",
			toolkitNameLabel: "{name} 的名称",
			toolkitSelectedRemove: "请先切换至其他账号，或恢复跟随桌面登录，再移除此账号。",
			toolkitManualCheckin: "签到",
			toolkitCheckinLabel: "为 {name} 签到",
			toolkitCheckinHint: "每次点击仅为对应的已保存账号签到，不会切换当前使用的账号。",
			toolkitCheckinSucceeded: "签到结果已确认",
			toolkitCheckinAlready: "今日已签到",
			toolkitCheckinIneligible: "当前账号不适用每日签到。",
			toolkitCheckinFailed: "签到未完成",
			toolkitCheckinUnknown: "签到结果待确认，请勿重复提交结果不明的签到。",
			toolkitCheckinCredits: "已确认奖励：{credits} 积分",
			toolkitFeatures: "扩展能力",
			toolkitNeedsAccount: "请先保存当前账号，再为该账号选择扩展能力。",
			toolkitCosts: "图片、视频和 CodeBuddy 调用可能消耗积分。开启开关不会发起调用，每次调用仍需你确认。",
			toolkitImages: "图片生成与编辑",
			toolkitVideos: "视频生成",
			toolkitContext: "上下文救援",
			toolkitContextHint: "先导出原始对话。使用 /workbuddy-rescue preview 预览，再明确确认压缩同一空闲对话；不会重发失败消息。",
			toolkitCli: "CodeBuddy 审阅",
			toolkitCliHint: "仅开放文件读取与搜索，沿用 CodeBuddy 自身的权限检查。需要额外授权时不会代为批准。使用 CodeBuddy 自身的登录账号，可能消耗该账号积分。",
			toolkitCliConfigureFirst: "请先保存工作目录、模型和推理等级，再开启 CodeBuddy。",
			toolkitCliConfiguration: "CodeBuddy 设置",
			toolkitWorkspace: "工作目录",
			toolkitModel: "模型 ID",
			toolkitEffort: "推理等级",
			toolkitChooseEffort: "请选择推理等级",
			toolkitTimeout: "时间上限（秒）",
			toolkitTurns: "最多轮数",
			toolkitSaveCli: "保存 CodeBuddy 设置",
			toolkitAutomation: "可选自动化",
			toolkitMembers: "允许参与自动化的账号",
			toolkitMembersHint: "请逐个选择账号；保存账号不会自动将其加入此列表。",
			toolkitRotate: "积分明确不足后切换账号",
			toolkitRotateHint: "仅在明确积分不足后，为下一条新请求换用下方选定的账号，不重发失败对话。",
			toolkitRotationLimit: "最多切换次数",
			toolkitAutoCheckin: "每日自动签到",
			toolkitAutoCheckinHint: "仅为下方选定的账号执行；结果不明的签到会保留待确认，不会反复提交。",
			toolkitChooseMembers: "请先选择至少一个已保存账号。",
			toolkitDecisionRotated: "后续新请求正在使用选定的备用账号。",
			toolkitDecisionStopped: "自动切换已停止，请核对选定账号。",
			toolkitDecisionPending: "下一条新请求将尝试换用其他允许的账号，不会重发失败消息。",
			toolkitServingAccount: "请求所用账号：{name}",
			toolkitPrimaryAccount: "当前主账号",
			toolkitUnknownAccount: "暂时无法确认账号",
			toolkitRefreshCredits: "刷新积分",
			toolkitRefreshCreditsLabel: "刷新 {name} 的积分",
			toolkitRefreshAllCredits: "刷新全部账号积分",
			toolkitCreditsHint: "积分为缓存数据。点击按钮可查询对应已保存账号，无需切换主账号；读取本面板不会查询账号积分。",
			toolkitCreditsUnknown: "积分未知",
			toolkitCreditsUnlimited: "不限额",
			toolkitCreditsTotal: "可用积分：{credits}",
			toolkitCredits24h: "24 小时内到期：{credits} 积分",
			toolkitCredits7d: "7 天内到期：{credits} 积分",
			toolkitCreditExpiryUnknown: "暂未提供可用的积分到期信息",
			toolkitCreditsRefreshed: "上次成功刷新积分：{time}",
			toolkitCreditsError: "积分刷新失败，保留上次成功的数据与时间",
			toolkitUnknownTime: "未知",
			toolkitCheckinAutomatic: "自动签到",
			toolkitCheckinManual: "手动签到",
			toolkitCheckinDisabled: "自动签到已关闭",
			toolkitCheckinDayUnavailable: "未取得服务端日期，未提交签到",
			toolkitCheckinAdmitted: "此前已受理，本次未再次提交签到",
			toolkitUsageTitle: "已观察用量",
			toolkitUsageCoverage: "仅统计本插件观察到的已完成请求，并非官方账单总量；其他客户端、工具及更早的活动可能未计入。未取得积分的请求仍标为未知。",
			toolkitUsageUnavailable: "暂时无法读取用量记录，无法确认总量。",
			toolkitUsagePeriod: "统计时段",
			toolkitUsageDays: "最近 {days} 天 · UTC 滚动窗口",
			toolkitUsageTotals: "{requests} 次请求 · 已知消耗 {credits} 积分 · {unknown} 次积分未知",
			toolkitUsageLimits: "保留 {days} 天，最多 {records} 条、{mib} MiB。近期明细最多显示 100 条保留记录，涵盖所有时段。",
			toolkitUsageRange: "最早保留请求：{from} · 统计截至：{to}",
			toolkitUsageTruncated: "历史已按保留期或容量限制截断，统计可能不完整。",
			toolkitUsageInvalid: "历史文件无效，无法读取早期记录；当前显示的观察结果不完整。",
			toolkitUsageStorageError: "用量存储不可用，当前显示的观察结果可能无法保留至下次启动，统计可能不完整。",
			toolkitUsagePending: "用量记录正在等待写入，当前观察结果尚未确认落盘。",
			toolkitUsageAccounts: "按账号 · 当前时段",
			toolkitUsageModels: "按模型 · 当前时段（{count}）",
			toolkitUsageEmpty: "当前视图没有保留的请求记录。",
			toolkitUsageRecent: "近期保留请求（{count} 条，最多 100 条）",
			toolkitObservedCredits: "已观察消耗：{credits} 积分",
			toolkitUsageResponse: "响应：{id}"
		};
		// src/client/locales.ts
		/** Plugin-card copy registered under the settings.workbuddy locale namespace. */
		const en = {
			...toolkitEn,
			availabilityBusy: "Last request: model busy",
			availabilityQueue: "Last request: queued",
			availabilityQueueFull: "Last request: queue full",
			availabilityQueueLimit: "Last request: queue limit reached",
			observedAt: "Observed {time}",
			retryAt: "Upstream retry time: {time}",
			promotionObserved: "Upstream activity · {state}",
			promotionActive: "active",
			promotionInactive: "outside its time window",
			promotionExpired: "ended",
			promotionUnknown: "unverified",
			promotionSource: "Source {source}; updated {time}",
			promotionProduct: "product configuration",
			promotionConsole: "model catalog",
			title: "DSH WorkBuddy Connect (China)",
			intro: "Use the models in the WorkBuddy desktop app (China edition) directly in DSH — zero configuration, ready out of the box.",
			titleAI: "DSH WorkBuddy AI Connect (International)",
			introAI: "Use the models in the WorkBuddy AI international desktop app directly in DSH — zero configuration, ready out of the box.",
			expand: "Expand",
			collapse: "Collapse",
			loading: "Loading account…",
			signedOut: "Not signed in",
			signedOutHint: "Sign in once in the WorkBuddy desktop app (China edition); this plugin follows that sign-in automatically.",
			signedOutHintAI: "Sign in once in the WorkBuddy AI desktop app; this plugin follows that sign-in automatically.",
			signedInAs: "Signed in as {nickname}",
			accessTokenExpires: "Access token expires {time} (refresh is automatic)",
			creditsHeading: "Remaining credit",
			tabStatus: "Status",
			tabContext: "Context window",
			tabDetails: "Credit details",
			creditsDetailHeading: "By package",
			creditsTotal: "Total: {total}",
			creditsTotalUnlimited: "Total: Unlimited",
			unlimitedQuota: "Unlimited",
			composerCredit: "{prefix}{total} credits",
			composerCreditRefresh: "Refresh credit balance",
			observedCredit: "{credit} credits",
			observedCreditTitle: "Observed upstream cost for this message; held in memory only and best-effort.",
			packageEnterprise: "Enterprise quota",
			cycleResetAt: "Resets {time}",
			expiryWarningSoon: "{total} credit expires within 24 hours ({packages} packages)",
			expiryWarningWeek: "{total} credit expires within 7 days ({packages} packages)",
			expiryExpiresAt: "Earliest: {time}",
			percentRemaining: "{percent}% remaining",
			percentUnknown: "Remaining share unknown",
			exactRemaining: "{remain} / {size} remaining",
			creditPackageUnknownSize: "{remain} remaining",
			creditsError: "Credit unavailable: {message}",
			refresh: "Refresh",
			refreshing: "Refreshing…",
			refreshModels: "Refresh model list",
			refreshingModels: "Refreshing models…",
			catalogLive: "Model list updated {time}",
			catalogSaved: "Showing the saved model list from {time}",
			catalogFallback: "Showing the built-in model list (not yet updated from WorkBuddy)",
			catalogError: "Last update failed: {message}",
			catalogAppVersion: "App version {version}",
			requestFailed: "Request failed",
			statusRefreshFailed: "Refresh failed: {message} — showing the last known state",
			statusResponseInvalid: "WorkBuddy returned an unreadable status reply",
			accountHeading: "Account",
			modelsHeading: "Model offers",
			contextHeading: "Context window",
			contextTiersUnavailable: "Alternative context tiers are unavailable; showing the current budget.",
			modelDefaultEffort: "Default reasoning level",
			modelDefaultAutomatic: "Upstream / host default",
			contextUpTo: "up to {size}",
			contextDefault: "default {size}",
			contextUnknown: "no declared context window",
			useMaximumContextWindow: "Use the largest declared context window",
			useMaximumContextWindowHint: "Applies to WorkBuddy AI models that offer a larger window.",
			visibilityIntro: "Uncheck a model to hide it from the model picker. Saved per signed-in account; chats already using a hidden model keep working.",
			visibilityStaleAccount: "The signed-in account changed — this change was not saved.",
			freeModel: "Free",
			badgeLimitedFree: "Limited-time free",
			badgeNightDiscount: "Night discount",
			badgeFreeNow: "Free now",
			badgeExclusiveFree: "Exclusive free",
			badgeNightFree: "Free at night",
			rate: "{rate} credits per message",
			rateUnknown: "Price unavailable — refresh to update",
			probeLabel: "Reasoning levels",
			probeTooltipIdle: "Detect the reasoning levels {model} accepts",
			probeTooltipVerified: "Accepted levels: {levels} · click to detect again",
			probeTooltipNotValidating: "This model accepts any effort value, so the probe cannot tell the levels apart · click to re-probe",
			probeTooltipRetry: "Detection did not complete · click to retry",
			probeBubbleBody: "Send test requests to confirm the available reasoning levels. May consume a small amount of credit.",
			probeConfirmAction: "Confirm",
			probeNoteVerified: "Detected: {levels}",
			probeNoteNotValidating: "Could not probe the levels: the upstream does not validate the effort parameter — that is not the same as no level being supported",
			probeNoteUnknown: "Detection did not complete",
			probeNoteDismiss: "Got it",
			probeHeading: "Reasoning effort detection",
			probeResultNoLevels: "No tested levels were accepted.",
			probeIntro: "Some models reason but declare no selectable effort levels. Detecting which levels a model accepts sends a few real requests that may consume credit.",
			probeConsentHint: "Each detection sends test requests to one model to confirm its available reasoning levels, and may consume a small amount of credit.",
			probeStart: "Detect",
			probeRedetect: "Detect again",
			probeRunning: "Detecting {model}…",
			probeRunningGeneric: "Detecting…",
			probeClear: "Clear detected results",
			probeCandidates: "Detectable models: {count}",
			probeConfirmBody: "Send test requests to {model} to confirm its available reasoning levels. May consume a small amount of credit.",
			cancel: "Cancel",
			probeResultVerified: "Verified levels: {levels}",
			probeResultNotValidating: "Upstream ignores the effort parameter",
			probeDeclaredSuffix: " (catalogue declares {levels})",
			probeResultUnknown: "Detection did not complete",
			probeResultAt: "Detected {time}",
			probeResultEmpty: "No detectable models right now.",
			probeFailed: "Detection failed: {message}",
			assistantHeading: "Let an Agent sort this out",
			assistantIntro: "Send the request below to your Agent; it will check the app location and the launch configuration for you.",
			assistantCopy: "Copy for Agent",
			assistantCopied: "Copied",
			assistantCopyFailed: "Copy failed — select the text above and copy it manually",
			assistantAfter: "When your Agent is done, come back and check again. If the DSH launch environment was changed, restart DSH first as instructed.",
			assistantRecheck: "Done — check again",
			assistantRechecking: "Checking…",
			assistantPrompt: "DSH's dsh-workbuddy-connect-community cannot use my {appName}: {failureSummary}. Please check the actual installation location and any existing path configuration, help the plugin use it correctly, and verify recovery. If the DSH launch environment must be changed or DSH restarted, give me clear steps; do not only set an environment variable temporarily in the current shell.",
			assistNotFound: "no usable decryption program was found",
			assistAmbiguous: "more than one WorkBuddy copy was found and none could be chosen safely",
			assistIncomplete: "the automatic search could not be completed",
			assistPathInvalid: "the configured program path is not usable",
			assistUnavailableCN: "no decryption program is configured for this platform",
			assistUnavailableAI: "no decryption program is configured for WorkBuddy AI",
			updateNoticeLabel: "WorkBuddy Connect update",
			newVersionAvailable: "New version available: {version}",
			versionSummary: "Current {current} · Latest {latest}",
			manifestVersionDrift: "The loaded build is {build}, but this install's package.json says {manifest}. Reinstall or rebuild, then fully quit and restart DSH.",
			versionsBehind: "{count} release(s) behind",
			versionsBehindUnknown: "release gap unavailable",
			releasesHeading: "What changed",
			releaseListUnavailable: "The per-release summary is unavailable right now; see the release page for details.",
			releaseNotesUnavailable: "Release notes for this version are unavailable.",
			copyForAgent: "Copy for agent",
			agentPromptCopied: "Copied",
			agentPromptCopyFailed: "Copy failed — select and copy the prompt manually.",
			recheckAfterUpgrade: "Re-check after upgrading",
			upgradeStillAvailable: "Upgrade not detected yet (still {version}). After upgrading, fully quit and restart DSH, then check again.",
			dismissUpdate: "Don't remind me again",
			openReleasePage: "Open release page",
			checkingForUpdates: "Checking…",
			updateCheckUnavailable: "Update information is unavailable right now. Check again later.",
			agentUpgradePrompt: "Please open {repository}, check its latest version, and install or update the plugin \"dsh-workbuddy-connect-community\" in my current DSH profile following the project README (the install command differs by profile). After upgrading, fully quit and restart DSH."
		};
		const zh = {
			...toolkitZh,
			availabilityBusy: "最近请求：模型繁忙",
			availabilityQueue: "最近请求：正在排队",
			availabilityQueueFull: "最近请求：队列已满",
			availabilityQueueLimit: "最近请求：达到排队上限",
			observedAt: "观测于 {time}",
			retryAt: "上游建议重试时间：{time}",
			promotionObserved: "上游活动 · {state}",
			promotionActive: "生效中",
			promotionInactive: "不在生效时段",
			promotionExpired: "已结束",
			promotionUnknown: "尚未核实",
			promotionSource: "来源：{source}；更新于 {time}",
			promotionProduct: "产品配置",
			promotionConsole: "模型目录",
			title: "DSH WorkBuddy Connect（国内版）",
			intro: "在 DSH 中直接使用 WorkBuddy 国内版桌面 App 包含的模型，开箱即用，无需额外配置。",
			titleAI: "DSH WorkBuddy AI Connect（国际版）",
			introAI: "在 DSH 中直接使用 WorkBuddy AI 国际版桌面 App 包含的模型，开箱即用，无需额外配置。",
			expand: "展开",
			collapse: "收起",
			loading: "正在读取账号…",
			signedOut: "未登录",
			signedOutHint: "在 WorkBuddy 国内版桌面 App 里登录一次即可，插件会自动跟随当前登录的账号。",
			signedOutHintAI: "在 WorkBuddy AI 国际版桌面 App 里登录一次即可，插件会自动跟随当前登录的账号。",
			signedInAs: "已登录：{nickname}",
			accessTokenExpires: "访问令牌 {time} 过期（自动续期）",
			creditsHeading: "剩余积分",
			tabStatus: "状态",
			tabContext: "上下文窗口",
			tabDetails: "积分详情",
			creditsDetailHeading: "按套餐",
			creditsTotal: "合计：{total}",
			creditsTotalUnlimited: "合计：不限额",
			unlimitedQuota: "不限额",
			composerCredit: "{prefix}{total}（积分）",
			composerCreditRefresh: "刷新积分",
			observedCredit: "{credit} 积分",
			observedCreditTitle: "本条消息观察到的上游消耗；仅保存在内存中，尽力记录。",
			packageEnterprise: "企业额度",
			cycleResetAt: "重置时间：{time}",
			expiryWarningSoon: "有 {total} 积分将在 24 小时内过期（{packages} 个套餐）",
			expiryWarningWeek: "有 {total} 积分将在 7 天内过期（{packages} 个套餐）",
			expiryExpiresAt: "最早到期：{time}",
			percentRemaining: "剩余 {percent}%",
			percentUnknown: "剩余占比未知",
			exactRemaining: "剩余 {remain} / {size}",
			creditPackageUnknownSize: "剩余 {remain}",
			creditsError: "积分查询失败：{message}",
			refresh: "刷新",
			refreshing: "正在刷新…",
			refreshModels: "刷新模型列表",
			refreshingModels: "正在刷新模型…",
			catalogLive: "模型列表更新于 {time}",
			catalogSaved: "当前显示已保存的模型列表，更新于 {time}",
			catalogFallback: "当前显示内置模型列表（尚未从 WorkBuddy 更新）",
			catalogError: "上次更新失败：{message}",
			catalogAppVersion: "App 版本 {version}",
			requestFailed: "请求失败",
			statusRefreshFailed: "刷新失败：{message} — 当前显示的是上次成功获取的状态",
			statusResponseInvalid: "WorkBuddy 返回的状态数据无法识别",
			accountHeading: "账号",
			modelsHeading: "模型优惠",
			contextHeading: "上下文窗口",
			contextTiersUnavailable: "可选窗口档位暂不可用；当前显示的是已记录的上下文预算。",
			modelDefaultEffort: "默认推理档位",
			modelDefaultAutomatic: "上游 / 宿主默认",
			contextUpTo: "最高 {size}",
			contextDefault: "默认 {size}",
			contextUnknown: "未声明上下文窗口",
			useMaximumContextWindow: "使用上游声明的最大上下文窗口",
			useMaximumContextWindowHint: "仅作用于 WorkBuddy AI 中声明了更大窗口的模型。",
			visibilityIntro: "取消勾选即可在模型选择器中隐藏该模型；按当前登录账号分别保存，已在用该模型的会话不受影响。",
			visibilityStaleAccount: "登录账号已切换——本次修改未保存。",
			freeModel: "免费",
			badgeLimitedFree: "限时免费",
			badgeNightDiscount: "夜间折扣",
			badgeFreeNow: "限时免费",
			badgeExclusiveFree: "独家限免",
			badgeNightFree: "夜间免费",
			rate: "{rate} 积分/次",
			rateUnknown: "价格未知 — 刷新后更新",
			probeLabel: "推理等级",
			probeTooltipIdle: "检测 {model} 可用的推理档位",
			probeTooltipVerified: "已接受：{levels} · 点击可重新检测",
			probeTooltipNotValidating: "该模型接受任意档位参数，探测无法区分可用档位 · 点击可重新检测",
			probeTooltipRetry: "检测未完成 · 点击重试",
			probeBubbleBody: "发送探测请求以确认可用推理档位。可能消耗少量积分。",
			probeConfirmAction: "确认检测",
			probeNoteVerified: "已检测：{levels}",
			probeNoteNotValidating: "无法探测档位：上游不校验该参数 —— 这不等于该档位不被支持",
			probeNoteUnknown: "检测未完成",
			probeNoteDismiss: "知道了",
			probeHeading: "推理档位检测",
			probeResultNoLevels: "本次测试的档位均未被接受。",
			probeIntro: "部分模型具备思考能力，但没有声明可选档位。检测会发送少量真实请求，可能消耗积分。",
			probeConsentHint: "每次检测会向该模型发送探测请求，以确认可用推理档位，可能消耗少量积分。",
			probeStart: "开始检测",
			probeRedetect: "重新检测",
			probeRunning: "正在检测 {model}…",
			probeRunningGeneric: "正在检测…",
			probeClear: "清除已探测结果",
			probeCandidates: "可检测模型：{count} 个",
			probeConfirmBody: "向 {model} 发送探测请求，以确认可用推理档位。可能消耗少量积分。",
			cancel: "取消",
			probeResultVerified: "已验证接受的档位：{levels}",
			probeResultNotValidating: "上游不校验档位参数",
			probeDeclaredSuffix: "（目录声明 {levels}）",
			probeResultUnknown: "检测未完成",
			probeResultAt: "检测于 {time}",
			probeResultEmpty: "当前没有可检测的模型。",
			probeFailed: "检测失败：{message}",
			assistantHeading: "让 Agent 帮你处理",
			assistantIntro: "把下面这段请求发给你的 Agent，它会协助检查应用位置和启动配置。",
			assistantCopy: "复制给 Agent",
			assistantCopied: "已复制",
			assistantCopyFailed: "复制失败，请手动选择上方文字复制",
			assistantAfter: "Agent 处理完成后，回到这里重新检查；如果修改了 DSH 的启动环境，请先按指引重启 DSH。",
			assistantRecheck: "已处理，重新检查",
			assistantRechecking: "正在检查…",
			assistantPrompt: "DSH 的 dsh-workbuddy-connect-community 无法使用我的 {appName}：{failureSummary}。请帮我检查实际安装位置和已有路径配置，让插件能正确使用它，并验证恢复结果；如果需要修改 DSH 的启动环境或重启，请给我明确的操作步骤，不要只在当前 shell 临时设置环境变量。",
			assistNotFound: "没有找到可用的解密程序",
			assistAmbiguous: "找到了多个 WorkBuddy 副本，无法安全自动选择",
			assistIncomplete: "自动定位未能完成",
			assistPathInvalid: "指定的程序路径不可用",
			assistUnavailableCN: "当前平台尚未配置解密程序",
			assistUnavailableAI: "尚未配置 WorkBuddy AI 的解密程序",
			updateNoticeLabel: "WorkBuddy Connect 更新",
			newVersionAvailable: "发现新版本：{version}",
			versionSummary: "当前 {current} · 最新 {latest}",
			manifestVersionDrift: "当前加载的构建是 {build}，但安装目录的 package.json 写的是 {manifest}。请重新安装或重新构建，然后完全退出并重启 DSH。",
			versionsBehind: "落后 {count} 个版本",
			versionsBehindUnknown: "版本差距暂时不可知",
			releasesHeading: "更新内容",
			releaseListUnavailable: "各版本的更新说明暂时不可用，请到 Release 页面查看。",
			releaseNotesUnavailable: "该版本的发布说明不可用。",
			copyForAgent: "复制给 Agent",
			agentPromptCopied: "已复制",
			agentPromptCopyFailed: "复制失败，请手动选中复制。",
			recheckAfterUpgrade: "升级完成后，重新检查",
			upgradeStillAvailable: "暂未检测到升级（仍是 {version}）。升级后请完全退出并重启 DSH 再检查。",
			dismissUpdate: "不再提醒",
			openReleasePage: "打开 Release 页面",
			checkingForUpdates: "检查中…",
			updateCheckUnavailable: "暂时无法获取更新信息，请稍后再试。",
			agentUpgradePrompt: "请打开 {repository}，查看最新版本，并按项目 README 把插件 dsh-workbuddy-connect-community 安装或更新到我当前使用的 DSH profile（不同 profile 的安装命令不同）。升级完成后请完全退出并重启 DSH。"
		};
		// src/client/index.tsx
		/** Stable browser-plugin name. */
		const name = "dsh-workbuddy-connect-community-client";
		/**
		* The bundle's package name, which is also this half's configuration key.
		*
		* The Plugins page dispatches `plugins.bundle.config` by the bundle's package
		* name, so the key has to spell exactly what the profile installs.
		*/
		const BUNDLE_NAME = "dsh-workbuddy-connect-community";
		/**
		* Client services required by this browser half.
		*
		* DSH 0.1.2 removed `@deepseek-ai/dsh-client-runtime` (the package that used to
		* hold the browser `ClientContext` alias and the `slots` service), so the
		* services come from narrower packages: the `slots` registry lives in
		* `@deepseek-ai/dsh-client-ui-renderer` and `locale` in
		* `@deepseek-ai/dsh-client-locale`. Neither slot owner is named here on
		* purpose: `settings.plugin.item`'s declarer (`…-ui-settings-plugins`) is
		* absent from 0.1.6+ hosts and `plugins.bundle.config`'s declarer
		* (`…-ui-plugin-manager`) is absent from 0.1.5 hosts, and the seam choice is
		* made by slot-declaration lifetime, not by activation order — `ctx.slots.inject`
		* fires whenever the declaring package commits the slot, before or after this
		* fiber starts.
		*/
		const inject = [
			"slots",
			"locale",
			"remote",
			"remote.session"
		];
		/** Prefix every guarded client contribution's degradation logs with this. */
		const CLIENT_CONTRIBUTION_FAILED = "[dsh-workbuddy-connect-community] client contribution failed to load (host provider unaffected):";
		/** Disposer handed back when a deferred registration degraded: nothing to undo. */
		const NOOP_DISPOSER = () => {};
		/**
		* Run ONE browser-side contribution, degrading its failure to a `console.error`
		* instead of throwing into the DSH loader. Returns the contribution's own
		* value on success, or `undefined` when it degraded — the deferred slot
		* callbacks below substitute `NOOP_DISPOSER` for that, because the slot
		* runtime always expects a disposer back.
		*
		* Every contribution is guarded at BOTH boundaries where it can throw:
		*
		* 1. the eager `ctx.slots.inject(...)` / `ctx.inject(...)` call itself, which
		*    runs synchronously inside `apply()` — e.g. a slot-API shape break such as
		*    the rc.6→rc.7 `id`→`key` rename;
		* 2. the deferred callback, which the slot runtime invokes later — when the
		*    owner commits the slot's declaration, or when the injected services
		*    arrive — long after `apply()` has returned, where no enclosing try/catch
		*    could still catch it.
		*
		* The pair is what makes the contributions independent: a failure in one
		* settings seam, or in the probe control, leaves every other registration
		* intact. Guards are for THIS browser half only; the host half reports its own
		* errors through `ctx.logger`.
		*/
		function guardClientContribution(label, fn) {
			try {
				return fn();
			} catch (error) {
				console.error(`${CLIENT_CONTRIBUTION_FAILED} ${label}`, error);
				return;
			}
		}
		/**
		* Register the card copy and both settings-surface seams, one guarded
		* contribution at a time.
		*
		* A DSH slot-API breaking change degrades to a `console.error` per
		* contribution instead of throwing into the DSH loader and raising the red
		* "Failed to load plugins" banner; because each contribution carries its own
		* guard, one failing registration never takes the others with it (the old
		* settings cards survive a broken Plugins-page seam, and the probe control
		* survives either). The host provider keeps working throughout: the
		* `workbuddy` model channel is unaffected, and `dsh-workbuddy-connect-community status`
		* reports host health via the heartbeat file.
		*
		* The tests import this function directly (`tests/client-fallback.spec.ts`),
		* so its isolation semantics are pinned against the real entry — keep any
		* change to the guarded structure in sync with that spec.
		*/
		function apply(ctx) {
			const namespace = "settings.workbuddy";
			guardClientContribution("settings copy", () => {
				ctx.effect(() => ctx.locale.register(namespace, {
					zh,
					en
				}), "dsh-workbuddy-connect-community: settings copy");
			});
			const t = ctx.locale.bind(namespace);
			const updater = new WorkBuddyUpdateStore(WORKBUDDY_CONNECT_VERSION);
			guardClientContribution("update reminder lifecycle", () => {
				ctx.effect(() => {
					updater.refresh();
					return () => {
						updater.dispose();
					};
				}, "dsh-workbuddy-connect-community: update checker");
			});
			guardClientContribution("update reminder overlay", () => {
				ctx.slots.inject("shell.overlay", () => guardClientContribution("update reminder overlay", () => ctx.slots.register({
					name: "shell.overlay",
					id: "workbuddy-update",
					order: 40,
					locale: namespace,
					inject: () => ({
						t,
						updater
					})
				}, WorkBuddyUpdateOverlay)) ?? NOOP_DISPOSER);
			});
			for (const [index, variant] of CARD_VARIANTS.entries()) {
				const label = `settings.plugin.item card "${variant.id}"`;
				guardClientContribution(label, () => {
					ctx.slots.inject("settings.plugin.item", () => guardClientContribution(label, () => ctx.slots.register({
						name: "settings.plugin.item",
						key: variant.id,
						priority: 30 - index,
						inject: () => ({
							t,
							variant
						})
					}, WorkBuddyPluginCard)) ?? NOOP_DISPOSER);
				});
			}
			guardClientContribution("plugins.bundle.config page", () => {
				ctx.slots.inject("plugins.bundle.config", () => guardClientContribution("plugins.bundle.config page", () => ctx.slots.register({
					name: "plugins.bundle.config",
					key: "dsh-workbuddy-connect-community",
					locale: namespace
				}, WorkBuddyConfigPage)) ?? NOOP_DISPOSER);
			});
			guardClientContribution("conversation probe control", () => {
				ctx.inject(["modelDirectories"], (scope) => {
					guardClientContribution("conversation probe control", () => {
						scope.slots.inject("conversation.input.right", () => guardClientContribution("conversation probe control", () => scope.slots.register({
							name: "conversation.input.right",
							id: "workbuddy-probe",
							order: 10,
							inject: (sessionId) => ({
								directory: scope.modelDirectories.directoryFor(sessionId).store,
								t
							})
						}, WorkBuddyProbeControl)) ?? NOOP_DISPOSER);
					});
				});
			});
			for (const variant of CARD_VARIANTS) guardClientContribution(`message credit for ${variant.id}`, () => {
				ctx.slots.inject("conversation.chat.assistant-actions", () => guardClientContribution(`message credit for ${variant.id}`, () => ctx.slots.register({
					name: "conversation.chat.assistant-actions",
					id: `workbuddy-credit-${variant.id}`,
					order: 90,
					locale: namespace,
					inject: (sessionId) => ({
						sessionId,
						provider: variant.id,
						t
					})
				}, WorkBuddyMessageCredit)) ?? NOOP_DISPOSER);
			});
		}
		exports.BUNDLE_NAME = BUNDLE_NAME;
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
