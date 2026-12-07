/**
 * Variables públicas (seguras para el navegador).
 * Si no hay `.env.local`, se usa el proyecto de Supabase en la nube (URL y clave publicable son públicas).
 */
const CLOUD_URL = "https://kwufmbegcihphcqmrktb.supabase.co";
const CLOUD_PUBLISHABLE_KEY = "sb_publishable_NCwL5331IQ3Oqugv4USTsg_LXf8rQGq";

export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || CLOUD_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || CLOUD_PUBLISHABLE_KEY,
};
