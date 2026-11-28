# One image, one origin: the built React app and the API are served together, so a single address does everything.
# Build:  docker build -f review/Dockerfile --build-arg EDEN_COMMIT=$(git rev-parse --short HEAD) -t eden-designer-review .
FROM node:20-bookworm-slim AS web
WORKDIR /web
COPY frontend/package.json frontend/yarn.lock ./
RUN yarn install --non-interactive --ignore-engines --frozen-lockfile
COPY frontend/ ./
# Empty backend URL = same origin ("/api").
ENV REACT_APP_BACKEND_URL="" CI=false
RUN yarn build

FROM python:3.11-slim
WORKDIR /app
# Only what the API needs (the full requirements.txt carries unrelated packages).
RUN pip install --no-cache-dir fastapi==0.110.1 uvicorn==0.25.0 'python-dotenv>=1.0.1' pymongo==4.6.3 motor==3.3.1 'pydantic>=2.6.4' 'requests>=2.31.0'
COPY backend/ /app/backend/
COPY --from=web /web/build /app/build
ARG EDEN_COMMIT=unknown
ARG EDEN_BUILT_AT=unknown
ARG EDEN_VERSION=pilot-pt-review
ENV EDEN_COMMIT=$EDEN_COMMIT EDEN_BUILT_AT=$EDEN_BUILT_AT EDEN_VERSION=$EDEN_VERSION EDEN_SERVE_STATIC=/app/build
WORKDIR /app/backend
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/api/version')"
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8000"]
