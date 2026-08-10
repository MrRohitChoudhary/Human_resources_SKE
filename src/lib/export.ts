import * as XLSX from "xlsx";

export function exportToExcel(
  rows: Record<string, string | number>[],
  fileName: string,
  sheetName = "Sheet1",
) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

export function printPage() {
  window.print();
}
