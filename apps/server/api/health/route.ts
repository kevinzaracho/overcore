// Health check endpoint for Docker/Coolify
// Returns 200 OK if the server is running

export async function GET() {
  return Response.json({ status: "ok" }, { status: 200 });
}
