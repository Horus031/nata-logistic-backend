export const FILE_CONFIG = {
  ALLOWED_FORMATS: ["xlsx", "xls"],
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  UPLOAD_DIR: "./uploads",
  DECLARATIONS_DIR: "./uploads/declarations",
  CUSTOMS_SHEETS_DIR: "./uploads/customs-sheets",
  RESULTS_DIR: "./uploads/results",
};

export const DECLARATION_FIELDS = [
  "declaration_number",
  "importer_name",
  "exporter_name",
  "declaration_type",
  "goods_type",
  "inspection_code",
  "transport_mode",
  "container_quantity",
  "container_size",
  "unloading_location",
  "customs_zone",
  "hs_code",
  "certificate_of_origin",
  "pod",
  "pol",
];

export const JOB_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
};

export const IMPORT_EXPORT_TYPE = {
  IMPORT: "import",
  EXPORT: "export",
};

export const INSPECTION_LANE = {
  GREEN: "green", // inspection_code = 1
  YELLOW: "yellow", // inspection_code = 2
  RED: "red", // inspection_code = 3
};
