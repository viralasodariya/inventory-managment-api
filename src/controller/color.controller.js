const pool = require("../config/db");

exports.createDesignColor = async (req, res) => {
  try {
    const { c_design_id, c_color_name, c_image_url, c_stock } = req.body;

    if (!c_design_id) {
      return res.status(400).json({
        success: false,
        message: "Design id is required",
      });
    }

    if (!c_color_name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Color name is required",
      });
    }

    // Check Design
    const designResult = await pool.query(
      `
      SELECT *
      FROM t_master_designs
      WHERE c_id=$1
      `,
      [c_design_id],
    );

    if (designResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Design not found",
      });
    }

    // Duplicate Color
    const colorCheck = await pool.query(
      `
      SELECT c_id
      FROM t_design_colors
      WHERE c_design_id=$1
      AND LOWER(c_color_name)=LOWER($2)
      `,
      [c_design_id, c_color_name.trim()],
    );

    if (colorCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Color already exists for this design",
      });
    }

    const designName = designResult.rows[0].c_design_name;

    let skuName = `${designName}-${c_color_name}`
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const result = await pool.query(
      `
      INSERT INTO t_design_colors
      (
        c_design_id,
        c_color_name,
        c_sku_name,
        c_image_url,
        c_stock
      )
      VALUES
      ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [
        c_design_id,
        c_color_name.trim(),
        skuName,
        c_image_url || null,
        c_stock || 0,
      ],
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL
exports.getDesignColors = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        dc.*,
        md.c_design_name
      FROM t_design_colors dc
      INNER JOIN t_master_designs md
      ON md.c_id = dc.c_design_id
      ORDER BY dc.c_id DESC
    `);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ONE
exports.getDesignColorById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        dc.*,
        md.c_design_name
      FROM t_design_colors dc
      INNER JOIN t_master_designs md
      ON md.c_id = dc.c_design_id
      WHERE dc.c_id=$1
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET COLORS BY DESIGN
exports.getColorsByDesign = async (req, res) => {
  try {
    const { designId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM t_design_colors
      WHERE c_design_id=$1
      ORDER BY c_id DESC
      `,
      [designId],
    );

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE
exports.updateDesignColor = async (req, res) => {
  try {
    const { id } = req.params;

    const { c_design_id, c_color_name, c_image_url, c_stock } = req.body;

    const designResult = await pool.query(
      `
      SELECT *
      FROM t_master_designs
      WHERE c_id=$1
      `,
      [c_design_id],
    );

    if (designResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Design not found",
      });
    }

    const duplicateCheck = await pool.query(
      `
      SELECT c_id
      FROM t_design_colors
      WHERE c_design_id=$1
      AND LOWER(c_color_name)=LOWER($2)
      AND c_id<>$3
      `,
      [c_design_id, c_color_name, id],
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Color already exists for this design",
      });
    }

    const designName = designResult.rows[0].c_design_name;

    const skuName = `${designName}-${c_color_name}`
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const result = await pool.query(
      `
      UPDATE t_design_colors
      SET
        c_design_id=$1,
        c_color_name=$2,
        c_sku_name=$3,
        c_image_url=$4,
        c_stock=$5,
        c_updated_at=CURRENT_TIMESTAMP
      WHERE c_id=$6
      RETURNING *
      `,
      [c_design_id, c_color_name.trim(), skuName, c_image_url, c_stock, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE
exports.deleteDesignColor = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM t_design_colors
      WHERE c_id=$1
      RETURNING *
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    return res.json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
