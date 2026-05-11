CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY,
        role_name TEXT NOT NULL,
        role_description TEXT,
        is_active INTEGER DEFAULT 1,
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

INSERT INTO roles (id, role_name, role_description)
VALUES
	(1, 'ROLE_ADMIN', 'Quản Trị Hệ Thống'),
	(2, 'ROLE_USER', 'Người Dùng Hệ Thống');

CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role_id INTEGER NOT NULL DEFAULT 2 REFERENCES roles(id),
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY,
        name TEXT,
        declaration_number TEXT,
        importer_name TEXT,
        exporter_name TEXT,
        declaration_type TEXT,
        transport_mode TEXT,
        container_quantity INTEGER,
        container_size TEXT,
        unloading_location TEXT,
        hs_code TEXT,
        inspection_code TEXT,
        certificate_of_origin TEXT,
        pod TEXT,
        pol TEXT,
        status TEXT DEFAULT 'pending', -- pending|processing|done|error
        processing_time REAL,
        error_msg TEXT,
        file_path TEXT,
        uploaded_by INTEGER REFERENCES users (id),
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS customs_sheets (
        id INTEGER PRIMARY KEY,
        name TEXT,
        folder_source TEXT,
        total_rows INTEGER,
        matched_rows INTEGER,
        file_path TEXT,
        uploaded_by INTEGER REFERENCES users (id),
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS customs_sheet_jobs (
        id INTEGER PRIMARY KEY,
        customs_sheet_id INTEGER REFERENCES customs_sheets (id) ON DELETE CASCADE,
        job_id INTEGER REFERENCES jobs (id) ON DELETE CASCADE,
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS cost_norms (
        id INTEGER PRIMARY KEY,
        fee_code TEXT,
        fee_name TEXT,
        fee_type TEXT,
        unit TEXT,
        price REAL,
        created_by INTEGER REFERENCES users(id),
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );


CREATE TABLE IF NOT EXISTS role_permissions (
        id INTEGER PRIMARY KEY,
        role_id INTEGER NOT NULL REFERENCES roles(id),
        permission_id INTEGER NOT NULL REFERENCES `permissions`(id),
        is_active INTEGER DEFAULT 1,
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS `permissions` (
        id INTEGER PRIMARY KEY,
        permission_name TEXT NOT NULL,
        endpoint TEXT NOT NULL,
        method TEXT NOT NULL,
        module TEXT NOT NULL,
        is_active INTEGER DEFAULT 1,
        deleted_by INTEGER NOT NULL DEFAULT 0,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

INSERT INTO permissions (id, permission_name, endpoint, method, module) VALUES
    (1, 'Create Job', '/api/jobs/upload', 'POST', 'jobs'),
    (2, 'Update Job Status', '/api/jobs/:jobId/status', 'PATCH', 'jobs'),
    (3, 'Delete Job', '/api/jobs/:jobId', 'DELETE', 'jobs'),
    (4, 'Create Customs Sheet', '/api/customs-sheets', 'POST', 'customs-sheets'),
    (5, 'Link Jobs To Customs Sheet', '/api/customs-sheets/:customsSheetId/link-jobs', 'POST', 'customs-sheets'),
    (6, 'Delete Customs Sheet', '/api/customs-sheets/:customsSheetId', 'DELETE', 'customs-sheets'),
    (7, 'Upload File', '/api/files/upload', 'POST', 'files'),
    (8, 'Delete File', '/api/files/:fileName', 'DELETE', 'files'),
    (9, 'Create Cost Norm', '/api/cost-norms', 'POST', 'cost-norms'),
    (10, 'Update Cost Norm Price', '/api/cost-norms/:costNormId/price', 'PATCH', 'cost-norms'),
    (11, 'Update Cost Norm', '/api/cost-norms/:costNormId', 'PATCH', 'cost-norms'),
    (12, 'Delete Cost Norm', '/api/cost-norms/:costNormId', 'DELETE', 'cost-norms');

INSERT INTO role_permissions (role_id, permission_id) VALUES
    (1, 1),
    (1, 2),
    (1, 3),
    (1, 4),
    (1, 5),
    (1, 6),
    (1, 7),
    (1, 8),
    (1, 9),
    (1, 10),
    (1, 11),
    (1, 12),
    (2, 1),
    (2, 2),
    (2, 3),
    (2, 4),
    (2, 5),
    (2, 6),
    (2, 7),
    (2, 8),
    (2, 9),
    (2, 10),
    (2, 11),
    (2, 12);