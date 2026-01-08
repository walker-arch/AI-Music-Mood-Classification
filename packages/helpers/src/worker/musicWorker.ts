import { Worker } from "bullmq";
import axios from "axios";
import { connection } from '../queue/bullMQ';
import prisma from "@repo/db";

new Worker(
  "music-classify",
  async (job) => {
    const { fileId, audioUrl, title, artist, duration, language } = job.data;

    const py_response = await axios.post(
      "http://localhost:3013/classify/audio-url",
      { url: audioUrl },
      { timeout: 60_000 }
    );

    const { mood } = py_response.data;

    // Store to DB
    const song = await prisma.song.create({
      data: {
        title,
        artist,
        duration,
        language,
        mood,
        fileId,
      },
    });

    // Playlist logic (business rules live here)
    await axios.post(
      "http://localhost:3014/system",
      { songId: song.id, mood },
      { timeout: 30_000 }
    );

    // update song isProcessed status
    await prisma.song.update({
      where: { id: song.id },
      data: { isProcessed: true },
    });

    return { success: true };
  },
  { connection }
);
