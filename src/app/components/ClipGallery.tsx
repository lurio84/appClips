"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import styles from './gallery.module.css';

type Clip = {
  id: string;
  title: string | null;
  filename: string;
  thumbnail: string | null;
  authorId: string;
  createdAt: string;
  author: {
    name: string;
    username: string;
  };
};

export default function ClipGallery() {
  const { data: session } = useSession();
  const [clips, setClips] = useState<Clip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchClips = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clips');
      if (res.ok) {
        setClips(await res.json());
      } else {
        setError('Error al cargar la galería.');
      }
    } catch {
      setError('Error de red al cargar la galería.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClips();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('¿Seguro que quieres borrar este clip? No se puede deshacer.')) return;

    try {
      const res = await fetch(`/api/clips/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setClips(clips.filter(c => c.id !== id));
      } else {
        alert('Error al borrar el clip. Es posible que no tengas permisos.');
      }
    } catch {
      alert('Error de conexión.');
    }
  };

  if (isLoading) return <div className={styles.loading}>Cargando clips...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.gallery}>
      {clips.length === 0 ? (
        <div className={styles.emptyState}>
          Todavía no hay clips subidos. ¡Sé el primero!
        </div>
      ) : (
        clips.map(clip => (
          <div key={clip.id} className={`glass-panel ${styles.clipCard}`}>
            <div className={styles.thumbnailWrapper}>
              <img 
                src={`/clips/${clip.thumbnail}`} 
                alt={clip.title || 'Thumbnail'} 
                className={styles.thumbnail}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='; // transparent fallback
                  (e.target as HTMLImageElement).style.background = '#333';
                }}
              />
              <div className={styles.playOverlay}>▶</div>
            </div>
            
            <div className={styles.clipInfo}>
              <h3 className={styles.clipTitle}>{clip.title}</h3>
              <div className={styles.clipMeta}>
                <span>Por: <span className={styles.author}>{clip.author.name}</span></span>
                <span>{new Date(clip.createdAt).toLocaleDateString()}</span>
              </div>
              
              <div className={styles.actions}>
                <a href={`/clips/${clip.filename}`} target="_blank" rel="noreferrer" className={styles.btnWatch}>
                  Ver Completo
                </a>
                {(session?.user?.role === 'ADMIN' || session?.user?.id === clip.authorId) && (
                  <button onClick={(e) => handleDelete(clip.id, e)} className={styles.btnDelete}>
                    Borrar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
