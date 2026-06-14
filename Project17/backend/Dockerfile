FROM golang:1.21-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git gcc musl-dev

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=1 GOOS=linux go build -o relic-server .

FROM alpine:latest

RUN apk add --no-cache ca-certificates tzdata wget
WORKDIR /app

COPY --from=builder /app/relic-server .
COPY --from=builder /app/templates ./templates
COPY --from=builder /app/wasm ./wasm

RUN mkdir -p /app/data /app/uploads

EXPOSE 8080

CMD ["./relic-server"]
