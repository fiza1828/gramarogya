import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {
        host: "0.0.0.0",
        port: 5173,
        allowedHosts: [
            "gramarogya-production-71c6b9ca.up.railway.app"
        ],
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true
            }
        }
    },
    preview: {
        host: "0.0.0.0",
        allowedHosts: [
            "gramarogya-production-71c6b9ca.up.railway.app"
        ]
    }
});
