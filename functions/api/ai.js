export async function onRequestPost(context) {
  try {
    var body = await context.request.json();
    var instruction = (body.instruction || "Continue or improve this text").slice(0, 500);
    var currentText = (body.text || "").slice(0, 2500);

    if (!context.env || !context.env.AI) {
      return new Response(JSON.stringify({
        error: "Missing AI binding: Go to Cloudflare Settings -> Bindings -> Add Workers AI named AI, then redeploy."
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    var prompt = "Instruction: " + instruction + "\n\nCurrent file text:\n" + currentText;

    var aiRes = await context.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content: "You are a concise writing and coding assistant on an e-reader. Return ONLY the requested text or code output with no conversational filler."
        },
        { role: "user", content: prompt }
      ],
      max_tokens: 400
    });

    var reply = (aiRes && aiRes.response ? aiRes.response : "").trim();
    if (!reply) {
      return new Response(JSON.stringify({ error: "AI returned an empty response." }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ result: reply }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({
      error: "AI Error: " + (e && e.message ? e.message : String(e))
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
