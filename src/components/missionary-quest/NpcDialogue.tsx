"use client";

import React from "react";

interface NpcDialogueProps {
  npcName: string;
  text: string;
}

/**
 * Standalone NPC dialogue bubble.
 * Used to show character dialogue during mission tasks.
 */
export default function NpcDialogue({
  npcName,
  text,
}: Readonly<NpcDialogueProps>) {
  return (
    <div className="w-full rounded-xl border-2 border-blue-200 bg-blue-50 p-5 shadow">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-2xl" aria-hidden="true">
          👤
        </span>
        <span className="font-bold text-blue-800">{npcName}</span>
      </div>
      <p className="text-sm text-blue-900">{text}</p>
    </div>
  );
}
