const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

async function run() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('.env.local not found');
    process.exit(1);
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const env = {};
  envContent.split('\n').forEach(line => {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (m) {
      let value = m[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
      env[m[1]] = value.trim();
    }
  });

  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const apiKey = env.FOOTBALL_DATA_API_KEY;

  if (!supabaseUrl || !supabaseKey || !apiKey) {
    console.error('Missing required env variables');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  console.log('Fetching matches from football-data.org...');
  const res = await fetch('https://api.football-data.org/v4/competitions/WC/matches', {
    headers: { 'X-Auth-Token': apiKey }
  });

  if (!res.ok) {
    console.error(`API error: ${res.status}`);
    process.exit(1);
  }

  const data = await res.json();
  console.log(`Found ${data.matches.length} matches. Updating database...`);

  function getCityFromVenue(venue) {
    if (!venue) return null;
    const v = venue.toLowerCase();
    if (v.includes('azteca') || v.includes('mexico') || v.includes('méxico')) return 'Cidade do México';
    if (v.includes('akron') || v.includes('guadalajara') || v.includes('zapopan')) return 'Guadalajara';
    if (v.includes('bbva') || v.includes('monterrey') || v.includes('guadalupe')) return 'Monterrey';
    if (v.includes('bmo') || v.includes('toronto')) return 'Toronto';
    if (v.includes('bc place') || v.includes('vancouver')) return 'Vancouver';
    if (v.includes('mercedes') || v.includes('atlanta')) return 'Atlanta';
    if (v.includes('gillette') || v.includes('boston') || v.includes('foxborough')) return 'Boston';
    if (v.includes('at&t') || v.includes('att ') || v.includes('dallas') || v.includes('arlington')) return 'Dallas';
    if (v.includes('nrg') || v.includes('houston')) return 'Houston';
    if (v.includes('arrowhead') || v.includes('kansas')) return 'Kansas City';
    if (v.includes('sofi') || v.includes('los angeles') || v.includes('inglewood')) return 'Los Angeles';
    if (v.includes('hard rock') || v.includes('miami')) return 'Miami';
    if (v.includes('metlife') || v.includes('new york') || v.includes('new jersey') || v.includes('east rutherford')) return 'Nova York';
    if (v.includes('lincoln') || v.includes('philadelphia') || v.includes('filadelfia')) return 'Filadélfia';
    if (v.includes('levi') || v.includes('san francisco') || v.includes('santa clara')) return 'San Francisco';
    if (v.includes('lumen') || v.includes('seattle')) return 'Seattle';
    return venue;
  }

  let updated = 0;
  for (const m of data.matches) {
    const city = getCityFromVenue(m.venue);
    if (!city) continue;

    const { data: updatedRows, error } = await supabase
      .from('matches')
      .update({ venue: city })
      .eq('external_id', m.id)
      .select('id');

    if (error) {
      console.error(`Error updating match ${m.id}:`, error.message);
    } else if (updatedRows && updatedRows.length > 0) {
      updated++;
    }
  }

  console.log(`Successfully backfilled ${updated} matches with their city!`);
}

run().catch(console.error);
