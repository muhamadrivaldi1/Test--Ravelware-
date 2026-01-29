require('dotenv').config();
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

const influxDB = new InfluxDB({
  url: process.env.INFLUXDB_URL,
  token: process.env.INFLUXDB_TOKEN,
});

const writeApi = influxDB.getWriteApi(
  process.env.INFLUXDB_ORG, 
  process.env.INFLUXDB_BUCKET
);

async function writeSampleData() {
  try {
    console.log(' Writing sample data to InfluxDB...\n');

    // Data untuk panel1
    const point1 = new Point('power_meter')
      .tag('panel', 'panel1')
      .floatField('voltage', 220.5)
      .floatField('current', 5.2)
      .floatField('power', 1146.6)
      .floatField('energy', 25.5)
      .timestamp(new Date());

    writeApi.writePoint(point1);

    // Data untuk panel2
    const point2 = new Point('power_meter')
      .tag('panel', 'panel2')
      .floatField('voltage', 218.3)
      .floatField('current', 4.8)
      .floatField('power', 1047.8)
      .floatField('energy', 22.1)
      .timestamp(new Date());

    writeApi.writePoint(point2);

    // Data untuk panel3
    const point3 = new Point('power_meter')
      .tag('panel', 'panel3')
      .floatField('voltage', 221.7)
      .floatField('current', 6.1)
      .floatField('power', 1352.4)
      .floatField('energy', 30.2)
      .timestamp(new Date());

    writeApi.writePoint(point3);

    await writeApi.close();
    
    console.log(' Sample data written successfully!\n');
    console.log(' Now you can test these endpoints:');
    console.log('   GET http://localhost:3000/api/realtime/PANEL_LANTAI_1');
    console.log('   GET http://localhost:3000/api/realtime/PANEL_LANTAI_2');
    console.log('   GET http://localhost:3000/api/realtime/PANEL_LANTAI_3');

  } catch (error) {
    console.error(' Error writing data:', error.message);
    console.error(error);
  }
}

writeSampleData();