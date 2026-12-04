import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { Alert, Platform } from "react-native";
import { format } from "date-fns";
import { enUS, ptBR } from "date-fns/locale";
import i18n from "../i18n/i18n";

export async function exportToPDF(
  htmlContent: string,
  fileName: string = "contract.pdf",
  contractData?: any
) {
  let sharedUri: string | null = null;

  try {
    const htmlString = generateContractHTML(htmlContent, contractData);

    // A4 size in pixels: 210mm x 297mm = 612px x 842px (at 72 DPI)
    const { uri } = await Print.printToFileAsync({
      html: htmlString,
      width: 612,
      height: 842,
      margins: { top: 40, bottom: 40, left: 40, right: 40 },
    });

    sharedUri = await moveToReadableName(uri, fileName);

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(sharedUri, {
        mimeType: "application/pdf",
        dialogTitle: `Salvar ou compartilhar ${fileName}`,
        UTI: "com.adobe.pdf",
      });
    } else {
      Alert.alert("Sucesso", `Contrato salvo em: ${sharedUri}`);
    }
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    Alert.alert("Erro", "Falha ao gerar PDF");
  } finally {
    if (sharedUri) {
      try {
        await FileSystem.deleteAsync(sharedUri, { idempotent: true });
      } catch (error) {
        console.error("Error deleting exported PDF:", error);
      }
    }
  }
}

export async function savePDFToFolder(
  htmlContent: string,
  fileName: string = "contract.pdf",
  contractData?: any
): Promise<boolean> {
  let tempUri: string | null = null;

  try {
    if (Platform.OS !== "android") {
      return false;
    }

    const htmlString = generateContractHTML(htmlContent, contractData);

    const { uri } = await Print.printToFileAsync({
      html: htmlString,
      width: 612,
      height: 842,
      margins: { top: 40, bottom: 40, left: 40, right: 40 },
    });
    tempUri = uri;

    const permissions =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

    if (!permissions.granted) {
      return false;
    }

    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const safeName = fileName.replace(/\.pdf$/i, "").replace(/[^\w.-]+/g, "_");
    const targetUri = await FileSystem.StorageAccessFramework.createFileAsync(
      permissions.directoryUri,
      safeName,
      "application/pdf"
    );

    await FileSystem.writeAsStringAsync(targetUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return true;
  } catch (error) {
    console.error("Error saving PDF:", error);
    return false;
  } finally {
    if (tempUri) {
      try {
        await FileSystem.deleteAsync(tempUri, { idempotent: true });
      } catch (error) {
        console.error("Error deleting temporary PDF:", error);
      }
    }
  }
}

async function moveToReadableName(sourceUri: string, fileName: string): Promise<string> {
  try {
    const safeName = fileName.replace(/[^\w.-]+/g, "_");
    const targetUri = `${FileSystem.cacheDirectory}${safeName}`;
    await FileSystem.deleteAsync(targetUri, { idempotent: true });
    await FileSystem.moveAsync({ from: sourceUri, to: targetUri });
    return targetUri;
  } catch (error) {
    console.error("Error renaming exported PDF:", error);
    return sourceUri;
  }
}

function generateContractHTML(
  contractText: string,
  contractData?: any
): string {
  const today = new Date();
  const day = today.getDate();
  const year = today.getFullYear();

  const landlordName = contractData?.landlord?.data?.name || "";
  const landlordRG = contractData?.landlord?.data?.rg || "";
  const landlordCPF = contractData?.landlord?.data?.cpf || "";
  const landlordBirthplace = contractData?.landlord?.data?.birthplace || "";
  const landlordMaritalStatus =
    contractData?.landlord?.data?.maritalStatus || "";
  const landlordNationality = contractData?.landlord?.data?.nationality || "";

  const tenantName = contractData?.tenant?.name || "";
  const tenantRG = contractData?.tenant?.rg || "";
  const tenantCPF = contractData?.tenant?.cpf || "";
  const tenantBirthplace = contractData?.tenant?.birthplace || "";
  const tenantMaritalStatus = contractData?.tenant?.maritalStatus || "";
  const tenantNationality = contractData?.tenant?.nationality || "";

  const guarantorName = contractData?.guarantor?.name || "";
  const guarantorRG = contractData?.guarantor?.rg || "";
  const guarantorCPF = contractData?.guarantor?.cpf || "";

  const contractLocation = contractData?.contractLocation || "";
  const contractDateValue = contractData?.contractDate
    ? new Date(contractData.contractDate)
    : new Date();
  const contractDate = Number.isNaN(contractDateValue.getTime())
    ? new Date()
    : contractDateValue;
  const contractDateFormatted = format(contractDate, "PPP", {
    locale: i18n.language === "pt" ? ptBR : enUS,
  });
  const propertyDescription = contractData?.property?.data?.description || "";

  // Contract financial and date information
  const monthlyRentStr = String(contractData?.monthlyRent || '0');
  const monthlyRent = parseFloat(monthlyRentStr.replace(',', '.'));
  
  const dueDay = contractData?.dueDay || 1;
  const startDate = contractData?.startDate ? new Date(contractData.startDate) : new Date();
  const endDate = contractData?.endDate ? new Date(contractData.endDate) : new Date();
  
  // Format dates to Brazilian format (DD/MM/YYYY)
  const formatBrazilianDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const startDateFormatted = formatBrazilianDate(startDate);
  const endDateFormatted = formatBrazilianDate(endDate);
  const monthlyRentFormatted = monthlyRent.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Convert contractText to HTML paragraphs
  // contractText already contains the formatted header and clauses from contractFormatter
  const textLines = contractText
    .split("\n")
    .filter((line: string) => line.trim().length > 0)
    .map((line: string) => line.trim());

  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const contractHtml = textLines
    .map((line: string) => {
      const clauseMatch = line.match(/^(CL[ÁA]USULA\s+[^:]+):\s*(.*)$/i);
      if (clauseMatch) {
        return `<p class="clause"><span class="clause-label">${escapeHtml(
          clauseMatch[1]
        )}:</span> ${escapeHtml(clauseMatch[2])}</p>`;
      }

      const partyMatch = line.match(/^([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ()/\s]+):\s*(.*)$/);
      if (partyMatch) {
        return `<p class="party"><span class="party-label">${escapeHtml(
          partyMatch[1]
        )}:</span> ${escapeHtml(partyMatch[2])}</p>`;
      }

      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("\n");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">

  <style>
    @page {
      size: A4;
      margin: 48pt 44pt;
    }

    body {
      font-family: "Times New Roman", serif;
      font-size: 11.5pt;
      color: #111;
      line-height: 1.5;
      text-align: justify;
      margin: 0;
    }

    h1 {
      text-align: center;
      font-size: 15pt;
      font-weight: bold;
      letter-spacing: 0.5pt;
      margin: 0 0 22pt 0;
      text-transform: uppercase;
    }

    p {
      margin: 0 0 9pt 0;
      text-align: justify;
    }

    p.clause {
      margin: 0 0 12pt 0;
    }

    .clause-label {
      font-weight: bold;
      text-transform: uppercase;
    }

    p.party {
      margin: 0 0 10pt 0;
    }

    .party-label {
      font-weight: bold;
    }

    .date-location {
      text-align: center;
      margin-top: 26pt;
      font-size: 11.5pt;
    }

    .signature-section {
      margin-top: 34pt;
    }

    .signature-block {
      margin-top: 26pt;
    }

    .signature-title {
      font-weight: bold;
      text-transform: uppercase;
      font-size: 10.5pt;
      letter-spacing: 0.3pt;
      margin-bottom: 26pt;
    }

    .signature-line {
      border-bottom: 1px solid #000;
      height: 1pt;
      margin-bottom: 4pt;
    }

    .signature-name {
      font-weight: bold;
      font-size: 10.5pt;
      text-transform: uppercase;
    }

    .signature-cpf {
      font-size: 10pt;
      color: #222;
    }

    .witnesses {
      display: flex;
      flex-direction: row;
      gap: 28pt;
      margin-top: 6pt;
    }

    .witness {
      flex: 1;
    }
  </style>
</head>

<body>

<h1>CONTRATO DE LOCAÇÃO RESIDENCIAL</h1>

${contractHtml}

<div class="date-location">
  <strong>${contractLocation.toUpperCase()}, ${contractDateFormatted}</strong>
</div>

<div class="signature-section">
  <div class="signature-block">
    <div class="signature-title">LOCADOR(A):</div>
    <div class="signature-line"></div>
    <div class="signature-name">${landlordName.toUpperCase()}</div>
    <div class="signature-cpf">CPF: ${landlordCPF}</div>
  </div>

  <div class="signature-block">
    <div class="signature-title">LOCATÁRIO(A):</div>
    <div class="signature-line"></div>
    <div class="signature-name">${tenantName.toUpperCase()}</div>
    <div class="signature-cpf">CPF: ${tenantCPF}</div>
  </div>

  ${
    guarantorName
      ? `
  <div class="signature-block">
    <div class="signature-title">FIADOR(A):</div>
    <div class="signature-line"></div>
    <div class="signature-name">${guarantorName.toUpperCase()}</div>
    <div class="signature-cpf">CPF: ${guarantorCPF}</div>
  </div>`
      : ""
  }

  <div class="signature-block">
    <div class="signature-title">TESTEMUNHAS:</div>
    <div class="witnesses">
      <div class="witness">
        <div class="signature-line"></div>
        <div class="signature-cpf">CPF: _____________________</div>
      </div>
      <div class="witness">
        <div class="signature-line"></div>
        <div class="signature-cpf">CPF: _____________________</div>
      </div>
    </div>
  </div>

</div>

</body>
</html>
`;
}
