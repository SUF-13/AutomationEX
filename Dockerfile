# The tag must match the @playwright/test version in package-lock.json: the image carries that version's browsers.
FROM mcr.microsoft.com/playwright:v1.65.1-noble

# The tests visit a third-party site, so they do not run as root.
WORKDIR /app
RUN chown pwuser:pwuser /app
USER pwuser

# Dependencies first, so editing tests does not reinstall them.
COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci

COPY --chown=pwuser:pwuser . .

# One worker, two retries, and no stray test.only (see playwright.config.js).
ENV CI=true

# Extra arguments replace the command: docker run <image> npx playwright test --project=api
CMD ["npx", "playwright", "test"]
