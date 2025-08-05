import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Messaging Studio API",
      version: "1.0.0",
      description: "API documentation for the Messaging Studio backend",
    },
    servers: [
      {
        url:
          process.env.NODE_ENV === "production"
            ? "https://api.messagingstudio.com"
            : process.env.NODE_ENV === "staging"
            ? "https://api.stg.messagingstudio.com"
            : "http://localhost:3000",
        description:
          process.env.NODE_ENV === "production"
            ? "Production server"
            : process.env.NODE_ENV === "staging"
            ? "Stage server"
            : "Development server",
      },
    ],
    components: {
      securitySchemes: {
        sessionAuth: {
          type: "apiKey",
          in: "cookie",
          name: "connect.sid",
          description: "Session cookie for authentication",
        },
      },
    },
  },
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
