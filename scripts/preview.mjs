import { preview } from "vite";

const server = await preview({
  configFile: false,
  root: process.cwd(),
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
});

server.printUrls();
