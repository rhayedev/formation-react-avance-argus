import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, ViteDevServer } from "vite";
import { generateRooms } from "../src/data/generateRooms.ts";
import type { GameEvent, Room } from "../src/types.ts";

/**
 * API mock d'Argus, branchée sur le serveur Vite (dev et preview) : `npm run dev`
 * suffit, aucun second processus à lancer.
 *
 *   GET   /api/rooms                              liste des salles
 *   GET   /api/rooms/:id                          une salle
 *   POST  /api/rooms/:id/hints                    envoie un indice   { message }
 *   PATCH /api/rooms/:id/puzzles/:puzzleId        change le statut   { status }
 *   GET   /api/_chaos?rate=0.5                    fait échouer 50 % des écritures
 *   GET   /api/_reset                             remet les données à zéro
 *
 * Un faux "capteur" ajoute un événement à une salle aléatoire toutes les 1,5 s,
 * comme le simulateur côté client du jour 2 (qui disparaît en TP8).
 * Latence artificielle : 300 à 700 ms, pour rendre visibles les états de chargement.
 */

const EVENT_MESSAGES = [
  "Porte ouverte",
  "Code entré sur le cadenas",
  "Capteur de pression déclenché",
  "Interrupteur actionné",
  "Tiroir secret ouvert",
];

const ROOM_COUNT = Number(process.env.ROOMS ?? 5);

function createInitialRooms(): Room[] {
  return structuredClone(generateRooms(ROOM_COUNT));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export function argusMockApi(): Plugin {
  let rooms = createInitialRooms();
  let failRate = 0;

  function addEvent(room: Room, message: string) {
    const event: GameEvent = { id: crypto.randomUUID(), message, timestamp: Date.now() };
    room.events.push(event);
    return event;
  }

  async function handle(req: IncomingMessage, res: ServerResponse, next: () => void) {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname.replace(/\/$/, "");
    const method = req.method ?? "GET";

    if (path === "/_chaos") {
      failRate = Math.min(1, Math.max(0, Number(url.searchParams.get("rate") ?? 0)));
      return send(res, 200, { failRate });
    }
    if (path === "/_reset") {
      rooms = createInitialRooms();
      failRate = 0;
      return send(res, 200, { ok: true, rooms: rooms.length });
    }

    await sleep(300 + Math.random() * 400);

    if (method === "GET" && path === "/rooms") {
      return send(res, 200, rooms);
    }

    const roomMatch = path.match(/^\/rooms\/([^/]+)$/);
    if (method === "GET" && roomMatch) {
      const room = rooms.find((r) => r.id === roomMatch[1]);
      return room ? send(res, 200, room) : send(res, 404, { error: "Salle introuvable" });
    }

    const hintMatch = path.match(/^\/rooms\/([^/]+)\/hints$/);
    if (method === "POST" && hintMatch) {
      if (Math.random() < failRate) return send(res, 500, { error: "Erreur serveur simulée" });
      const room = rooms.find((r) => r.id === hintMatch[1]);
      if (!room) return send(res, 404, { error: "Salle introuvable" });
      const body = await readJson(req);
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message) return send(res, 400, { error: "Message vide" });
      return send(res, 201, addEvent(room, `Indice : ${message}`));
    }

    const puzzleMatch = path.match(/^\/rooms\/([^/]+)\/puzzles\/([^/]+)$/);
    if (method === "PATCH" && puzzleMatch) {
      if (Math.random() < failRate) return send(res, 500, { error: "Erreur serveur simulée" });
      const room = rooms.find((r) => r.id === puzzleMatch[1]);
      const puzzle = room?.puzzles.find((p) => p.id === puzzleMatch[2]);
      if (!room || !puzzle) return send(res, 404, { error: "Énigme introuvable" });
      const body = await readJson(req);
      if (body.status !== "solved" && body.status !== "locked") {
        return send(res, 400, { error: "Statut invalide" });
      }
      puzzle.status = body.status;
      return send(res, 200, puzzle);
    }

    next();
  }

  function start(server: Pick<ViteDevServer, "httpServer" | "middlewares">) {
    server.middlewares.use("/api", (req, res, next) => {
      handle(req, res, next).catch((error: unknown) => {
        console.error("[argus-mock-api]", error);
        send(res, 500, { error: "Erreur interne du mock" });
      });
    });

    // Faux capteurs : un événement toutes les 1,5 s sur une salle aléatoire.
    const timer = setInterval(() => {
      if (rooms.length === 0) return;
      const room = rooms[Math.floor(Math.random() * rooms.length)];
      addEvent(room, EVENT_MESSAGES[Math.floor(Math.random() * EVENT_MESSAGES.length)]);
    }, 1500);
    // `unref` : le minuteur ne retient pas le processus (ex. quand Vitest charge cette config).
    timer.unref();
    server.httpServer?.on("close", () => clearInterval(timer));
  }

  return {
    name: "argus-mock-api",
    configureServer: start,
    configurePreviewServer: start,
  };
}
