const mqtt = require("mqtt");

console.log("Simulator starting...");

const client = mqtt.connect("mqtt://broker.hivemq.com");

client.on("connect", () => {
  console.log(" Simulator MQTT connected");

  setInterval(() => {
    const data = {
      voltage: Number((220 + Math.random() * 5).toFixed(2)),
      current: Number((5 + Math.random() * 2).toFixed(2)),
      power: Number((1 + Math.random()).toFixed(2)),
      energy: Number((1000 + Math.random() * 10).toFixed(2))
    };

    client.publish(
      "DATA/PM/PANEL_LANTAI_1",
      JSON.stringify(data)
    );

    client.publish(
      "DATA/PM/PANEL_LANTAI_2",
      JSON.stringify(data)
    );

    client.publish(
      "DATA/PM/PANEL_LANTAI_3",
      JSON.stringify(data)
    );

    console.log("data terkirim:", data);

  }, 5000); // tiap 5 detik
});

client.on("error", (err) => {
  console.error(" MQTT error:", err);
});
