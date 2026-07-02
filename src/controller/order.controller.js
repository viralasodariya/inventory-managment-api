const pool = require("../config/db");

exports.uploadOrder = async (req, res) => {
  try {
    const { c_company_name, c_total_qty, items } = req.body;

    if (!c_company_name) {
      return res.status(400).json({
        success: false,
        message: "Company name is required",
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Items are required",
      });
    }

    // Save Order Header
    const orderResult = await pool.query(
      `
      INSERT INTO t_orders
      (
        c_company_name,
        c_total_qty
      )
      VALUES
      ($1,$2)
      RETURNING *
      `,
      [c_company_name, c_total_qty],
    );

    const orderId = orderResult.rows[0].c_id;

    // Loop all items
    for (const item of items) {
      const sku = item.c_sku_name.trim().toUpperCase();
      const qty = Number(item.c_qty);

      // Find SKU
      const skuResult = await pool.query(
        `
        SELECT
          c_id,
          c_design_id,
          c_sku_name,
          c_stock
        FROM t_design_colors
        WHERE UPPER(c_sku_name)=UPPER($1)
        `,
        [sku],
      );

      if (skuResult.rows.length === 0) {
        continue;
      }

      const color = skuResult.rows[0];

      const beforeStock = Number(color.c_stock);
      const afterStock = beforeStock - qty;

      // Update Stock
      await pool.query(
        `
        UPDATE t_design_colors
        SET
          c_stock=$1,
          c_updated_at=CURRENT_TIMESTAMP
        WHERE c_id=$2
        `,
        [afterStock, color.c_id],
      );

      // Save Order Detail
      await pool.query(
        `
        INSERT INTO t_order_details
        (
          c_order_id,
          c_design_color_id,
          c_design_id,
          c_sku_name,
          c_qty,
          c_stock_before,
          c_stock_after
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7)
        `,
        [
          orderId,
          color.c_id,
          color.c_design_id,
          color.c_sku_name,
          qty,
          beforeStock,
          afterStock,
        ],
      );
    }

    return res.status(201).json({
      success: true,
      message: "Order saved successfully.",
      order_id: orderId,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
