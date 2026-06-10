FROM golang:1.21-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git

COPY go.mod go.sum* ./
RUN go mod download || true

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o /edge-gateway-server ./cmd/server

FROM alpine:3.19

RUN apk add --no-cache ca-certificates tzdata && \
    mkdir -p /data/cache /data/offline_queue

WORKDIR /app

COPY --from=builder /edge-gateway-server /app/edge-gateway-server
COPY web /app/web

ENV SERVER_PORT=8080
ENV DATABASE_PATH=/data/edge_gateway.db
ENV CACHE_DIR=/data/cache
ENV ETCD_ENDPOINTS=etcd:2379

EXPOSE 8080

VOLUME ["/data"]

CMD ["/app/edge-gateway-server"]
