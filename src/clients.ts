import { RunLogger } from "./logger";

const BASE = process.env.BASE_URL ?? "http://localhost:8080";

export async function getRestAmount(fileId: string, log: RunLogger): Promise<string> {
  const url = `${BASE}/api/files/${encodeURIComponent(fileId)}`;
  log("REST", `request   GET ${url}`);
  const res = await fetch(url);
  const body = await res.text();
  log("REST", `response  HTTP ${res.status}`, body);
  if (!res.ok) throw new Error(`REST ${fileId}: HTTP ${res.status}`);
  return String(JSON.parse(body).amount);
}

export async function getSoapAmount(fileId: string, log: RunLogger): Promise<string> {
  const url = `${BASE}/soap`;
  const reqBody =
    `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body>` +
    `<GetFile xmlns="http://mock.example.com/files"><fileId>${fileId}</fileId></GetFile>` +
    `</soap:Body></soap:Envelope>`;
  log("SOAP", `request   POST ${url}`, reqBody);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "GetFile" },
    body: reqBody,
  });
  const body = await res.text();
  log("SOAP", `response  HTTP ${res.status}`, body);
  const m = body.match(/<amount>([^<]+)<\/amount>/);
  if (!res.ok || !m) throw new Error(`SOAP ${fileId}: HTTP ${res.status}`);
  return m[1].trim();
}
