import Check from "lucide-react/icons/check";
import Copy from "lucide-react/icons/copy";
import Mail from "lucide-react/icons/mail";
import ArrowUpRight from "lucide-react/icons/arrow-up-right";
import X from "lucide-react/icons/x";
import { useEffect, useRef, useState } from "react";
import { profile } from "../config/profile";
export function Contact({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const address = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      if (address.current)
        window.getSelection()?.selectAllChildren(address.current);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Contact Doron"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="card">
        <div className="row">
          <b>Contact Doron</b>
          <button aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <div className="row">
          <a href={"mailto:" + profile.email}>
            <Mail size={18} />
            <span ref={address}>{profile.email}</span>
          </a>
          <button onClick={copy} aria-label={copied ? "Copied" : "Copy email"}>
            {copied ? <Check color="#80dfbc" size={19} /> : <Copy size={18} />}
          </button>
        </div>
        <a
          className="row"
          href={profile.linkedin}
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn
          <ArrowUpRight size={18} />
        </a>
      </div>
    </dialog>
  );
}
