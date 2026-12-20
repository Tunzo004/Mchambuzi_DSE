// Replace these public project settings with the values from your Supabase project.
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

window.mchambuziSupabase = null;
window.mchambuziSupabaseError = "Unganisha Supabase kwa kujaza anwani ya mradi na anon key kwenye js/supabase-client.js.";

const hasSupabaseConfig =
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY");

if (hasSupabaseConfig) {
  try {
    window.mchambuziSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storage: window.sessionStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    window.mchambuziSupabaseError = "";
  } catch (error) {
    window.mchambuziSupabaseError = "Supabase haikuweza kuanzishwa. Kagua URL na anon key kwenye usanidi.";
    console.error("Imeshindikana kuanzisha Supabase.", error);
  }
} else if (!window.supabase) {
  window.mchambuziSupabaseError = "Maktaba ya Supabase haikupatikana. Kagua muunganisho wa intaneti na ujaribu tena.";
}
