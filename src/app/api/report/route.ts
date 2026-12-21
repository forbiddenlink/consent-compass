import { NextResponse } from "next/server";
import { scanUrl } from "@/lib/scan";
import { BrowserUnavailableError } from "@/lib/browser";
import { validateAndResolveUrl } from "@/lib/validation";
import { generatePdfFromHtml } from "@/lib/pdf";
import { checkDomainLimit, checkRateLimit, getRateLimitHeaders } from "@/lib/rateLimit";
import { tryAcquireScanSlot } from "@/lib/scan-slots";
import { getClientId, serverBusyResponse } from "@/lib/request-guards";
import { renderReportHtml } from "@/components/ReportTemplate";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  // A report runs a full scan and may launch a second browser for the PDF,
  // so it takes the same rate limit, scan slot and domain cooldown as /api/scan.
  const clientId = getClientId(req);
  const rateLimit = checkRateLimit(clientId);
  const rateLimitHeaders = getRateLimitHeaders(clientId);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait before trying again.", code: "RATE_LIMITED" },
      {
        status: 429,
        headers: { ...rateLimitHeaders, "Retry-After": String(rateLimit.retryAfter) },
      }
    );
  }

  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const format = searchParams.get("format") || "pdf";

  if (!url) {
    return NextResponse.json(
      { error: "Missing 'url' query parameter" },
      { status: 400 }
    );
  }

  if (!["pdf", "json", "csv"].includes(format)) {
    return NextResponse.json(
      { error: "Invalid format. Use: pdf, json, or csv" },
      { status: 400 }
    );
  }

  // Validate URL
  const validation = await validateAndResolveUrl(url);
  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400 }
    );
  }

  const normalizedUrl = validation.url;
  const hostname = new URL(normalizedUrl).hostname.replace(/[^a-z0-9.-]/gi, "_");
  const timestamp = Date.now();

  // Take the slot before the domain cooldown, so a busy response does not
  // use up the cooldown.
  const releaseSlot = tryAcquireScanSlot();
  if (!releaseSlot) {
    return serverBusyResponse(rateLimitHeaders);
  }

  try {
    const domainLimit = checkDomainLimit(new URL(normalizedUrl).hostname);
    if (!domainLimit.allowed) {
      return NextResponse.json(
        {
          error: `This domain was recently scanned. Please wait ${domainLimit.retryAfter} seconds.`,
          code: "DOMAIN_COOLDOWN",
        },
        {
          status: 429,
          headers: { ...rateLimitHeaders, "Retry-After": String(domainLimit.retryAfter) },
        }
      );
    }

    // Run scan
    const result = await scanUrl(normalizedUrl);

    if (result.status !== "ok") {
      return NextResponse.json(
        { error: `Scan failed: ${result.status}` },
        { status: 500 }
      );
    }

    // JSON export
    if (format === "json") {
      const jsonContent = JSON.stringify(result, null, 2);
      return new NextResponse(jsonContent, {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="consent-report-${hostname}-${timestamp}.json"`,
        },
      });
    }

    // CSV export (cookie inventory)
    if (format === "csv") {
      const csvContent = generateCookieCsv(result);
      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="cookies-${hostname}-${timestamp}.csv"`,
        },
      });
    }

    // PDF export (default)
    const html = renderReportHtml({
      result,
      generatedAt: new Date().toLocaleString(),
    });
    const pdfBuffer = await generatePdfFromHtml(html);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="consent-report-${hostname}-${timestamp}.pdf"`,
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch (err) {
    console.error("[Report Error]", err);
    if (err instanceof BrowserUnavailableError) {
      return NextResponse.json(
        {
          error:
            "The scanner's browser could not be started on the server, so the report was not generated. Please try again later.",
          code: "BROWSER_UNAVAILABLE",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  } finally {
    releaseSlot();
  }
}

function generateCookieCsv(result: Awaited<ReturnType<typeof scanUrl>>): string {
  const headers = ["Name", "Domain", "Category", "Vendor", "Phase"];
  const rows: string[][] = [];

  // Pre-consent cookies
  for (const cookie of result.preConsent.cookies) {
    rows.push([
      escapeCsvField(cookie.name),
      escapeCsvField(cookie.domain || ""),
      cookie.category,
      escapeCsvField(cookie.vendor || ""),
      "pre-consent",
    ]);
  }

  // Post-consent new cookies
  if (result.postConsent?.newCookies) {
    for (const cookie of result.postConsent.newCookies) {
      rows.push([
        escapeCsvField(cookie.name),
        escapeCsvField(cookie.domain || ""),
        cookie.category,
        escapeCsvField(cookie.vendor || ""),
        "post-consent",
      ]);
    }
  }

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function escapeCsvField(field: string): string {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}
