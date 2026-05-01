import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// ── ENV DIAGNOSTIC (safe: logs presence, not values) ──
console.log('[ALF] Supabase ENV check:', {
    VITE_SUPABASE_URL: supabaseUrl ? '✅ Defined' : '❌ MISSING',
    VITE_SUPABASE_PUBLISHABLE_KEY: supabaseKey ? '✅ Defined' : '❌ MISSING',
});

export const supabase = createClient(supabaseUrl, supabaseKey);


export const uploadFile = (file) => { // Changed to export const
    return new Promise(async (resolve, reject) => {
        const timeStamp = Date.now();
        const fileName = `${timeStamp}-${file.name}`;

        const { data, error } = await supabase.storage
            .from("images") // There must be a Bucket with this name in the Dashboard
            .upload(fileName, file, {
                cacheControl: "3600",
                upsert: false,
            });

        if (error) {
            reject(error);
        } else {
            const { data: urlData } = supabase.storage
                .from("images")
                .getPublicUrl(fileName);
            resolve(urlData.publicUrl);
        }
    });
};
