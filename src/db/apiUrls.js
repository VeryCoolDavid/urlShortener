import { supabase } from "../lib/supabase/client";
import { SUPABASE_URL } from "../lib/supabase/client";
import { getUserLocation } from "../utils/getIP";
import { checkRateLimit } from "../utils/rateLimit";

export async function getUrls(user_id) {
  const { data, error } = await supabase
    .from("urls_table")
    .select("*")
    .eq("user_id", user_id);

  if (error) {
    console.log(error.message);
    throw new Error("Unable to load url");
  }
  return data;
}

export async function getUrl({ id, user_id }) {
  const { data, error } = await supabase
    .from("urls_table")
    .select("*")
    .eq("id", id)
    .eq("user_id", user_id)
    .single();

  if (error) {
    console.log(error.message);
    throw new Error("Short Url not found");
  }
  return data;
}

export async function deleteUrl(id) {
  const { data, error } = await supabase
    .from("urls_table")
    .delete()
    .eq("id", id);

  if (error) {
    console.error(error);
    throw new Error("Unable to delete Url");
  }

  return data;
}

export async function getLongUrl(id) {
  let { data: shortLinkData, error: shortLinkError } = await supabase
    .from("urls_table")
    .select("id, original")
    .or(`short_url.eq.${id},custom_url.eq.${id}`)
    .single();

  if (shortLinkError && shortLinkError.code !== "PGRST116") {
    console.error("Error fetching short link:", shortLinkError);
    return;
  }

  return shortLinkData;
}

export async function createUrl(
  { title, longUrl, customUrl, user_id },
  qrcode
) {
  // Get user IP
  const { ip } = await getUserLocation();

  // Check rate limit (10 requests per minute)
  const count = await checkRateLimit(supabase, ip, "create_url");

  if (count >= 10) {
    throw new Error("Too many requests. Try again after 1 minute.");
  }
  const short_url = Math.random().toString(36).substring(2, 6);
  const fileName = `qr-${short_url}`;

  const { error: storageError } = await supabase.storage
    .from("qrs")
    .upload(fileName, qrcode);

  if (storageError) throw new Error(storageError.message);

  const qr = `${SUPABASE_URL}/storage/v1/object/public/qrs/${fileName}`;

  const { data, error } = await supabase
    .from("urls_table")
    .insert([
      {
        title,
        user_id,
        original: longUrl,
        custom_url: customUrl || null,
        short_url,
        qr,
      },
    ])
    .select();

  if (error) {
    console.error(error);
    throw new Error("Error creating short URL");
  }
  // Log request AFTER success
  await supabase.from("request_logs").insert({
    ip,
    action: "create_url",
  });
  return data;
}
