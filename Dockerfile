FROM node:26-trixie-slim
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install --global pnpm@10.14.0 && pnpm install --prod --frozen-lockfile --ignore-scripts
COPY bridge/bridge.ts bridge/stdio.ts bridge/tools.json bridge/demo.ts bridge/templates.ts ./bridge/
COPY bridge/demo/templates.json bridge/demo/guides.json ./bridge/demo/
USER node
ENTRYPOINT ["node", "bridge/stdio.ts"]
