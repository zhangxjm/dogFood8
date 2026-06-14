FROM golang:1.22-bookworm AS builder

WORKDIR /app

ENV CGO_ENABLED=0
ENV GOOS=linux
ENV GOARCH=amd64

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -a -installsuffix cgo -ldflags="-s -w -extldflags '-static'" -tags "netgo,osusergo" -o relic-server .

FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates tzdata wget curl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=builder /app/relic-server .
COPY --from=builder /app/wasm ./wasm

RUN mkdir -p /app/data /app/uploads /app/templates

EXPOSE 8099

CMD ["./relic-server"]
