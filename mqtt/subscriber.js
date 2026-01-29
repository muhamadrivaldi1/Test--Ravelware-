const mqtt = require("mqtt");
const influx = require("../config/influx");
const { Point } = require("@influxdata/influxdb-client");

require("dotenv").config();

const writeApi = influx.getWriteApi(
  process.env.INFLUXDB_ORG,
  process.env.INFLUXDB_BUCKET
);

writeApi.useDefaultTags({ source: "mqtt" });

const client = mqtt.connect(process.env.MQTT_BROKER);

client.on("connect", () => {
  console.log("MQTT connected to:", process.env.MQTT_BROKER);
  client.subscribe("DATA/PM/#", (err) => {
    if (err) {
      console.error("Subscribe error:", err);
    } else {
      console.log("Subscribed to DATA/PM/#\n");
    }
  });
});

client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());

    let panel = "";

    if (topic.includes("LANTAI_1")) panel = "PANEL_LANTAI_1";
    if (topic.includes("LANTAI_2")) panel = "PANEL_LANTAI_2";
    if (topic.includes("LANTAI_3")) panel = "PANEL_LANTAI_3";

    const point = new Point("power_meter")
      .tag("panel", panel)
      .floatField("voltage", parseFloat(data.voltage))
      .floatField("current", parseFloat(data.current))
      .floatField("power", parseFloat(data.power))      
      .floatField("energy", parseFloat(data.energy))    
      .timestamp(new Date());

    writeApi.writePoint(point);

    console.log(`   [${new Date().toISOString()}] Data from ${panel}:`);
    console.log(`   Voltage: ${data.voltage}V, Current: ${data.current}A`);
    console.log(`   Power: ${data.power}W, Energy: ${data.energy}Wh\n`);

  } catch (err) {
    console.error(" MQTT parse error:", err);
  }
});

client.on("error", (error) => {
  console.error("MQTT Error:", error);
});

setInterval(async () => {
  try {
    await writeApi.flush();
  } catch (error) {
    console.error("❌ Flush error:", error.message);
  }
}, 5000);

process.on("SIGINT", async () => {
  console.log("\n Shutting down MQTT service...");
  try {
    await writeApi.close();
    client.end();
    console.log("MQTT service stopped");
    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error);
    process.exit(1);
  }
});

console.log(" MQTT service started...");
console.log(" Listening for data from MQTT broker...\n");