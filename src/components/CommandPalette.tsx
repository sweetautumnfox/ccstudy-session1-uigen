"use client";

import { useEffect, useState } from "react";
import { Trash2, Download } from "lucide-react";
import JSZip from "jszip";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { useFileSystem } from "@/lib/contexts/file-system-context";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const { reset, getAllFiles } = useFileSystem();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleClear = () => {
    reset();
    setOpen(false);
  };

  const handleDownload = async () => {
    const files = getAllFiles();
    const zip = new JSZip();

    files.forEach((content, path) => {
      zip.file(path.slice(1), content);
    });

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "uigen-export.zip";
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command..." />
      <CommandList>
        <CommandEmpty>No commands found.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem onSelect={handleClear}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear All
          </CommandItem>
          <CommandItem onSelect={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download ZIP
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
