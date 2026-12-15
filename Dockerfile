# Lastbook's library server (server.py) for StartOS.
#
# This follows upstream's own container build (packaging/docker/Dockerfile in the Lastbook repository) and adds one
# small patch (patches/), so the server answers on the .local, .onion and domain addresses StartOS gives it.
# Updating Lastbook: change LASTBOOK_COMMIT (see UPDATING.md).

# --- Source: upstream at a fixed commit, with our patch applied ---------------------------------------------------
FROM python:3.12-slim-bookworm@sha256:44cf1793efa7c7a476bb0f2cff81443f4a072c90c1cb127e2924933daa3e8c64 AS source
ARG LASTBOOK_COMMIT=fd72652e15613b083bf63d1e96d0c347435d93e8
RUN apt-get update \
 && apt-get install -y --no-install-recommends git ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /src
RUN git init -q . \
 && git remote add origin https://github.com/Immortal-Protocols/lastbook.git \
 && git fetch -q --depth 1 origin "$LASTBOOK_COMMIT" \
 && git checkout -q FETCH_HEAD
COPY patches/ /patches/
RUN git apply --verbose /patches/*.patch

# --- The image StartOS runs ----------------------------------------------------------------------------------------
FROM python:3.12-slim-bookworm@sha256:44cf1793efa7c7a476bb0f2cff81443f4a072c90c1cb127e2924933daa3e8c64

# poppler-utils: pdftotext for PDF text. curl: handy for `/api/setup/*` checks from a shell. ca-certificates: pip.
# (socat, which upstream adds for forwarding to a model server, is not needed: this package does not set that up.)
RUN apt-get update \
 && apt-get install -y --no-install-recommends poppler-utils curl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# The same wheels as upstream's Linux package and container: keyword search, no onnxruntime. All of them publish
# x86_64 and aarch64 wheels for Python 3.12.
COPY --from=source /src/packaging/linux/requirements_linux.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt && rm /tmp/requirements.txt

# Only what the server runs, the same paths upstream's image copies.
WORKDIR /opt/lastbook
COPY --from=source /src/server.py /src/assistant.py /src/retrieval.py /src/llm_local.py /src/LICENSE /src/THIRD_PARTY_NOTICES.md ./
COPY --from=source /src/engine/ engine/
COPY --from=source /src/web/ web/
COPY --from=source /src/content/ content/
COPY --from=source /src/packaging/docker/ packaging/docker/

# /data is the StartOS `main` volume. It holds LastbookData/ (the library) and setup's work folder beside it, so a new
# library can be switched in with one rename; and config/ for Lastbook's own settings.
ENV LASTBOOK_DATA=/data/LastbookData \
    XDG_CONFIG_HOME=/data/config \
    HOME=/data \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

EXPOSE 8890
