
import React, { useEffect, useRef } from "react";
import { sanitizeRichText } from "../../utils/richText";
import "./RichTextEditor.css";

import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link,
  Undo,
  Redo,
} from "lucide-react";

function RichTextEditor({
  label,
  value = "",
  onChange,
  placeholder = "Write here...",
  disabled = false,
}) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current) return;

    const safeValue = sanitizeRichText(value);

    if (editorRef.current.innerHTML !== safeValue) {
      editorRef.current.innerHTML = safeValue;
    }
  }, [value]);

  const runCommand = (command, commandValue = null) => {
    if (disabled || !editorRef.current) return;

    editorRef.current.focus();

    document.execCommand(
      command,
      false,
      commandValue
    );

    handleInput();
  };

  const handleInput = () => {
    if (!editorRef.current) return;

    const html = editorRef.current.innerHTML;
    const safeHtml = sanitizeRichText(html);

    onChange?.(safeHtml);
  };

  const insertLink = () => {
    if (disabled) return;

    const url = window.prompt("Enter the link URL:");

    if (!url) return;

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        window.alert("Please enter a valid HTTP or HTTPS URL.");
        return;
      }

      runCommand("createLink", parsedUrl.href);
    } catch {
      window.alert("Please enter a valid URL.");
    }
  };

  const toolbarButtons = [
    {
      label: "Bold",
      icon: <Bold size={17} />,
      action: () => runCommand("bold"),
    },
    {
      label: "Italic",
      icon: <Italic size={17} />,
      action: () => runCommand("italic"),
    },
    {
      label: "Underline",
      icon: <Underline size={17} />,
      action: () => runCommand("underline"),
    },
    {
      label: "Bulleted list",
      icon: <List size={17} />,
      action: () => runCommand("insertUnorderedList"),
    },
    {
      label: "Numbered list",
      icon: <ListOrdered size={17} />,
      action: () => runCommand("insertOrderedList"),
    },
    {
      label: "Align left",
      icon: <AlignLeft size={17} />,
      action: () => runCommand("justifyLeft"),
    },
    {
      label: "Align center",
      icon: <AlignCenter size={17} />,
      action: () => runCommand("justifyCenter"),
    },
    {
      label: "Align right",
      icon: <AlignRight size={17} />,
      action: () => runCommand("justifyRight"),
    },
    {
      label: "Insert link",
      icon: <Link size={17} />,
      action: insertLink,
    },
    {
      label: "Undo",
      icon: <Undo size={17} />,
      action: () => runCommand("undo"),
    },
    {
      label: "Redo",
      icon: <Redo size={17} />,
      action: () => runCommand("redo"),
    },
  ];

  return (
    <div className="rich-editor-wrapper">
      {label && (
        <label className="rich-editor-label">
          {label}
        </label>
      )}

      <div
        className={`rich-editor-container ${
          disabled ? "rich-editor-disabled" : ""
        }`}
      >
        <div
          className="rich-editor-toolbar"
          role="toolbar"
          aria-label={`${label || "Text"} formatting toolbar`}
        >
          {toolbarButtons.map((button) => (
            <button
              key={button.label}
              type="button"
              title={button.label}
              aria-label={button.label}
              disabled={disabled}
              className="rich-editor-tool"
              onMouseDown={(event) => event.preventDefault()}
              onClick={button.action}
            >
              {button.icon}
            </button>
          ))}
        </div>

        <div
          ref={editorRef}
          className="rich-editor-content"
          contentEditable={!disabled}
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={handleInput}
          onBlur={handleInput}
          role="textbox"
          aria-multiline="true"
          aria-label={label || "Rich text editor"}
        />
      </div>

      <small className="rich-editor-help">
        Select text and use the toolbar to format it.
      </small>
    </div>
  );
}

export default RichTextEditor;
