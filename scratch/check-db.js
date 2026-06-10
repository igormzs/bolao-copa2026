const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

async function run() {
  const envPath = path.join(__dirname, '..', '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');
  const env = {};
  envContent.split('\n').forEach(line => {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (m) env[m[1]] = (m[2] || '').replace(/['"]/g, '').trim();
  });

  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  
  const { data: countData, error: countError } = await supabase
    .from('matches')
    .select('id', { count: 'exact', head: true });

  if (countError) {
    console.error('Error fetching count:', countError);
    return;
  }
  
  console.log('Total matches in DB:', countData ? countData.length : 0);

  const { data: sample, error: sampleError } = await supabase
    .from('matches')
    .select('*')
    .limit(3);

  if (sampleError) {
    console.error('Error fetching sample:', sampleError);
    return;
  }

  console.log('Sample matches:', JSON.stringify(sample, null, 2));
}

run().catch(console.error);
