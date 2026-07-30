import { createClient } from '$lib/supabaseClient';

export async function load({ data, depends }) {
    depends('supabase:auth');
    const supabase = createClient();
    return { supabase, session: data.session };
}