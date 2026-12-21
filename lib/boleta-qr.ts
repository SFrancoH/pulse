export function javierTicketUrl(company: string | null, project: string | null, ticket: string | null) {
  if (company !== "z6D7TmXDOdu2At3H4Tqy" || !project || !ticket) return null;
  const url = new URL("https://javiertoyotas.com/boleta");
  url.searchParams.set("id", company);
  url.searchParams.set("proyecto", project);
  url.searchParams.set("numero", ticket);
  return url.href;
}

export const verificationQrOptions = { scale: 12, margin: 4, errorCorrectionLevel: "M" } as const;
