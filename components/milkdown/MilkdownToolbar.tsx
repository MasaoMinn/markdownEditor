"use client";

import { Button } from "@/components/ui/button";
import {
  Bold,
  Code,
  Code2,
  Heading1,
  Heading2,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
} from "lucide-react";

type MilkdownToolbarProps = {
  onHeading: (level: 1 | 2 | 3 | 4 | 5) => void;
  onBold: () => void;
  onItalic: () => void;
  onInlineCode: () => void;
  onStrikethrough: () => void;
  onBulletList: () => void;
  onOrderedList: () => void;
  onBlockquote: () => void;
  onCodeBlock: () => void;
  onInsertLink: () => void;
  onInsertImage: () => void;
};

export default function MilkdownToolbar(props: MilkdownToolbarProps) {
  const iconButtonClass = "h-8 w-8";

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b bg-background px-2 py-1">
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Heading 1" onClick={() => props.onHeading(1)}>
        <Heading1 className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Heading 2" onClick={() => props.onHeading(2)}>
        <Heading2 className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs font-semibold" title="Heading 3" onClick={() => props.onHeading(3)}>
        H3
      </Button>
      <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs font-semibold" title="Heading 4" onClick={() => props.onHeading(4)}>
        H4
      </Button>
      <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs font-semibold" title="Heading 5" onClick={() => props.onHeading(5)}>
        H5
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Bold" onClick={props.onBold}>
        <Bold className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Italic" onClick={props.onItalic}>
        <Italic className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Inline Code" onClick={props.onInlineCode}>
        <Code className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Strikethrough" onClick={props.onStrikethrough}>
        <Strikethrough className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Insert Link" onClick={props.onInsertLink}>
        <LinkIcon className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Insert Image" onClick={props.onInsertImage}>
        <ImagePlus className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Bullet List" onClick={props.onBulletList}>
        <List className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Ordered List" onClick={props.onOrderedList}>
        <ListOrdered className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Blockquote" onClick={props.onBlockquote}>
        <Quote className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={iconButtonClass} title="Code Block" onClick={props.onCodeBlock}>
        <Code2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

