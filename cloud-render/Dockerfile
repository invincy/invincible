FROM mcr.microsoft.com/playwright:v1.56.1-noble
ENV NODE_ENV=production HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_FFMPEG_PATH=/usr/bin/ffmpeg HYPERFRAMES_FFPROBE_PATH=/usr/bin/ffprobe PUPPETEER_SKIP_DOWNLOAD=1 PORT=8080
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-noto-core && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY cloud-render/package*.json cloud-render/
RUN cd cloud-render && npm ci --omit=dev
COPY creator/ creator/
COPY shared/ shared/
COPY cloud-render/ cloud-render/
CMD ["node", "cloud-render/server.mjs"]
