import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamChatCompletion } from "@lovable.dev/ai-gateway";
import { z } from "zod";

const vehicleSchema = z.object({
  id: z.number().int().nonnegative(),
  type: z.string().min(1).max(24),
  lane: z.number().int().min(0).max(2),
  targetLane: z.number().int().min(0).max(2),
  speed: z.number().min(0).max(400),
  gapAhead: z.number().min(-100).max(500),
  state: z.enum(["idle", "accelerating", "changing"]),
});

const requestSchema = z.object({
  vehicles: z.array(vehicleSchema).max(8),
  player: z.object({
    lane: z.number().int().min(0).max(2),
    speed: z.number().min(0).max(400),
  }),
});

const decisionSchema = z.object({
  decisions: z
    .array(
      z.object({
        id: z.number().int().nonnegative(),
        lane: z.number().int().min(0).max(2),
        pace: z.number().min(-0.08).max(0.12),
      }),
    )
    .max(8),
});

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  return (
    (!origin || origin === new URL(request.url).origin) &&
    (!fetchSite || ["same-origin", "same-site", "none"].includes(fetchSite))
  );
}

function extractJson(text: string) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as unknown;
}

export const Route = createFileRoute("/api/traffic")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!sameOrigin(request)) return Response.json({ decisions: [] }, { status: 403 });

        let input: z.infer<typeof requestSchema>;
        try {
          input = requestSchema.parse(await request.json());
        } catch {
          return Response.json({ decisions: [] }, { status: 400 });
        }

        try {
          const stream = await streamChatCompletion({
            model: "google/gemini-3.8-flash",
            messages: [
              {
                role: "system",
                content:
                  "You are the high-level planner for highway traffic vehicles. Return only JSON with this shape: {\"decisions\":[{\"id\":number,\"lane\":0|1|2,\"pace\":number}]}. Choose an adjacent lane or the current lane for each vehicle. Never suggest reversing, stopping, or abandoning a changing maneuver. For state=changing, lane must equal targetLane. Prefer smooth overtakes with large gaps; heavy trucks and buses should change lanes conservatively. pace is a cruise-speed multiplier adjustment from -0.08 to 0.12. Include at most one decision per supplied vehicle.",
              },
              { role: "user", content: JSON.stringify(input) },
            ],
            response_format: { type: "json_object" },
            temperature: 0.2,
            max_tokens: 1600,
          });

          let text = "";
          for await (const event of stream) {
            if (!("choices" in event)) continue;
            for (const choice of event.choices) {
              const content = choice.delta.content;
              if (typeof content === "string") text += content;
            }
          }

          const result = decisionSchema.parse(extractJson(text));
          const validIds = new Set(input.vehicles.map((vehicle) => vehicle.id));
          return Response.json(
            { decisions: result.decisions.filter((decision) => validIds.has(decision.id)) },
            { headers: { "Cache-Control": "no-store" } },
          );
        } catch (error) {
          console.error(
            "Traffic planning unavailable:",
            error instanceof GatewayError
              ? error.code
              : error instanceof Error
                ? `${error.name}: ${error.message}`
                : "invalid response",
          );
          return Response.json({ decisions: [] }, { headers: { "Cache-Control": "no-store" } });
        }
      },
    },
  },
});
