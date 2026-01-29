const influx = require("../config/influx");

exports.realtime = async (req, res) => {
  try {
    const panel = req.params.panel;

    console.log(`Fetching realtime data for panel: ${panel}`);

    const queryApi = influx.getQueryApi(process.env.INFLUXDB_ORG);

    const fluxQuery = `
      from(bucket: "${process.env.INFLUXDB_BUCKET}")
        |> range(start: -10m)
        |> filter(fn: (r) => r._measurement == "power_meter")
        |> filter(fn: (r) => r.panel == "${panel}")
        |> last()
    `;

    console.log("🔍 Executing Flux query...");

    const result = {};
    let hasError = false;
    let rowCount = 0;

    queryApi.queryRows(fluxQuery, {
      next(row, meta) {
        const o = meta.toObject(row);
        console.log(`Row ${++rowCount}:`, o._field, "=", o._value);
        result[o._field] = o._value;
      },

      error(error) {
        console.error("InfluxDB query error:", error);
        hasError = true;
        if (!res.headersSent) {
          return res.status(500).json({
            error: "InfluxDB query failed",
            message: error.message,
            details: error.toString()
          });
        }
      },

      complete() {
        if (!hasError && !res.headersSent) {
          // Cek apakah ada data
          if (Object.keys(result).length === 0) {
            console.log("No data found for panel:", panel);
            return res.status(404).json({
              error: "No data found",
              panel: panel,
              message: `No data found for panel "${panel}" in the last 10 minutes`,
              suggestion: "Check if the panel name is correct or if data is being sent to InfluxDB"
            });
          }

          console.log(" Query completed successfully");
          console.log(" Result:", result);

          return res.json({
            success: true,
            panel: panel,
            data: result,
            timestamp: new Date().toISOString()
          });
        }
      }
    });

  } catch (err) {
    console.error("Controller error:", err);
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal Server Error",
        message: err.message
      });
    }
  }
};