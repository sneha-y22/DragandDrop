import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  useDroppable,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// ---------- Sortable Item Component ----------
function SortableItem({ id, label }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? "none" : transition,
    padding: "10px 14px",
    margin: "8px 0",
    borderRadius: "10px",
    background: isDragging
      ? "linear-gradient(135deg, #93c5fd, #60a5fa)"
      : "linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)",
    color: "white",
    boxShadow: isDragging
      ? "0 8px 20px rgba(59,130,246,0.45)"
      : "0 3px 8px rgba(0,0,0,0.15)",
    cursor: "grab",
    fontWeight: "500",
    userSelect: "none",
    opacity: isDragging ? 0.9 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {label}
    </div>
  );
}

// ---------- Droppable Zone Component ----------
function DropZone({ id, title, items }) {
  const { isOver, setNodeRef } = useDroppable({ id });

  const style = {
    backgroundColor: isOver ? "#ecfccb" : "#f9fafb",
    border: isOver ? "2px solid #84cc16" : "2px dashed #9ca3af",
    borderRadius: "14px",
    padding: "16px",
    minHeight: "220px",
    flex: 1,
    transition: "all 0.25s ease",
    boxShadow: isOver ? "0 4px 10px rgba(132,204,22,0.25)" : "none",
  };

  return (
    <div ref={setNodeRef} style={style}>
      <h2
        style={{
          textAlign: "center",
          color: "#374151",
          marginBottom: "10px",
          fontSize: "1.2rem",
          fontWeight: "600",
        }}
      >
        {title}
      </h2>
      <SortableContext
        id={id}
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        {items.map((item) => (
          <SortableItem key={item.id} id={item.id} label={item.label} />
        ))}
      </SortableContext>
    </div>
  );
}

// ---------- Main App ----------
export default function App() {
  const initialState = {
    tasks: [
      { id: "1", label: "🎨 Design Homepage" },
      { id: "2", label: "🧠 Brainstorm Ideas" },
      { id: "3", label: "🛠️ Build API" },
      { id: "4", label: "🐞 Fix Bugs" },
    ],
    completed: [],
  };

  const [zones, setZones] = useState(initialState);
  const [activeItem, setActiveItem] = useState(null);

  const findZoneOfItem = (itemId) =>
    Object.keys(zones).find((zone) =>
      zones[zone].some((item) => item.id === itemId)
    );

  const handleDragStart = (event) => {
    const { active } = event;
    const currentItem = Object.values(zones)
      .flat()
      .find((i) => i.id === active.id);
    setActiveItem(currentItem);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) {
      setActiveItem(null);
      return;
    }

    const activeZone = findZoneOfItem(active.id);
    const overZone = findZoneOfItem(over.id) || over.id;
    if (!activeZone || !overZone) {
      setActiveItem(null);
      return;
    }

    // Reordering in same zone
    if (activeZone === overZone) {
      const oldIndex = zones[activeZone].findIndex((i) => i.id === active.id);
      const newIndex = zones[overZone].findIndex((i) => i.id === over.id);
      setZones((prev) => ({
        ...prev,
        [activeZone]: arrayMove(prev[activeZone], oldIndex, newIndex),
      }));
    } else {
      // Moving between zones
      const movedItem = zones[activeZone].find((i) => i.id === active.id);
      setZones((prev) => ({
        ...prev,
        [activeZone]: prev[activeZone].filter((i) => i.id !== active.id),
        [overZone]: [...prev[overZone], movedItem],
      }));
    }

    setActiveItem(null);
  };

  const resetBoard = () => setZones(initialState);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(to right, #eff6ff, #e0f2fe)",
        padding: "40px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      <h1
        style={{
          fontSize: "2.3rem",
          fontWeight: "700",
          background: "linear-gradient(to right, #2563eb, #60a5fa)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        ⚡ React Drag & Drop Board
      </h1>

      <button
        onClick={resetBoard}
        style={{
          backgroundColor: "#3b82f6",
          color: "white",
          border: "none",
          padding: "10px 18px",
          borderRadius: "8px",
          fontWeight: "600",
          boxShadow: "0 4px 8px rgba(59,130,246,0.25)",
          cursor: "pointer",
          marginBottom: "16px",
        }}
      >
        Reset Board
      </button>

      <DndContext
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "30px",
            width: "100%",
            maxWidth: "850px",
          }}
        >
          <DropZone id="tasks" title="To Do" items={zones.tasks} />
          <DropZone id="completed" title="Completed" items={zones.completed} />
        </div>

        {/* DragOverlay for smooth cursor following */}
        <DragOverlay>
          {activeItem ? (
            <div
              style={{
                padding: "10px 14px",
                margin: "8px 0",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #93c5fd, #60a5fa)",
                color: "white",
                boxShadow: "0 8px 20px rgba(59,130,246,0.45)",
                fontWeight: "500",
                cursor: "grabbing",
                transform: "scale(1.05)",
                transition: "transform 0.1s ease",
              }}
            >
              {activeItem.label}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
