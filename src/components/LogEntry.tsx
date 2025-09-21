import type {Product} from "./Inventory.tsx";
import axios from "axios";

interface LogEntry {
    id?: string;
    action: "ADD" | "UPDATE" | "DELETE";
    timestamp: string;
    prevState: Product | null;
    currentState: Product | null;
}


export default async function logAction(action: "ADD" | "UPDATE" | "DELETE", prevState: Product | null, currentState: Product | null){
    try {
        await axios.post<LogEntry>("http://localhost:4000/logs", {
            action,
            timestamp: new Date().toISOString(),
            prevState,
            currentState,
        });
    } catch (err) {
        console.error("Logging failed:", err);
    }
};
