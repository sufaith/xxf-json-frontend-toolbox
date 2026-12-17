"use client";

import { useEffect, useState } from "react";
import {
  calendar, countdown, daysSince, hour, hours, localMinute, parseForecast, parseStatus, periods, readTimers,
  type Forecast, type Period, type Timer, type Timers,
} from "@/lib/codex-reset";
import s from "./CodexResetTracker.module.css";

const storageKey = "xxf.codex.timers.v1";
type Display = { zh: boolean; now: number };
function date(time: number, zh: boolean) {
  return new Date(time).toLocaleString(zh ? "zh-CN" : "en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
}

function History({ data, zh }: { data: Forecast; zh: boolean }) {
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = new Date(data.updated);
    day.setDate(day.getDate() - 29 + i);
    return day.toDateString();
  });
  const recent = data.history.filter(time => days.includes(new Date(time).toDateString())).sort((a,b) => b-a);
  const active = new Set(recent.map(time => new Date(time).toDateString()));
  return <details className={s.history}>
    <summary>
      <span className={s.strip} aria-hidden="true">{days.map(day => <i key={day} className={active.has(day) ? s.mark : ""} />)}</span>
      <span className={s.row}>
        <span>{zh ? "近 30 天" : "Last 30 days"} · {recent.length} {zh ? "次全局重置或新增重置券" : "global or banked resets"}</span>
        <span>{zh ? "记录" : "History"} <b>＋</b></span>
      </span>
    </summary>
    <ul>{recent.map(time => <li key={time}>{date(time, zh)}</li>)}</ul>
  </details>;
}

function GlobalOutlook({ zh, now }: Display) {
  const [data, setData] = useState<Forecast>();
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let controller: AbortController | undefined;
    async function refresh() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      const timeout = setTimeout(() => request.abort(), 12000);
      setState("loading");
      try {
        const response = await fetch("https://codex-reset.com/api/forecast", {
          signal: request.signal, credentials: "omit", referrerPolicy: "no-referrer",
        });
        if (!response.ok) throw Error();
        const next = parseForecast(await response.json(), Date.now());
        if (request === controller) {
          setData(next);
          setState("ready");
        }
      } catch {
        if (request === controller) setState("error");
      } finally { clearTimeout(timeout); }
    }
    void refresh();
    const interval = setInterval(() => { if (!document.hidden) void refresh(); }, 5 * 60000);
    return () => { controller?.abort(); controller = undefined; clearInterval(interval); };
  }, [revision]);

  const stale = data && now - data.updated > hour;
  const days = data ? daysSince(data.last, now) : 0;
  const confidence = data?.confidence === "high" ? (zh ? "高" : "High")
    : data?.confidence === "medium" ? (zh ? "中" : "Medium") : data?.confidence === "low" ? (zh ? "低" : "Low") : "—";
  return <section className={s.global} aria-label={zh ? "全局数据" : "Global reset data"}>
    <div className={s.grid}>
      <div className={s.last}>
        <h2>{zh ? "上次全局重置" : "Last global reset"}</h2>
        <strong>{!data || !now ? "—" : days <= 0 ? (zh ? "今天" : "Today") :
          (zh ? days + " 天前" : days + (days === 1 ? " day ago" : " days ago"))}</strong>
        <p>{data ? date(data.last, zh) : state === "error" ? (zh ? "暂无数据" : "Data unavailable") : (zh ? "正在获取记录…" : "Checking records…")}</p>
        {data && data.history.length > 0 && <History data={data} zh={zh} />}
      </div>
      <div className={s.forecast}>
        <div className={s.row}>
          <h2>{zh ? "重置概率" : "Reset forecast"}</h2>
          {data && !stale && <span>{zh ? "置信度 · " : "Confidence · "}{confidence}</span>}
        </div>
        <div className={s.bars}>{([24, 48] as const).map(h => {
          const pct = !data || stale ? null : h === 24 ? data.p24 : data.p48;
          return <div key={h}>
            <span>{zh ? h + " 小时内" : "Next " + h + "h"}</span>
            <strong>{pct === null ? "—" : pct + "%"}</strong>
            <div><i style={{width: (pct ?? 0) + "%"}} /></div>
          </div>;
        })}</div>
        <p>{stale ? (zh ? "数据已过期，请刷新后查看预测。" : "Outdated forecast hidden. Refresh to check again.") :
          zh ? "社区估算全局重置或新增重置券的概率，非 OpenAI 官方日程。" : "Community estimates for a global reset or a new banked reset. No official timing is implied."}</p>
      </div>
    </div>
    <footer className={s.row}>
      <a href="https://codex-reset.com/" target="_blank" rel="noreferrer">Data: codex-reset.com ↗</a>
      <div className={s.row} role="status">
        {state === "error" && <span>{zh ? "刷新失败" : "Update failed"}</span>}
        {data && <span>{zh ? "更新于 " : "Updated "}{date(data.updated, zh)}</span>}
        <button disabled={state === "loading"} onClick={() => setRevision(n => n+1)}>
          {state === "loading" ? (zh ? "同步中…" : "Syncing…") : (zh ? "↻ 刷新" : "↻ Refresh")}
        </button>
      </div>
    </footer>
  </section>;
}

function WindowTimer({ zh, now, period, timer, save }: Display & {
  period: Period; timer?: Timer; save: (t?: Timer) => void;
}) {
  const weekly = period === "weekly";
  const label = weekly ? (zh ? "每周额度" : "Weekly limit") : (zh ? "5 小时额度" : "5-hour limit");
  const [editing, setEditing] = useState(!timer);
  const [invalid, setInvalid] = useState(false);
  const duration = hours[period] * hour;
  const remaining = timer ? timer.end - now : 0;
  const { days, clock } = countdown(remaining);
  const active = timer && remaining > 0;
  const pace = Math.min(100, remaining / duration * 100);
  const delta = Math.round((timer?.left ?? 0) - pace);

  function download() {
    if (!timer || timer.end <= Date.now()) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([calendar(period, timer.end, Date.now())], { type: "text/calendar" }));
    link.download = "codex-" + period + ".ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return <article aria-label={label} className={s.card}>
    <div className={s.row}>
      <h3><i />{label}</h3>
      {timer && !editing && <button onClick={() => setEditing(true)}>{zh ? "编辑" : "Edit"}</button>}
    </div>
    {editing ? <form onSubmit={e => {
      e.preventDefault();
      const fields = new FormData(e.currentTarget);
      const value = String(fields.get("end"));
      const end = Date.parse(value);
      const left = fields.get("left");
      const current = Date.now();
      if (!(end > current && end <= current + duration) || localMinute(end) !== value) {
        setInvalid(true);
        return;
      }
      save({ end, left: left === "" ? null : Number(left) });
      setEditing(false);
      setInvalid(false);
    }}>
      <div className={s.fields}>
        <label>{zh ? "下次重置时间" : "Next reset"}<input type="datetime-local" name="end" required defaultValue={active ? localMinute(timer.end) : ""} /></label>
        <label>{zh ? "剩余 %" : "Left (%)"}<input type="number" name="left" min="0" max="100" step="any" placeholder={zh ? "可选" : "Optional"} defaultValue={active ? timer.left ?? "" : ""}/></label>
      </div>
      {invalid && <p role="alert">{zh ? "请输入未来 " + hours[period] + " 小时内的有效本地时间。" : "Enter a local time within the next " + hours[period] + " hours."}</p>}
      <div className={s.actions}>
        <button className={s.primary} disabled={!now}>{zh ? "开始倒计时" : "Set countdown"}</button>
        {timer ? <button type="button" onClick={() => { setEditing(false); setInvalid(false); }}>{zh ? "取消" : "Cancel"}</button>
          : <button type="button" disabled={!now} onClick={() => save({ end: Date.now() + duration, left: 100 })}>{zh ? "刚刚重置" : "Just reset"}</button>}
      </div>
    </form> : timer && <>
      <div className={s.clock} role="timer">{active ? (days ? days + (zh ? "天 " : "d ") : "") + clock : (zh ? "已到重置时间" : "Reset time reached")}</div>
      <p>{date(timer.end, zh)} · {active ? (zh ? "本地时间" : "Local time") : (zh ? "请核对 /status" : "Check /status again")}</p>
      {active && timer.left !== null && <>
        <div className={s.meter}><i style={{width: timer.left + "%"}}/><b style={{left: pace + "%"}}/></div>
        <div className={s.row}><strong>{timer.left}% {zh ? "额度剩余" : "quota left"}</strong><span>{Math.round(pace)}% {zh ? "时间剩余" : "time left"}</span></div>
        <p>{timer.left === 0 ? (zh ? "额度已用完" : "Limit reached") : delta < 0 ? (zh ? "用量超出均匀进度 " + -delta + " 个百分点" : -delta + " percentage points over budget at an even pace") : (zh ? "用量在均匀进度预算内" : "Within budget at an even pace")}</p>
      </>}
      <div className={s.actions}>
        {active && <button onClick={download}>{zh ? "导出日历 (.ics)" : "Add to calendar (.ics)"}</button>}
        <button onClick={() => save()}>{zh ? "清除" : "Clear"}</button>
      </div>
    </>}
  </article>;
}

export function CodexResetTracker() {
  const [now, setNow] = useState(0);
  const [zh, setZh] = useState(false);
  const [timers, setTimers] = useState<Timers>({});
  const [storageError, setStorageError] = useState(false);
  const [paste, setPaste] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    function restore() {
      try { setTimers(readTimers(localStorage.getItem(storageKey) || "{}")); }
      catch { setStorageError(true); }
    }
    const init = setTimeout(() => {
      setNow(Date.now());
      try {
        const locale = localStorage.getItem("xxf.codex.locale");
        setZh(locale ? locale === "zh" : navigator.language.startsWith("zh"));
      } catch { setZh(navigator.language.startsWith("zh")); }
      restore();
    }, 0);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const sync = (event: StorageEvent) => { if (!event.key || event.key === storageKey) restore(); };
    window.addEventListener("storage", sync);
    return () => { clearTimeout(init); clearInterval(tick); window.removeEventListener("storage", sync); };
  }, []);

  function save(next: Timers) {
    setTimers(next);
    setNow(Date.now());
    try {
      if (periods.some(p => next[p])) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
      setStorageError(false);
    } catch { setStorageError(true); }
  }

  return <div className={s.tracker} lang={zh ? "zh-CN" : "en"}>
    <header className={s.row}>
      <h1><svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 14a13.5 13.5 0 1 1 .6 10M5 5v9h9M18 11v7l5 3"/></svg>Codex Reset Tracker</h1>
      <div className={s.row}><span>{now ? Intl.DateTimeFormat().resolvedOptions().timeZone : ""}</span>
        <button onClick={() => {
          setZh(!zh);
          try { localStorage.setItem("xxf.codex.locale", zh ? "en" : "zh"); }
          catch { setStorageError(true); }
        }}>{zh ? "English" : "中文"}</button>
      </div>
    </header>
    <GlobalOutlook zh={zh} now={now} />
    <div className={s.personal}>
      <div className={s.row}>
        <h2>{zh ? "我的重置倒计时" : "My reset timers"}</h2>
        <div className={s.row}>
          <a href="https://chatgpt.com/settings/usage" target="_blank" rel="noreferrer">{zh ? "查看用量" : "Check usage"} ↗</a>
          <button aria-expanded={paste} onClick={() => { setPaste(!paste); setError(false); }}>{paste ? (zh ? "关闭" : "Close") : (zh ? "粘贴 /status" : "Paste /status")}</button>
        </div>
      </div>
      <p>{zh ? "按本地时间填写，或从 Codex CLI 导入。仅在此浏览器保存，不会自动读取账号。" : "Use local time or import from Codex CLI. Timers stay in this browser. Usage is a manual snapshot."}</p>
    </div>
    {paste && <form className={s.importer} onSubmit={e => {
      e.preventDefault();
      const result = parseStatus(String(new FormData(e.currentTarget).get("status")), Date.now());
      if (!Object.keys(result).length) { setError(true); return; }
      save({ ...timers, ...result });
      setPaste(false);
    }}>
      <label>{zh ? "仅粘贴当前 /status 中的额度行，将替换对应计时。请去掉账号信息。" : "Paste only the current limit lines. Import replaces matching timers. Omit account details."}
        <textarea name="status" required maxLength={10000} spellCheck={false} autoComplete="off" placeholder={"5h limit: 72% left (resets 18:30)\nWeekly limit: 45% left (resets 09:15 on 3 Jan)"} />
      </label>
      {error && <p role="alert">{zh ? "无法识别有效的未来时间。请检查重复行、日期和时区，或手动填写。" : "Check for duplicate limits, expired times or a different time zone. You can set each timer below."}</p>}
      <button className={s.primary}>{zh ? "导入计时" : "Import timers"}</button>
    </form>}
    <div className={s.grid}>{periods.map(p => <WindowTimer key={p + JSON.stringify(timers[p])}
      period={p} zh={zh} now={now} timer={timers[p]} save={t => save({ ...timers, [p]: t })} />)}</div>
    {storageError && <p role="alert">{zh ? "浏览器存储不可用，请手动核对计时。" : "Browser storage unavailable. Check timers before leaving."}</p>}
    <p className={s.note}>{zh ? "日历文件含提前 15 分钟提醒。倒计时结束后，请在 Codex 确认实际额度。" : "Calendar files include a 15-minute reminder. Confirm your actual limit in Codex when a timer ends."}</p>
  </div>;
}
