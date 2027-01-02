export async function onRequestPost(context) {
  try {
    var body = await context.request.json();
    var instruction = (body.instruction || "Continue or improve this text").slice(0, 500);
    var currentText = (body.text || "").slice(0, 2500);

    if (!context.env.AI) {
      return new Response(JSON.stringify({ error: "AI binding not enabled in Cloudflare." }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    var prompt = "Instruction: " + instruction + "\n\nCurrent file text:\n" + currentText;

    var aiRes = await context.env.AI.run("@cf/meta/llama-3.1-8b-instruct-fp8", {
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
    return new Response(JSON.stringify({ result: reply }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "AI request failed." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
