FROM maven:3.8.6-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=builder /app/target/biopharma-rdms-1.0.0.jar app.jar
RUN mkdir -p /app/data /app/uploads /app/exports
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
