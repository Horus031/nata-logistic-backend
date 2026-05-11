export const filterUserResponse = (user) => {
  if (!user) return null;

  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role_id: user.role_id,
    created_at: user.created_at,
  };
};

export const filterJobResponse = (job) => {
  if (!job) return null;

  return {
    id: job.id,
    name: job.name,
    declaration_number: job.declaration_number,
    status: job.status,
    processing_time: job.processing_time,
    error_msg: job.error_msg,
    created_at: job.created_at,
    uploaded_by: job.uploaded_by,
  };
};

export const filterJobDetailResponse = (job) => {
  if (!job) return null;

  const base = filterJobResponse(job);
  return {
    ...base,
    importer_name: job.importer_name,
    exporter_name: job.exporter_name,
    declaration_type: job.declaration_type,
    transport_mode: job.transport_mode,
    container_quantity: job.container_quantity,
    container_size: job.container_size,
    unloading_location: job.unloading_location,
    hs_code: job.hs_code,
    inspection_code: job.inspection_code,
    certificate_of_origin: job.certificate_of_origin,
    pod: job.pod,
    pol: job.pol,
  };
};

export const filterCustomsSheetResponse = (sheet) => {
  if (!sheet) return null;

  return {
    id: sheet.id,
    name: sheet.name,
    total_rows: sheet.total_rows,
    matched_rows: sheet.matched_rows,
    created_at: sheet.created_at,
    uploaded_by: sheet.uploaded_by,
  };
};

export const filterCostNormResponse = (norm) => {
  if (!norm) return null;

  return {
    id: norm.id,
    fee_code: norm.fee_code,
    fee_name: norm.fee_name,
    fee_type: norm.fee_type,
    unit: norm.unit,
    price: norm.price,
  };
};
