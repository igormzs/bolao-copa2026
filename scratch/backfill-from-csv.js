const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const TEAM_NAME_PT = {
  Algeria: 'Argélia',
  Argentina: 'Argentina',
  Australia: 'Austrália',
  Austria: 'Áustria',
  Belgium: 'Bélgica',
  'Bosnia-Herzegovina': 'Bósnia-Herzegovina',
  'Bosnia & Herzegovina': 'Bósnia-Herzegovina',
  'ITA/NIR/WAL/BIH': 'Bósnia-Herzegovina',
  Brazil: 'Brasil',
  Canada: 'Canadá',
  'Cape Verde Islands': 'Cabo Verde',
  'Cabo Verde': 'Cabo Verde',
  Colombia: 'Colômbia',
  'Congo DR': 'Congo RD',
  'NCL/JAM/COD': 'Congo RD',
  Croatia: 'Croácia',
  Ecuador: 'Equador',
  Egypt: 'Egito',
  England: 'Inglaterra',
  France: 'França',
  Germany: 'Alemanha',
  Ghana: 'Gana',
  Haiti: 'Haiti',
  Iran: 'Irã',
  'IR Iran': 'Irã',
  Iraq: 'Iraque',
  'BOL/SUR/IRQ': 'Iraque',
  'Ivory Coast': 'Costa do Marfim',
  "Côte d'Ivoire": 'Costa do Marfim',
  Japan: 'Japão',
  Jordan: 'Jordânia',
  Mexico: 'México',
  Morocco: 'Marrocos',
  Netherlands: 'Países Baixos',
  'New Zealand': 'Nova Zelândia',
  Norway: 'Noruega',
  Panama: 'Panamá',
  Paraguay: 'Paraguai',
  Portugal: 'Portugal',
  Qatar: 'Catar',
  'Saudi Arabia': 'Arábia Saudita',
  Scotland: 'Escócia',
  Senegal: 'Senegal',
  'South Africa': 'África do Sul',
  'South Korea': 'Coreia do Sul',
  'Korea Republic': 'Coreia do Sul',
  'DEN/MKD/CZE/IRL': 'República Checa',
  'Czechia': 'República Checa',
  'Czech Republic': 'República Checa',
  'TUR/ROU/SVK/KOS': 'Turquia',
  'UKR/SWE/POL/ALB': 'Suécia',
  Spain: 'Espanha',
  Sweden: 'Suécia',
  Switzerland: 'Suíça',
  Tunisia: 'Tunísia',
  Turkey: 'Turquia',
  'United States': 'Estados Unidos',
  'USA': 'Estados Unidos',
  Uruguay: 'Uruguai',
  Uzbekistan: 'Uzbequistão',
};

function csvDateToIso(csvDate) {
  const [datePart, timePart] = csvDate.split(' ');
  const [day, month, year] = datePart.split('/');
  return `${year}-${month}-${day}T${timePart}:00Z`;
}

function translateTeam(name) {
  return TEAM_NAME_PT[name] ?? name;
}

function normalizeTeam(name) {
  if (!name) return '';
  return name.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, ' ');
}

function teamMatches(dbTeam, csvTeam) {
  const translatedCsv = translateTeam(csvTeam);
  const t1 = normalizeTeam(dbTeam);
  const t2 = normalizeTeam(translatedCsv);
  
  if (!t1 || !t2) return false;
  if (t1.includes(t2) || t2.includes(t1)) return true;
  
  const words1 = t1.split(' ').filter(w => w.length > 2);
  const words2 = t2.split(' ').filter(w => w.length > 2);
  for (const w of words1) {
    if (words2.includes(w)) return true;
  }
  return false;
}

function getCityFromLocation(loc) {
  if (!loc) return null;
  const l = loc.toLowerCase();
  if (l.includes('mexico')) return 'Cidade do México';
  if (l.includes('guadalajara')) return 'Guadalajara';
  if (l.includes('monterrey')) return 'Monterrey';
  if (l.includes('toronto')) return 'Toronto';
  if (l.includes('vancouver')) return 'Vancouver';
  if (l.includes('atlanta')) return 'Atlanta';
  if (l.includes('boston')) return 'Boston';
  if (l.includes('dallas')) return 'Dallas';
  if (l.includes('houston')) return 'Houston';
  if (l.includes('kansas')) return 'Kansas City';
  if (l.includes('los angeles')) return 'Los Angeles';
  if (l.includes('miami')) return 'Miami';
  if (l.includes('new york') || l.includes('new jersey')) return 'Nova York';
  if (l.includes('philadelphia')) return 'Filadélfia';
  if (l.includes('san francisco')) return 'San Francisco';
  if (l.includes('seattle')) return 'Seattle';
  return loc;
}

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
    if (m) env[m[1]] = (m[2] || '').replace(/['"]/g, '').trim();
  });

  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing required env variables');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // 1. Read and parse CSV
  const csvPath = path.join(__dirname, 'wc2026-schedule.csv');
  if (!fs.existsSync(csvPath)) {
    console.error('CSV schedule file not found at scratch/wc2026-schedule.csv');
    process.exit(1);
  }

  const csvContent = fs.readFileSync(csvPath, 'utf8');
  const csvLines = csvContent.split('\n').map(l => l.trim()).filter(Boolean);
  
  const csvMatches = [];
  for (let i = 1; i < csvLines.length; i++) {
    const cols = csvLines[i].split(',');
    if (cols.length < 6) continue;
    csvMatches.push({
      matchNumber: cols[0],
      roundNumber: cols[1],
      date: csvDateToIso(cols[2]),
      location: cols[3],
      homeTeam: cols[4],
      awayTeam: cols[5],
      group: cols[6]
    });
  }

  console.log(`Parsed ${csvMatches.length} matches from CSV.`);

  // 2. Fetch all matches from Supabase
  const { data: dbMatches, error: dbError } = await supabase
    .from('matches')
    .select('id, external_id, match_date, home_team, away_team');

  if (dbError) {
    console.error('Error fetching matches from DB:', dbError.message);
    process.exit(1);
  }

  console.log(`Fetched ${dbMatches.length} matches from Supabase.`);

  let matchedCount = 0;
  let updatedCount = 0;

  for (const dbMatch of dbMatches) {
    const dbIso = new Date(dbMatch.match_date).toISOString().slice(0, 13); // compare YYYY-MM-DDTHH (more flexible for slight date offsets)
    
    // Find matching CSV fixture
    let candidates = csvMatches.filter(m => m.date.startsWith(dbIso));
    
    let matchedCsv = null;
    if (candidates.length === 1) {
      matchedCsv = candidates[0];
    } else if (candidates.length > 1) {
      // Find candidate where teams overlap
      matchedCsv = candidates.find(c => 
        teamMatches(dbMatch.home_team, c.homeTeam) || 
        teamMatches(dbMatch.away_team, c.awayTeam) ||
        teamMatches(dbMatch.home_team, c.awayTeam) || 
        teamMatches(dbMatch.away_team, c.homeTeam)
      );
    }

    // Try fuzzy search across all CSV matches if date didn't match perfectly
    if (!matchedCsv) {
      matchedCsv = csvMatches.find(c => 
        (teamMatches(dbMatch.home_team, c.homeTeam) && teamMatches(dbMatch.away_team, c.awayTeam)) ||
        (teamMatches(dbMatch.home_team, c.awayTeam) && teamMatches(dbMatch.away_team, c.homeTeam))
      );
    }

    if (matchedCsv) {
      matchedCount++;
      const city = getCityFromLocation(matchedCsv.location);
      
      const { error: updateError } = await supabase
        .from('matches')
        .update({ venue: city })
        .eq('id', dbMatch.id);

      if (updateError) {
        console.error(`Error updating match ${dbMatch.id} (${dbMatch.home_team} vs ${dbMatch.away_team}):`, updateError.message);
      } else {
        updatedCount++;
      }
    } else {
      console.warn(`Could not match: ${dbMatch.home_team} vs ${dbMatch.away_team} on ${dbMatch.match_date}`);
    }
  }

  console.log(`Matched ${matchedCount}/${dbMatches.length} matches.`);
  console.log(`Successfully updated ${updatedCount} matches with their host city!`);
}

run().catch(console.error);
