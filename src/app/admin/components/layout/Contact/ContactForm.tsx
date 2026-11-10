"use client";
import { useState } from "react";
import { X, Send, User, Mail, MessageSquare, Satellite, Tag, Paperclip } from "lucide-react";
import { CONTACT_STYLES as S } from "./ContactForm.styles"; 

// Doit rester aligné sur ATTACHMENT_TYPES / MAX_ATTACHMENTS (src/app/lib/uploads.ts).
const MAX_ATTACHMENTS = 3;
const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;
const ATTACHMENT_ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,.docx";

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} Ko` : `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}

export default function ContactForm({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleFiles = (files: File[]) => {
    const tooBig = files.filter((f) => f.size > MAX_ATTACHMENT_SIZE);
    if (tooBig.length) alert(`Fichier(s) trop lourd(s), 5 Mo maximum :\n${tooBig.map((f) => f.name).join("\n")}`);
    const next = [...attachments, ...files.filter((f) => f.size <= MAX_ATTACHMENT_SIZE)];
    if (next.length > MAX_ATTACHMENTS) alert(`${MAX_ATTACHMENTS} pièces jointes maximum.`);
    setAttachments(next.slice(0, MAX_ATTACHMENTS));
  };

  // Web3Forms ne transmet les fichiers qu'en offre payante : on les dépose
  // sur notre serveur (stockage privé) et le mail contient des liens de
  // téléchargement réservés à l'admin connecté.
  const uploadAttachments = async () => {
    const links: string[] = [];
    for (const file of attachments) {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/contact/attachments", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(`${file.name} : ${json.error || "envoi refusé"}`);
      links.push(`- ${file.name} (${formatSize(file.size)}) : ${window.location.origin}${json.url}`);
    }
    return links;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    let attachmentLinks: string[];
    try {
      attachmentLinks = await uploadAttachments();
    } catch (error) {
      console.error("Erreur d'envoi des pièces jointes:", error);
      setStatus("idle");
      alert(`Échec de l'envoi des pièces jointes.\n${error instanceof Error ? error.message : ""}`);
      return;
    }
    const attachmentsText = attachmentLinks.length
      ? `\n\nPièces jointes (connexion admin requise) :\n${attachmentLinks.join("\n")}`
      : "";

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
          name: formData.name,
          email: formData.email,
          subject: "Portfolio : " + formData.subject || "Nouveau message depuis le Portfolio",
          message: "Portfolio : " + formData.subject + "\n" + formData.message + attachmentsText,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setStatus("sent");
        setFormData({ name: "", email: "", subject: "", message: "" });
        setAttachments([]);
      } else {
        console.error("Erreur de transmission:", result);
        setStatus("idle");
        alert("Échec de la transmission. Veuillez réessayer.");
      }
    } catch (error) {
      console.error("Erreur réseau:", error);
      setStatus("idle");
      alert("La liaison réseau a échoué. Vérifiez votre connexion.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className={S.container}>
      <div className={S.panel}>
        
        {/* HEADER */}
        <div className={S.header}>
          <div>
            <div className={S.headerSubtitle}>
              <Satellite size={14} className="animate-pulse" /> 
              <span>ESTABLISHING_UPLINK</span>
            </div>
            <h2 className={S.headerTitle}>Contact</h2>
          </div>
          <button onClick={onClose} className={S.closeBtn}>
            <X size={20} />
          </button>
        </div>

        {/* ÉCRAN DE SUCCÈS OU FORMULAIRE */}
        {status === "sent" ? (
          <div className={S.successScreen}>
            <div className={S.successIcon}><Send size={48} /></div>
            <h3 className={S.successTitle}>Message_Transmis</h3>
            <p className={S.successText}>Signal relayé avec succès vers la base.</p>
            <button onClick={onClose} className={S.successCloseBtn}>
              Fermer_Canal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={S.form}>
            
            {/* NOM */}
            <div className={S.fieldGroup}>
              <label className={S.fieldLabel}>Identification</label>
              <div className={S.inputUnderlineRow}>
                <User size={16} className={S.fieldIcon} />
                <input 
                style={{ color: "white" }}
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="VOTRE_IDENTITE"
                  required
                  className={S.inputUnderlineField}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className={S.fieldGroup}>
              <label className={S.fieldLabel}>Canal_Com (Email)</label>
              <div className={S.inputUnderlineRow}>
                <Mail size={16} className={S.fieldIcon} />
                <input 
style={{ color: "white" }}
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ADRESSE@RESEAU.COM"
                  required
                  className={S.inputUnderlineField}
                />
              </div>
            </div>

            {/* OBJET / SUJET */}
            <div className={S.fieldGroup}>
              <label className={S.fieldLabel}>Objet_Transmission</label>
              <div className={S.inputUnderlineRow}>
                <Tag size={16} className={S.fieldIcon} />
                <input 
                style={{ color: "white" }}
                  type="text" 
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="MOTIF DE CONTACT (EX: OFFRE D'EMPLOI)"
                  required
                  className={S.inputUnderlineField}
                />
              </div>
            </div>

            {/* MESSAGE */}
            <div className={S.fieldGroup}>
              <label className={S.fieldLabel}>Data_Payload</label>
              <div className={S.textareaBox}>
                <MessageSquare size={16} className={S.textareaIcon} />
                <textarea 
                style={{ color: "white" }}
                  rows={3}
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="ENTREZ VOTRE MESSAGE ICI..."
                  required
                  className={S.textareaField}
                />
              </div>
            </div>

            {/* PIÈCES JOINTES */}
            <div className={S.fieldGroup}>
              <label className={S.fieldLabel}>Pièces_Jointes (optionnel)</label>
              {attachments.length > 0 && (
                <ul className={S.attachmentList}>
                  {attachments.map((file, i) => (
                    <li key={`${file.name}-${i}`} className={S.attachmentItem}>
                      <Paperclip size={14} className="text-cyan-400 shrink-0" />
                      <span className={S.attachmentName}>{file.name}</span>
                      <span className={S.attachmentSize}>{formatSize(file.size)}</span>
                      <button
                        type="button"
                        onClick={() => setAttachments(attachments.filter((_, j) => j !== i))}
                        className={S.attachmentRemove}
                        aria-label={`Retirer ${file.name}`}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {attachments.length < MAX_ATTACHMENTS && (
                <label className={S.attachmentDrop}>
                  <Paperclip size={16} />
                  Joindre un fichier — PDF, image ou DOCX, 5 Mo max ({attachments.length}/{MAX_ATTACHMENTS})
                  <input
                    type="file"
                    multiple
                    accept={ATTACHMENT_ACCEPT}
                    className="hidden"
                    onChange={(e) => {
                      handleFiles(Array.from(e.target.files || []));
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>

            {/* BOUTON D'ENVOI */}
            <button type="submit" disabled={status === "sending"} className={S.submitBtn}>
              {status === "sending" ? "TRANSMISSION..." : (
                <>
                  <Send size={18} />
                  Envoyer
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}