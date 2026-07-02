CREATE TABLE t_master_designs (
    c_id SERIAL PRIMARY KEY,
    c_design_name VARCHAR(255) NOT NULL,
    c_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    c_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE UNIQUE INDEX idx_design_name_unique
ON t_master_designs (LOWER(c_design_name));

CREATE TABLE t_design_colors (
    c_id SERIAL PRIMARY KEY,
    c_design_id INTEGER NOT NULL REFERENCES t_master_designs(c_id),
    c_color_name VARCHAR(100) NOT NULL,
    c_image_url TEXT,
    c_stock INTEGER DEFAULT 0,
    c_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    c_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE t_design_colors
ADD COLUMN c_sku_name VARCHAR(100) UNIQUE;


//reduce stock for a design color if match with sku name 





CREATE TABLE t_orders (
    c_id SERIAL PRIMARY KEY,
    c_company_name VARCHAR(150) NOT NULL,
    c_total_qty INTEGER DEFAULT 0,
    c_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE t_order_details (
    c_id SERIAL PRIMARY KEY,
    c_order_id INTEGER
    REFERENCES t_orders(c_id),
    c_design_color_id INTEGER
    REFERENCES t_design_colors(c_id),
    c_design_id INTEGER
    REFERENCES t_master_designs(c_id),
    c_sku_name VARCHAR(100),
    c_qty INTEGER,
    c_stock_before INTEGER,
    c_stock_after INTEGER,
    c_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);