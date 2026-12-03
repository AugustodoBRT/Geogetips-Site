import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // JSON bruto não tem o que indexar, e cada visita de robô ali custa uma
        // leitura da planilha.
        disallow: "/api/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    // Só o nome do host: a diretiva `Host` não aceita esquema, e saía
    // `Host: https://...` desde sempre (#210).
    host: new URL(SITE_URL).host,
  };
}
