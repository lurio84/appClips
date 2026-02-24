"use client";

import { useState } from "react";
import styles from "./admin.module.css";
import { useRouter } from "next/navigation";

export default function CreateUserPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [status, setStatus] = useState<{ type: "error" | "success" | ""; message: string }>({ type: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password, role }),
      });

      if (res.ok) {
        setStatus({ type: "success", message: "Usuario creado correctamente." });
        setName("");
        setUsername("");
        setPassword("");
        setRole("USER");
        // router.refresh();
      } else {
        const errorText = await res.text();
        setStatus({ type: "error", message: errorText || "Error al crear usuario." });
      }
    } catch {
      setStatus({ type: "error", message: "Error de red al crear usuario." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <main className={`glass-panel ${styles.adminCard}`}>
        <div className={styles.header}>
          <h1>Crear Nuevo Usuario</h1>
          <p>Genera cuentas de acceso para tus amigos</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="name">Nombre a mostrar</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Jugador1"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="username">Nombre de usuario (Login)</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: amigo_gamer"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="role">Rol</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={styles.select}
            >
              <option value="USER">Usuario (Ver y subir sus clips)</option>
              <option value="ADMIN">Administrador (Acceso total)</option>
            </select>
          </div>

          {status.message && (
            <div className={status.type === "error" ? styles.error : styles.success}>
              {status.message}
            </div>
          )}

          <div className={styles.actions}>
             <button type="button" onClick={() => router.push("/")} className={`btn-primary ${styles.backButton}`}>
                Volver al Inicio
             </button>
            <button 
              type="submit" 
              className={`btn-primary ${styles.submitButton}`}
              disabled={isLoading}
            >
              {isLoading ? "Creando..." : "Crear Usuario"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
