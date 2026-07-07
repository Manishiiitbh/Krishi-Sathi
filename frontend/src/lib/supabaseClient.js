import { createClient } from '@supabase/supabase-js'

// ─── Dashboard Supabase (Store, Cart, Equipment, MCP) ───
const dashboardSupabaseUrl = 'https://kyfejurepqkekxnxzhjs.supabase.co'
const dashboardSupabaseKey = 'sb_publishable_O5jgHPBB0UTPBNokUspxdA_FyDEKTFP'
export const supabase = createClient(dashboardSupabaseUrl, dashboardSupabaseKey)

// ─── Crop Portal Supabase (Farmer/Store-Owner crop selling) ───
const cropPortalSupabaseUrl = 'https://bgppsvrorboexnkksfrk.supabase.co'
const cropPortalSupabaseKey = 'sb_publishable_lEycaekjhW3PbzT6HAHXtw_4Wdb2SKN'
export const cropSupabase = createClient(cropPortalSupabaseUrl, cropPortalSupabaseKey)