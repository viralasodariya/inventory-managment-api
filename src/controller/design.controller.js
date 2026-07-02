const pool = require("../config/db");

//create design
exports.createDesign = async (req, res) => {
  try {
    const { c_design_name } = req.body;

    if (!c_design_name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Design name is required",
      });
    }

    // Check existing design
    const existing = await pool.query(
      `
      SELECT c_id
      FROM t_master_designs
      WHERE LOWER(c_design_name) = LOWER($1)
      `,
      [c_design_name.trim()],
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Design name already exists",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO t_master_designs
      (
        c_design_name
      )
      VALUES ($1)
      RETURNING *
      `,
      [c_design_name.trim()],
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL
exports.getDesigns = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM t_master_designs
      ORDER BY c_id DESC
    `);

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET BY ID
exports.getDesignById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM t_master_designs
      WHERE c_id=$1
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Design not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//update
exports.updateDesign = async (req, res) => {
  try {
    const { id } = req.params;
    const { c_design_name } = req.body;

    const existing = await pool.query(
      `
      SELECT c_id
      FROM t_master_designs
      WHERE LOWER(c_design_name) = LOWER($1)
      AND c_id <> $2
      `,
      [c_design_name.trim(), id],
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Design name already exists",
      });
    }

    const result = await pool.query(
      `
      UPDATE t_master_designs
      SET
        c_design_name = $1,
        c_updated_at = CURRENT_TIMESTAMP
      WHERE c_id = $2
      RETURNING *
      `,
      [c_design_name.trim(), id],
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE
exports.deleteDesign = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `
      DELETE FROM t_design_colors
      WHERE c_design_id = $1
      `,
      [id],
    );

    const result = await pool.query(
      `
      DELETE FROM t_master_designs
      WHERE c_id=$1
      RETURNING *
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Design not found",
      });
    }

    res.json({
      success: true,
      message: "Design deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
