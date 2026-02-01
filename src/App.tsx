import { useEffect, useState } from "react";

type Note = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  zIndex: number;
};

const TRASH_SIZE = 120;
const TRASH_MARGIN = 20;

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [hoverTrash, setHoverTrash] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  /* =====================
     Load / Save
     ===================== */
  useEffect(() => {
    const saved = localStorage.getItem("notes");
    if (saved) setNotes(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  /* =====================
     Create note
     ===================== */
  const createNote = () => {
    const id = crypto.randomUUID();
    setNotes(n => [
      ...n,
      {
        id,
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        text: "",
        zIndex: Date.now()
      }
    ]);
    setSelectedId(id);
  };

  /* =====================
     Delete selected (NEW)
     ===================== */
  const deleteSelected = () => {
    if (!selectedId) return;
    setNotes(n => n.filter(note => note.id !== selectedId));
    setSelectedId(null);
  };

  /* =====================
     Trash collision
     ===================== */
  const isOverTrash = (note: Note) => {
    const trashLeft = window.innerWidth - TRASH_SIZE - TRASH_MARGIN;
    const trashTop = window.innerHeight - TRASH_SIZE - TRASH_MARGIN;
    const trashRight = trashLeft + TRASH_SIZE;
    const trashBottom = trashTop + TRASH_SIZE;

    const noteRight = note.x + note.width;
    const noteBottom = note.y + note.height;

    return !(
      noteRight < trashLeft ||
      note.x > trashRight ||
      noteBottom < trashTop ||
      note.y > trashBottom
    );
  };

  /* =====================
     Drag note
     ===================== */
  const startDrag = (e: React.MouseEvent, note: Note) => {
    const startX = e.clientX;
    const startY = e.clientY;
    const startPos = { x: note.x, y: note.y };

    setSelectedId(note.id);
    setNotes(n =>
      n.map(nn =>
        nn.id === note.id ? { ...nn, zIndex: Date.now() } : nn
      )
    );

    const onMove = (e: MouseEvent) => {
      const updated = {
        ...note,
        x: startPos.x + e.clientX - startX,
        y: startPos.y + e.clientY - startY
      };

      setHoverTrash(isOverTrash(updated));

      setNotes(n =>
        n.map(nn => (nn.id === note.id ? updated : nn))
      );
    };

    const onUp = () => {
      setNotes(n => {
        const current = n.find(nn => nn.id === note.id);
        if (current && isOverTrash(current)) {
          return n.filter(nn => nn.id !== note.id);
        }
        return n;
      });

      setHoverTrash(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /* =====================
     Resize note
     ===================== */
  const startResize = (e: React.MouseEvent, note: Note) => {
    e.stopPropagation();

    const startW = note.width;
    const startH = note.height;
    const startX = e.clientX;
    const startY = e.clientY;

    const onMove = (e: MouseEvent) => {
      setNotes(n =>
        n.map(nn =>
          nn.id === note.id
            ? {
                ...nn,
                width: Math.max(120, startW + e.clientX - startX),
                height: Math.max(100, startH + e.clientY - startY)
              }
            : nn
        )
      );
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /* =====================
     Render
     ===================== */
  return (
    <div className="board">
      <button className="add-btn" onClick={createNote}>
        Add note
      </button>

      {notes.map(note => (
        <div
          key={note.id}
          className={`note ${selectedId === note.id ? "selected" : ""}`}
          style={{
            left: note.x,
            top: note.y,
            width: note.width,
            height: note.height,
            zIndex: note.zIndex
          }}
          onMouseDown={e => startDrag(e, note)}
          onClick={() => setSelectedId(note.id)}
        >
          <textarea
            value={note.text}
            onChange={e =>
              setNotes(n =>
                n.map(nn =>
                  nn.id === note.id
                    ? { ...nn, text: e.target.value }
                    : nn
                )
              )
            }
          />

          <div
            className="resize-handle"
            onMouseDown={e => startResize(e, note)}
          />
        </div>
      ))}

      {/* Trash Button */}
      <div
        className="trash"
        onClick={deleteSelected}
        style={{
          background: hoverTrash
            ? "#b71c1c"
            : selectedId
            ? "#e53935"
            : "#aaa",
          cursor: selectedId ? "pointer" : "not-allowed"
        }}
      >
        TRASH
      </div>
    </div>
  );
}
