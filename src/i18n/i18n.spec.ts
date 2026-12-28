// i18n 六语内核单测（2026-12-26 镜像波，正典 saas-angular tests/unit i18n.spec）。
// Angular 版内核用 signal 驱动模板重渲染：本文件同时钉住 t() 的响应式更新。
// 界面设施测试不挂功能 ID。
import { computed } from "@angular/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  LANGUAGE_NAMES,
  LOCALE_STORAGE_KEY,
  LOCALES,
  MESSAGES,
  formatMessage,
  getLocale,
  initLocale,
  setLocale,
  subscribeLocale,
  t,
  withLocaleParam,
} from "./index";

const holders = (s: string): string[] =>
  [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1] as string).sort();

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  document.cookie = "lab_locale=; max-age=0; path=/";
  document.documentElement.lang = "zh-CN";
});

afterEach(() => {
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  document.cookie = "lab_locale=; max-age=0; path=/";
  document.documentElement.lang = "zh-CN";
});

describe("i18n 内核（六语目录 + 持久化）", () => {
  it("六语顺序与母语名称固定", () => {
    expect([...LOCALES]).toEqual(["zh-CN", "zh-TW", "en", "ja", "de", "es"]);
    expect(DEFAULT_LOCALE).toBe("zh-CN");
    expect(LANGUAGE_NAMES["zh-CN"]).toBe("简体中文");
    expect(LANGUAGE_NAMES["zh-TW"]).toBe("繁體中文");
    expect(LANGUAGE_NAMES.en).toBe("English");
    expect(LANGUAGE_NAMES.ja).toBe("日本語");
    expect(LANGUAGE_NAMES.de).toBe("Deutsch");
    expect(LANGUAGE_NAMES.es).toBe("Español");
  });

  it("六语目录键集合完全一致", () => {
    const baseKeys = Object.keys(MESSAGES[DEFAULT_LOCALE]).sort();
    for (const locale of LOCALES) {
      expect(Object.keys(MESSAGES[locale]).sort(), locale).toEqual(baseKeys);
    }
  });

  it("占位符集合跨语言一致", () => {
    const base = MESSAGES[DEFAULT_LOCALE] as Record<string, string>;
    for (const key of Object.keys(base)) {
      const expected = holders(base[key] ?? "");
      for (const locale of LOCALES) {
        const table = MESSAGES[locale] as Record<string, string>;
        expect(holders(table[key] ?? ""), `${locale}:${key}`).toEqual(expected);
      }
    }
  });

  it("默认 zh-CN；切到 en 后 t 返回英文并写 localStorage + cookie + html lang", () => {
    expect(getLocale()).toBe("zh-CN");
    expect(t("app.title")).toBe("建筑工程实验室管理系统");
    setLocale("en");
    expect(getLocale()).toBe("en");
    expect(t("app.title")).toBe("Construction Lab Management System");
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.cookie).toContain("lab_locale=en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("t() 响应式：computed 读取 t 的语言切换后自动重算", () => {
    const title = computed(() => t("app.title"));
    expect(title()).toBe("建筑工程实验室管理系统");
    setLocale("de");
    expect(title()).toBe("Bauingenieur-Laborverwaltungssystem");
  });

  it("六种语言标题各不相同且非空", () => {
    const titles = new Set<string>();
    for (const locale of LOCALES) {
      setLocale(locale);
      const title = t("app.title");
      expect(title.length).toBeGreaterThan(0);
      titles.add(title);
    }
    expect(titles.size).toBe(LOCALES.length);
  });

  it("initLocale：localStorage 合法值优先，非法时回退 cookie，非法 cookie 忽略", () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, "ja");
    initLocale();
    expect(getLocale()).toBe("ja");
    expect(document.documentElement.lang).toBe("ja");

    localStorage.removeItem(LOCALE_STORAGE_KEY);
    document.cookie = "lab_locale=de; path=/";
    initLocale();
    expect(getLocale()).toBe("de");

    localStorage.clear();
    document.cookie = "lab_locale=bogus; path=/";
    initLocale();
    expect(getLocale()).toBe("de");
  });

  it("formatMessage 占位符替换与未知键回退", () => {
    expect(formatMessage("a {x} b {y}", { x: 1, y: "ok" })).toBe("a 1 b ok");
    expect(formatMessage("no params")).toBe("no params");
    expect(t("__missing__.key")).toBe("__missing__.key");
    setLocale("en");
    expect(t("login.status.redirecting", { backend: "nextjs" })).toBe(
      "Not signed in, redirecting to SaaS multi-tenant multi-app identity platform (backend=nextjs)...",
    );
  });

  it("subscribeLocale 在语言变更时通知，取消订阅后不再通知", () => {
    const seen: string[] = [];
    const unsubscribe = subscribeLocale(() => seen.push(getLocale()));
    setLocale("de");
    expect(seen).toEqual(["de"]);
    unsubscribe();
    setLocale("es");
    expect(seen).toEqual(["de"]);
  });

  it("withLocaleParam：默认语言不改 URL；非默认语言追加 locale 参数并保留原参数", () => {
    const raw = "https://saas.example/login?client_id=lab&state=st-1";
    expect(withLocaleParam(raw)).toBe(raw);
    setLocale("en");
    const url = new URL(withLocaleParam(raw));
    expect(url.searchParams.get("locale")).toBe("en");
    expect(url.searchParams.get("client_id")).toBe("lab");
    expect(url.searchParams.get("state")).toBe("st-1");
    expect(withLocaleParam("not a url")).toBe("not a url");
  });
});
