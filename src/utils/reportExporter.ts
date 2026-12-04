import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { File } from "expo-file-system";
import { Alert } from "react-native";
import { format } from "date-fns";
import i18n from "../i18n/i18n";
import {
  GeneratedContract,
  LandlordProfile,
  PropertyData,
  PropertyProfile,
} from "../types/contractTypes";
import {
  getGeneratedContracts,
  getLandlords,
  getProperties,
} from "./storageManager";

const pdfOptions = {
  width: 612,
  height: 842,
  margins: { top: 40, bottom: 40, left: 40, right: 40 },
};

export type ReportResult = "shared" | "saved" | "empty" | "failed";

const t = (key: string) => i18n.t(key);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatDate(value?: Date | string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

function formatMoney(value?: string): string {
  const amount = parseFloat(String(value ?? "0").replace(",", "."));
  if (Number.isNaN(amount)) return "-";
  return amount.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatAddress(property?: PropertyData): string {
  if (!property) return "-";

  const street = [property.street, property.number].filter(Boolean).join(", ");
  const district = [property.neighborhood, property.city]
    .filter(Boolean)
    .join(", ");
  const parts = [street, district, property.state].filter(
    (part) => part && part.trim().length > 0
  );

  return parts.length > 0 ? parts.join(" - ") : "-";
}

function buildTable(headers: string[], rows: string[][]): string {
  const headerHtml = headers
    .map((header) => `<th>${escapeHtml(header)}</th>`)
    .join("");

  const rowsHtml = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
    )
    .join("");

  return `<table><thead><tr>${headerHtml}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
}

function buildReportHTML(
  landlords: LandlordProfile[],
  properties: PropertyProfile[],
  contracts: GeneratedContract[]
): string {
  const generatedAt = format(new Date(), "dd/MM/yyyy HH:mm");
  const today = new Date();

  const landlordName = (id: string) =>
    landlords.find((landlord) => landlord.id === id)?.data.name || "-";

  const landlordRows = landlords.map((landlord) => [
    landlord.data.name || "-",
    landlord.data.cpf || "-",
    landlord.data.rg || "-",
  ]);

  const propertyRows = properties.map((property) => [
    property.data.description || "-",
    formatAddress(property.data),
    property.data.city || "-",
  ]);

  const contractRows = contracts.map((contract) => [
    landlordName(contract.landlordId),
    contract.property?.description || "-",
    contract.tenant?.name || "-",
    formatDate(contract.startDate),
    formatDate(contract.endDate),
    formatMoney(contract.monthlyRent),
    new Date(contract.endDate) > today
      ? t("activeContracts")
      : t("inactiveContract"),
  ]);

  const sections: string[] = [];

  if (landlords.length > 0) {
    sections.push(
      `<h2>${escapeHtml(t("landlords"))}</h2>${buildTable(
        [t("fullName"), t("cpf"), t("rg")],
        landlordRows
      )}`
    );
  }

  if (properties.length > 0) {
    sections.push(
      `<h2>${escapeHtml(t("properties"))}</h2>${buildTable(
        [t("reportDescription"), t("reportAddress"), t("city")],
        propertyRows
      )}`
    );
  }

  if (contracts.length > 0) {
    sections.push(
      `<h2>${escapeHtml(t("reportContracts"))}</h2>${buildTable(
        [
          t("landlord"),
          t("property"),
          t("tenant"),
          t("startDate"),
          t("endDate"),
          t("monthlyRent"),
          t("reportStatus"),
        ],
        contractRows
      )}`
    );
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page { size: A4; margin: 40pt; }

    body {
      font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10pt;
      color: #1f2937;
      margin: 0;
    }

    h1 {
      font-size: 17pt;
      margin: 0 0 3pt 0;
    }

    .subtitle {
      color: #6b7280;
      font-size: 9pt;
      margin-bottom: 16pt;
    }

    .summary {
      display: flex;
      gap: 10pt;
      margin-bottom: 18pt;
    }

    .summary-item {
      flex: 1;
      border: 1px solid #e5e7eb;
      border-radius: 6pt;
      padding: 8pt 10pt;
    }

    .summary-value {
      font-size: 16pt;
      font-weight: 700;
      color: #1d4ed8;
    }

    .summary-label {
      font-size: 8.5pt;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.4pt;
    }

    h2 {
      font-size: 11pt;
      margin: 16pt 0 6pt 0;
      padding-bottom: 3pt;
      border-bottom: 1px solid #e5e7eb;
      page-break-after: avoid;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th {
      text-align: left;
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.3pt;
      color: #6b7280;
      border-bottom: 1px solid #d1d5db;
      padding: 5pt 6pt;
    }

    td {
      padding: 5pt 6pt;
      border-bottom: 1px solid #f3f4f6;
      vertical-align: top;
    }

    tr:nth-child(even) td {
      background: #fafafa;
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(t("reportTitle"))}</h1>
  <div class="subtitle">${escapeHtml(t("reportGeneratedAt"))}: ${generatedAt}</div>

  <div class="summary">
    <div class="summary-item">
      <div class="summary-value">${landlords.length}</div>
      <div class="summary-label">${escapeHtml(t("landlords"))}</div>
    </div>
    <div class="summary-item">
      <div class="summary-value">${properties.length}</div>
      <div class="summary-label">${escapeHtml(t("properties"))}</div>
    </div>
    <div class="summary-item">
      <div class="summary-value">${contracts.length}</div>
      <div class="summary-label">${escapeHtml(t("reportContracts"))}</div>
    </div>
  </div>

  ${sections.join("\n  ")}
</body>
</html>`;
}

export async function exportReportPDF(): Promise<ReportResult> {
  const [landlords, properties, contracts] = await Promise.all([
    getLandlords(),
    getProperties(),
    getGeneratedContracts(),
  ]);

  if (
    landlords.length === 0 &&
    properties.length === 0 &&
    contracts.length === 0
  ) {
    Alert.alert(t("reportTitle"), t("reportEmpty"));
    return "empty";
  }

  const html = buildReportHTML(landlords, properties, contracts);
  let printedFile: File | null = null;

  try {
    const { uri } = await Print.printToFileAsync({ html, ...pdfOptions });
    printedFile = new File(uri);

    try {
      printedFile.rename(`relatorio-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    } catch (error) {
      console.error("Error renaming report PDF:", error);
    }

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(printedFile.uri, {
        mimeType: "application/pdf",
        dialogTitle: t("exportReport"),
        UTI: "com.adobe.pdf",
      });
      return "shared";
    }

    Alert.alert(t("reportTitle"), printedFile.uri);
    return "saved";
  } catch (error) {
    console.error("Error generating report:", error);

    try {
      await Print.printAsync({ html });
      return "shared";
    } catch (printError) {
      console.error("Error opening the print dialog:", printError);
      Alert.alert(t("error"), t("reportError"));
      return "failed";
    }
  } finally {
    try {
      printedFile?.delete();
    } catch (error) {
      console.error("Error deleting temporary report:", error);
    }
  }
}
