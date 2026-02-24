"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import DragDropUpload from "./components/DragDropUpload";
import ClipGallery from "./components/ClipGallery";

export default function Home() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="glass-panel" style={{margin: '2rem', padding: '2rem'}}>Cargando...</div>;
  }

  return (
    <div style={{ padding: "2rem", display: "flex", flexDirection: "column", gap: "2rem" }}>
      <header className="glass-panel" style={{ padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>AppClips</h1>
        <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
          <span>Hola, <b>{session?.user?.name}</b></span>
          <button className="btn-primary" onClick={() => signOut()}>Cerrar Sesión</button>
        </div>
      </header>
      
      <main style={{ display: "flex", flexDirection: "column", gap: "2rem", alignItems: "start" }}>
        
        {/* Upload Section */}
        <section className="glass-panel" style={{ padding: "2rem", width: "100%", maxWidth: "800px", margin: "0 auto" }}>
          <DragDropUpload />
          
          {session?.user?.role === "ADMIN" && (
            <div style={{ marginTop: "3rem", padding: "1.5rem", background: "rgba(59, 130, 246, 0.1)", borderRadius: "8px", border: "1px solid rgba(59, 130, 246, 0.2)", textAlign: "center" }}>
              <h3>Panel de Administración</h3>
              <p style={{ margin: "0.5rem 0 1rem 0", color: "var(--text-secondary)" }}>
                Puedes invitar a tus amigos creando sus cuentas.
              </p>
              <Link href="/admin/users" className="btn-primary" style={{ textDecoration: "none", display: "inline-block" }}>
                Gestión de Usuarios
              </Link>
            </div>
          )}
        </section>

        {/* Gallery Section */}
        <section className="glass-panel" style={{ padding: "2rem", width: "100%", minHeight: "500px" }}>
          <h2 style={{ marginBottom: "2rem" }}>Galería de Clips</h2>
          <ClipGallery />
        </section>
      </main>
    </div>
  );
}
