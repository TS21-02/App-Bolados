import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://hyysolbfklljtktxboet.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5eXNvbGJma2xsanRrdHhib2V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNzEyMDcsImV4cCI6MjA4NzY0NzIwN30.7E9e238j_LjGME9B9ChqRIJcpAXcoyPnDnNDAiqxNuY";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
