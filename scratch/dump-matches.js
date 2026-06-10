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
  const res = await fetch('https://api.football-data.org/v4/competitions/WC/matches', {
    headers: { 'X-Auth-Token': apiKey }
  });

  const data = await res.json();
  const list = data.matches.map(m => ({
    id: m.id,
    matchday: m.matchday,
    stage: m.stage,
    group: m.group,
    date: m.utcDate,
    home: m.homeTeam.name,
    away: m.awayTeam.name
  })).sort((a,b) => new Date(a.date) - new Date(b.date));

  fs.writeFileSync(path.join(__dirname, 'all-api-matches.json'), JSON.stringify(list, null, 2));
  console.log('Saved all matches to scratch/all-api-matches.json');
}

run().catch(console.error);
