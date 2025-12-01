// Health check endpoint for Docker/Coolify
// Returns 200 OK if the server is running

export async function GET() {
  return new Response(JSON.stringify({ status: "ok" }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
