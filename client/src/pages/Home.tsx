import { motion } from "framer-motion";
import { Copy, Check, Terminal, Shield, Zap } from "lucide-react";
import { useState } from "react";

const userScript = `// ==UserScript==
// @name         TikTok Web: Disable Space Next Video (Keep Spaces in Comments)
// @namespace    tomvelle-tiktok-space-block
// @version      1.0.0
// @description  Blocks TikTok's Space shortcut that advances videos, but still lets you type spaces in the comment box.
// @match        https://www.tiktok.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  function getEditorElement() {
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return ae;
    const sel = document.getSelection?.();
    const anchorEl = sel?.anchorNode?.nodeType === 1 ? sel.anchorNode : sel?.anchorNode?.parentElement;
    const candidates = [ae, anchorEl].filter(Boolean);
    for (const el of candidates) {
      const ce = el.closest?.('[contenteditable="true"], [role="textbox"]');
      if (ce) return ce;
    }
    return null;
  }

  function insertSpaceIntoEditor(editor) {
    if (!editor) return false;
    if (editor.tagName === 'INPUT' || editor.tagName === 'TEXTAREA') {
      const start = editor.selectionStart ?? editor.value.length;
      const end = editor.selectionEnd ?? editor.value.length;
      editor.value = editor.value.slice(0, start) + ' ' + editor.value.slice(end);
      const pos = start + 1;
      editor.setSelectionRange(pos, pos);
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    editor.focus();
    try { document.execCommand('insertText', false, ' '); return true; }
    catch (_) {`;

function highlightSyntax(code: string) {
  const lines = code.split('\n');
  
  return lines.map((line, index) => {
    let highlighted = line;
    
    if (line.trim().startsWith('// ==UserScript==') || line.trim().startsWith('// ==/UserScript==')) {
      highlighted = `<span class="syntax-meta">${escapeHtml(line)}</span>`;
    } else if (line.trim().startsWith('// @')) {
      const match = line.match(/^(\s*)(\/\/ )(@\w+)(\s+)(.*)$/);
      if (match) {
        highlighted = `${match[1]}<span class="syntax-comment">${match[2]}</span><span class="syntax-tag">${match[3]}</span>${match[4]}<span class="syntax-string">${escapeHtml(match[5])}</span>`;
      } else {
        highlighted = `<span class="syntax-comment">${escapeHtml(line)}</span>`;
      }
    } else if (line.trim().startsWith('//')) {
      highlighted = `<span class="syntax-comment">${escapeHtml(line)}</span>`;
    } else {
      highlighted = escapeHtml(line)
        .replace(/\b(function|const|let|var|if|else|for|return|try|catch|throw|new)\b/g, '<span class="syntax-keyword">$1</span>')
        .replace(/\b(true|false|null|undefined)\b/g, '<span class="syntax-number">$1</span>')
        .replace(/'([^']*)'/g, `<span class="syntax-string">'$1'</span>`)
        .replace(/"([^"]*)"/g, `<span class="syntax-string">"$1"</span>`)
        .replace(/\b(\d+)\b/g, '<span class="syntax-number">$1</span>')
        .replace(/\b(document|window|Event)\b/g, '<span class="syntax-variable">$1</span>')
        .replace(/\b(activeElement|tagName|getSelection|anchorNode|nodeType|parentElement|selectionStart|selectionEnd|value|length)\b/g, '<span class="syntax-property">$1</span>')
        .replace(/\b(getEditorElement|insertSpaceIntoEditor|closest|filter|slice|setSelectionRange|dispatchEvent|execCommand|focus)\b(?=\s*\()/g, '<span class="syntax-function">$1</span>')
        .replace(/(\?\.|\.|\?:|\?\?|=>|===|!==|&&|\|\|)/g, '<span class="syntax-operator">$1</span>');
    }
    
    return { lineNumber: index + 1, content: highlighted };
  });
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default function Home() {
  const [copied, setCopied] = useState(false);
  const highlightedLines = highlightSyntax(userScript);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(userScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 scanline pointer-events-none" />
      
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1.5s' }} />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20">
        <motion.header 
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border mb-6">
            <Terminal className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground font-mono">Violentmonkey UserScript</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            <span className="text-foreground">TikTok </span>
            <span className="text-primary code-glow">Space Block</span>
          </h1>
          
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Disable the Space shortcut that skips videos while keeping the ability to type spaces in comments.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-primary" />
              <span>No data collection</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Zap className="w-4 h-4 text-accent" />
              <span>Runs at document-start</span>
            </div>
          </div>
        </motion.header>

        <motion.div 
          className="relative"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="absolute -inset-1 gradient-border rounded-xl blur-sm opacity-50" />
          
          <div className="relative bg-card rounded-xl border border-border card-glow overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive/80" />
                  <div className="w-3 h-3 rounded-full bg-accent/80" />
                  <div className="w-3 h-3 rounded-full bg-primary/80" />
                </div>
                <span className="text-sm font-mono text-muted-foreground">tiktok-space-block.user.js</span>
              </div>
              
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-sm font-medium"
                data-testid="button-copy"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-primary">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto">
              <pre className="p-6 font-mono text-sm leading-relaxed">
                <code>
                  {highlightedLines.map((line, index) => (
                    <div key={index} className="flex hover:bg-muted/20 -mx-6 px-6 transition-colors">
                      <span className="line-number shrink-0">{line.lineNumber}</span>
                      <span 
                        dangerouslySetInnerHTML={{ __html: line.content || '&nbsp;' }} 
                      />
                    </div>
                  ))}
                </code>
              </pre>
            </div>
          </div>
        </motion.div>

        <motion.footer 
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <p className="text-muted-foreground text-sm">
            Install with <span className="text-primary font-mono">Violentmonkey</span>, <span className="text-secondary font-mono">Tampermonkey</span>, or <span className="text-accent font-mono">Greasemonkey</span>
          </p>
        </motion.footer>
      </div>
    </div>
  );
}
