const mqtt = require("mqtt");

const client = mqtt.connect(process.env.MQTT_BROKER);

client.on("connect", () => {
  console.log(" MQTT connected");
});

module.exports = client;
