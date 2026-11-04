import { createClient } from '@supabase/supabase-js';

const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL;

const serviceKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Error: Supabase URL and Service Role Key are required.');
  console.error('Run with: node --env-file=.env.local scripts/provision-admin.mjs <email-or-uuid>');
  process.exit(1);
}

const identifier = process.argv[2];
if (!identifier) {
  console.error('Usage: node --env-file=.env.local scripts/provision-admin.mjs <user-email-or-uuid>');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function provisionAdmin() {
  console.log(`\n--- Inklore Admin Provisioning ---`);
  console.log(`Target identifier: ${identifier}`);

  try {
    // 1. Fetch user from Supabase Auth
    const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) {
      throw new Error(`Failed to query auth users: ${listError.message}`);
    }

    const matchedUser = listData.users.find(
      (u) =>
        u.id.toLowerCase() === identifier.toLowerCase() ||
        u.email?.toLowerCase() === identifier.toLowerCase()
    );

    if (!matchedUser) {
      console.error(`\nNo user found with identifier "${identifier}".`);
      console.error(`Existing registered users in Supabase Auth:`);
      if (listData.users.length === 0) {
        console.error(` (No users found. Please register an account first at http://localhost:3000/auth/register)`);
      } else {
        listData.users.forEach((u) => console.error(` - ${u.email} (${u.id})`));
      }
      process.exit(1);
    }

    console.log(`\nFound registered user:`);
    console.log(`  UUID:  ${matchedUser.id}`);
    console.log(`  Email: ${matchedUser.email}`);

    // 2. Check / Update profile in public.profiles table
    const { data: profile, error: selectError } = await supabase
      .from('profiles')
      .select('id, name, role')
      .eq('id', matchedUser.id)
      .maybeSingle();

    if (selectError) {
      throw new Error(`Profile query error: ${selectError.message}`);
    }

    const userName =
      profile?.name ||
      matchedUser.user_metadata?.name ||
      matchedUser.email?.split('@')[0] ||
      'Admin';

    if (!profile) {
      // Insert profile with admin role
      const { error: insertError } = await supabase.from('profiles').insert({
        id: matchedUser.id,
        email: matchedUser.email,
        name: userName,
        role: 'admin',
      });
      if (insertError) {
        throw new Error(`Failed to create admin profile: ${insertError.message}`);
      }
    } else {
      // Update existing profile role to admin
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: 'admin' })
        .eq('id', matchedUser.id);
      if (updateError) {
        throw new Error(`Failed to escalate profile role: ${updateError.message}`);
      }
    }

    // 3. Confirm verified profile
    const { data: verifiedProfile } = await supabase
      .from('profiles')
      .select('id, name, role, email')
      .eq('id', matchedUser.id)
      .single();

    console.log(`\n[SUCCESS] Administrator successfully provisioned!`);
    console.log(`  Profile ID:   ${verifiedProfile?.id}`);
    console.log(`  Name:         ${verifiedProfile?.name}`);
    console.log(`  Email:        ${verifiedProfile?.email}`);
    console.log(`  Assigned Role: ${verifiedProfile?.role}`);
    console.log(`\nThis user can now access http://localhost:3000/admin with verified server-side RLS permissions.`);
  } catch (err) {
    console.error(`\nProvisioning failed:`, err.message || err);
    process.exit(1);
  }
}

provisionAdmin();
