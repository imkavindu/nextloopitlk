import { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { MediaPickerModal } from './MediaPickerModal';
import StarterKit from '@tiptap/starter-kit';
import LinkExtension from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react';

interface RichTextEditorProps {
  valueHtml: string;
  onChange: (next: { html: string; json: unknown }) => void;
  placeholder?: string;
}

export function RichTextEditor({
  valueHtml,
  onChange,
  placeholder = 'Write structured engineering notes or articles...',
}: RichTextEditorProps) {
  const [mediaOpen, setMediaOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      ImageExtension,
      Placeholder.configure({ placeholder }),
    ],
    content: valueHtml,
    onUpdate: ({ editor: ed }) => {
      onChange({ html: ed.getHTML(), json: ed.getJSON() });
    },
    editorProps: {
      attributes: {
        class:
          'nl-prose min-h-[300px] px-4 py-3 text-sm text-[var(--text-primary)] focus:outline-none',
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (valueHtml !== editor.getHTML()) {
      editor.commands.setContent(valueHtml || '<p></p>', { emitUpdate: false });
    }
  }, [valueHtml, editor]);

  if (!editor) return null;

  const toolBtn = (active: boolean) =>
    `p-1.5 rounded-md border text-xs transition-colors ${
      active
        ? 'bg-[var(--accent-soft)] border-[#078ce5]/40 text-[#078CE5]'
        : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
    }`;

  const addLink = () => {
    const prev = editor.getAttributes('link').href || 'https://';
    const next = window.prompt('Enter link URL (https://...)', prev);
    if (next === null) return;
    if (!next.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: next.trim() }).run();
  };

  const addImage = () => {
    setMediaOpen(true);
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={toolBtn(editor.isActive('heading', { level: 2 }))}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={toolBtn(editor.isActive('heading', { level: 3 }))}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </button>
        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolBtn(editor.isActive('bold'))}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolBtn(editor.isActive('italic'))}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={toolBtn(editor.isActive('strike'))}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </button>
        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolBtn(editor.isActive('bulletList'))}
          title="Bullet list"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolBtn(editor.isActive('orderedList'))}
          title="Ordered list"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={toolBtn(editor.isActive('blockquote'))}
          title="Blockquote"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={toolBtn(editor.isActive('codeBlock'))}
          title="Code block"
        >
          <Code className="w-4 h-4" />
        </button>
        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden />
        <button
          type="button"
          onClick={addLink}
          className={toolBtn(editor.isActive('link'))}
          title="Link"
        >
          <Link2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={addImage}
          className={toolBtn(false)}
          title="Insert image URL"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            className={toolBtn(false)}
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            className={toolBtn(false)}
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <EditorContent editor={editor} />

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        title="Insert Image into Article"
        defaultFolder="blog"
        onSelect={(asset) => {
          editor
            .chain()
            .focus()
            .setImage({ src: asset.url, alt: asset.altText || asset.originalName })
            .run();
        }}
      />
    </div>
  );
}
