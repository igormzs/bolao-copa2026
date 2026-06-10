const fs = require('fs');
const path = require('path');

async function run() {
  const envPath = path.join(__dirname, '..', '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');
  const env = {};
  envContent.split('\n').forEach(line => {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (m) env[m[1]] = (m[2] || '').replace(/['"]/g, '').trim();
  });

  const apiKey = env.FOOTBALL_DATA_API_KEY;
  const res = await fetch('https://api.football-data.org/v4/matches/537327', {
    headers: { 'X-Auth-Token': apiKey }
  });

  const data = await res.json();
  console.log('Individual match details:', JSON.stringify(data, null, 2));
}

run().catch(console.error);
