import {
  DECLARATION_FIELDS,
  IMPORT_EXPORT_TYPE,
  INSPECTION_LANE,
} from "../constants/file-config.js";

export const fileExtractionService = {
  /**
   * Extract declaration data from a row of parsed Excel data
   * Maps the row to standard declaration fields
   */
  extractDeclarationData: (row) => {
    if (!row) return null;

    return {
      declaration_number: row.declaration_number || row["Số tờ khai"],
      importer_name: row.importer_name || row["Người nhập khẩu"],
      exporter_name: row.exporter_name || row["Người xuất khẩu"],
      declaration_type: row.declaration_type || row["Loại hình"],
      goods_type: row.goods_type || row["Loại hàng"],
      inspection_code: row.inspection_code || row["Mã phân loại kiểm tra"],
      transport_mode: row.transport_mode || row["Phương thức vận tải"],
      container_quantity:
        parseInt(row.container_quantity || row["Số lượng cont"]) || 0,
      container_size: row.container_size || row["Kích cỡ cont"],
      unloading_location: row.unloading_location || row["Địa điểm dỡ hàng"],
      customs_zone: row.customs_zone || row["Mã khu vực HQ"],
      hs_code: row.hs_code || row["HS Code"],
      certificate_of_origin: row.certificate_of_origin || row["C/O"],
      pod: row.pod || row["POD"],
      pol: row.pol || row["POL"],
      job_name: row.job_name || row["Tên Job"],
    };
  },

  /**
   * Classify a declaration's import/export type based on first digit
   * 1 = Import, 3 = Export
   */
  classifyImportExport: (declarationNumber) => {
    if (!declarationNumber) return null;

    const firstDigit = String(declarationNumber).charAt(0);
    if (firstDigit === "1") {
      return IMPORT_EXPORT_TYPE.IMPORT;
    } else if (firstDigit === "3") {
      return IMPORT_EXPORT_TYPE.EXPORT;
    }
    return null;
  },

  /**
   * Classify inspection lane based on inspection code
   * 1 = Green lane, 2 = Yellow lane, 3 = Red lane
   */
  classifyInspectionLane: (inspectionCode) => {
    const code = String(inspectionCode);
    if (code === "1") {
      return INSPECTION_LANE.GREEN;
    } else if (code === "2") {
      return INSPECTION_LANE.YELLOW;
    } else if (code === "3") {
      return INSPECTION_LANE.RED;
    }
    return null;
  },

  /**
   * Parse Excel rows and extract all declaration data
   * Expects rows to be an array of objects (from xlsx library)
   */
  parseDeclarations: (rows) => {
    if (!Array.isArray(rows)) {
      return [];
    }

    return rows
      .filter((row) => row && row.declaration_number) // Filter out empty rows
      .map((row) => {
        const declaration = fileExtractionService.extractDeclarationData(row);
        return {
          ...declaration,
          import_export_type: fileExtractionService.classifyImportExport(
            declaration.declaration_number
          ),
          inspection_lane: fileExtractionService.classifyInspectionLane(
            declaration.inspection_code
          ),
        };
      });
  },

  /**
   * Match customs sheet rows with declarations
   * Returns matched and unmatched declarations
   */
  matchDeclarationsToCustomsSheet: (customsSheetRows, declarations) => {
    const matchedDeclarations = [];
    const unmatchedDeclarations = [...declarations];

    if (!Array.isArray(customsSheetRows)) {
      return {
        matched: matchedDeclarations,
        unmatched: unmatchedDeclarations,
        matchCount: 0,
        unmatchCount: unmatchedDeclarations.length,
      };
    }

    const sheetNumbers = customsSheetRows
      .map((row) => row.declaration_number || row["Số tờ khai"])
      .filter(Boolean);

    sheetNumbers.forEach((sheetNumber) => {
      const index = unmatchedDeclarations.findIndex(
        (d) => d.declaration_number === sheetNumber
      );
      if (index !== -1) {
        const matched = unmatchedDeclarations.splice(index, 1)[0];
        matchedDeclarations.push(matched);
      }
    });

    return {
      matched: matchedDeclarations,
      unmatched: unmatchedDeclarations,
      matchCount: matchedDeclarations.length,
      unmatchCount: unmatchedDeclarations.length,
    };
  },

  /**
   * Format declaration result for display
   * Include classification and processing info
   */
  formatDeclarationResult: (declaration, processingResult = {}) => {
    return {
      declaration_number: declaration.declaration_number,
      import_export_type: declaration.import_export_type,
      container_count: declaration.container_quantity,
      unloading_location: declaration.unloading_location,
      customs_zone: declaration.customs_zone,
      inspection_code: declaration.inspection_code,
      inspection_lane: declaration.inspection_lane,
      hs_code: declaration.hs_code,
      processing_time: processingResult.processing_time || null,
      status: processingResult.status || "pending",
      error_msg: processingResult.error_msg || null,
      costs: processingResult.costs || null,
    };
  },
};

export default fileExtractionService;
