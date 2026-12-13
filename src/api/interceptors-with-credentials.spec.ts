// withCredentials 拦截器钉——1.C-5 合同域随后端切换镜像波（2026-12-13 人裁）。
//
// react/vue 姊妹仓 http-client 拦截器恒 withCredentials=true（跨源后端 SSO
// state cookie 往返必需；2026-12-13 lab-nextjs contracts fetchJson 正典同语义）。
// 本仓 functional interceptor 只 clone url 不带 credentials——补齐为三仓同形。
// 绝对 URL（真化测试直打 baseUrl）不加工，保持现状。
import { HttpEvent, HttpRequest } from "@angular/common/http";
import { of, firstValueFrom } from "rxjs";
import { describe, expect, it } from "vitest";
import { apiBaseUrlInterceptor } from "./interceptors";
import { getApiBaseUrl } from "./backend-config";

async function run(req: HttpRequest<unknown>): Promise<HttpRequest<unknown> | undefined> {
  let captured: HttpRequest<unknown> | undefined;
  await firstValueFrom(
    apiBaseUrlInterceptor(req, (r) => {
      captured = r;
      return of({} as HttpEvent<unknown>);
    }),
  );
  return captured;
}

describe("apiBaseUrlInterceptor withCredentials（跨源 cookie 往返）", () => {
  it("相对路径 /api/contracts：url 前置基址且 withCredentials=true", async () => {
    const out = await run(new HttpRequest("GET", "/api/contracts"));
    expect(out?.url).toBe(`${getApiBaseUrl()}/api/contracts`);
    expect(out?.withCredentials).toBe(true);
  });

  it("绝对 URL：原样透传（不加工 withCredentials）", async () => {
    const out = await run(
      new HttpRequest("GET", "https://lab-aspnetcore.xiangru.uk/api/x"),
    );
    expect(out?.url).toBe("https://lab-aspnetcore.xiangru.uk/api/x");
    expect(out?.withCredentials).toBe(false);
  });
});
