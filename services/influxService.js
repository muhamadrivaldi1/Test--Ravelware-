const influx = require("../config/influx");
const { Point } = require("@influxdata/influxdb-client");

const writeApi = influx.getWriteApi(
  process.env.INFLUX_ORG,
  process.env.INFLUX_BUCKET
);

writeApi.useDefaultTags({ app: "energy-monitoring" });

function writePowerData(data) {
  const point = new Point("power_meter")
    .tag("panel", data.panel)
    .floatField("voltage", data.voltage)
    .floatField("current", data.current)
    .floatField("power_kw", data.power_kw)
    .floatField("energy_kwh", data.energy_kwh)
    .timestamp(new Date());

  writeApi.writePoint(point);
}

module.exports = {
  writePowerData
};
