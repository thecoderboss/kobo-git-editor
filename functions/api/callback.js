export async function onRequestGet(context) {
  var url = new URL(context.request.url);
  var code = url.searchParams.get("code");

  if (!code) {
    return new Response("Missing GitHub OAuth code.", { status: 400 });
  }

  var clientId = context.env.GITHUB_CLIENT_ID;
  var clientSecret = context.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return new Response("Server missing GitHub OAuth environment variables.", { status: 500 });
  }

  // Exchange the temporary code for a GitHub access token
  var tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "User-Agent": "Kobo-GitHub-Editor"
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code: code
    })
  });

  var tokenData = await tokenResponse.json();

  if (tokenData.error || !tokenData.access_token) {
    return new Response("GitHub OAuth Error: " + (tokenData.error_description || "Unknown error"), { status: 400 });
  }

  // Redirect back to the app root with the token in the URL hash (#)
  // Using '#' ensures the token stays in the browser and isn't logged in server URLs
  var redirectUrl = url.origin + "/#token=" + encodeURIComponent(tokenData.access_token);
  return Response.redirect(redirectUrl, 302);
}
