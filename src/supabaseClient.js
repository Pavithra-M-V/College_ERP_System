import { createClient } from "@supabase/supabase-js";

// 🔑 Replace these with your actual values
const supabaseUrl = "https://txdldiifnzzlxgjrgudv.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR4ZGxkaWlmbnp6bHhnanJndWR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyNzU2NzgsImV4cCI6MjA5MDg1MTY3OH0.nq9PwBgPMpXqv9JAfE6IPzCePlhurkF5bzV3NRVWwYg";

// ✅ Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);