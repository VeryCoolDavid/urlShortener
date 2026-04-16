export async function checkRateLimit(supabase, ip, action) {
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
  
    const { count } = await supabase
      .from("request_logs")
      .select("*", { count: "exact", head: true })
      .eq("ip", ip)
      .eq("action", action)
      .gte("created_at", oneMinuteAgo.toISOString());
  
    return count;
  }