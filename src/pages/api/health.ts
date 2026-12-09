import type { NextApiRequest, NextApiResponse } from "next";

// Liveness probe for the Docker HEALTHCHECK.
export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ ok: true });
}
