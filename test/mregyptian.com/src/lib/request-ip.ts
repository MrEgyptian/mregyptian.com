import { isIP } from "node:net";

type HeaderReader = Pick<Headers, "get">;

export function getClientIpAddress(requestHeaders: HeaderReader) {
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  if (realIp && isIP(realIp)) return realIp;

  const forwardedIp = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  return forwardedIp && isIP(forwardedIp) ? forwardedIp : null;
}
