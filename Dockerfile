# Single-service image for free hosting: Spring Boot serves the built frontend and the API
# from one address. Local development and compose.yml keep using the separate Dockerfiles.
FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY backend/pom.xml .
COPY backend/src src
COPY --from=web /web/dist src/main/resources/static
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/permit-engine1-1.0.0.jar app.jar
# Sized for a 512 MB instance.
ENV JAVA_TOOL_OPTIONS="-Xmx256m -XX:ReservedCodeCacheSize=48m -Xss512k -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:ActiveProcessorCount=1 -Djava.security.egd=file:/dev/./urandom -Xlog:gc:stdout"
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
