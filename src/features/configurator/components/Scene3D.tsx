import { useEffect, useRef, useState } from 'react';
import { readPalette } from '../scene/palette';
import { ProjectScene, type SceneFeature } from '../scene/ProjectScene';
import type { ProjectTypeId } from '../types';

interface Props {
  type: ProjectTypeId | null;
  features: SceneFeature[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, slot: number) => void;
}

/** React wrapper around ProjectScene. Loaded lazily: it pulls in Three.js. */
export default function Scene3D({ type, features, selectedId, onSelect, onMove }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ProjectScene | null>(null);
  const callbacksRef = useRef({ onSelect, onMove });
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  callbacksRef.current = { onSelect, onMove };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    // The screen and the module cards are drawn on canvases, so wait for the web font.
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      try {
        sceneRef.current = new ProjectScene(
          container,
          readPalette(),
          {
            onSelect: (id) => callbacksRef.current.onSelect(id),
            onMove: (id, slot) => callbacksRef.current.onMove(id, slot),
          },
          window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        );
        setReady(true);
      } catch {
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) sceneRef.current?.setProject(type, features);
  }, [ready, type, features]);

  useEffect(() => {
    if (ready) sceneRef.current?.setSelected(selectedId);
  }, [ready, selectedId]);

  if (failed) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center text-meta text-muted">
        3D-vyn kunde inte startas i den här webbläsaren. Du kan fortfarande välja allt i listan och se priset.
      </div>
    );
  }
  return <div ref={containerRef} className="h-full w-full" />;
}
