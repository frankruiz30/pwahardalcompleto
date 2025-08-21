import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
}

const commonEmojis = [
  '😀', '😃', '😄', '😁', '😊', '😍', '🤩', '😘',
  '😂', '🤣', '😭', '😢', '😔', '😞', '😒', '🙄',
  '👍', '👎', '👌', '✋', '👋', '🤝', '💪', '🙏',
  '❤️', '💙', '💚', '💛', '🧡', '💜', '🖤', '🤍',
  '🔥', '⭐', '✨', '💯', '💡', '🎉', '🎊', '🥳',
  '😎', '🤔', '🤗', '🤭', '😴', '🥱', '😷', '🤒'
];

export function EmojiPicker({ onEmojiSelect }: EmojiPickerProps) {
  return (
    <Card className="p-3 border shadow-lg bg-background">
      <div className="grid grid-cols-8 gap-1">
        {commonEmojis.map((emoji) => (
          <Button
            key={emoji}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-muted"
            onClick={() => onEmojiSelect(emoji)}
          >
            {emoji}
          </Button>
        ))}
      </div>
    </Card>
  );
}