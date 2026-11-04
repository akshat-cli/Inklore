import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const client = createClient(url, serviceKey);

async function inspectProfiles() {
  const { data, error } = await client.from('profiles').select('*').limit(1);
  console.log('Select * from profiles result:', { data, error });
}

inspectProfiles();
