import { useState } from "react";
import { Upload } from "lucide-react";
import type { Project } from "@/lib/content";
import { post } from "@/lib/post";
import { formats, uploadSpec } from "@/lib/media";

export default function ProjectMedia({ project, change, setBusy }: {
  project: Project; change: (value: Project) => void; setBusy: (busy: boolean) => void;
}) {
  const [status, setStatus] = useState("");
  async function upload(field: "videoSrc" | "posterSrc", file: File) {
    const video = field === "videoSrc";
    if (!file.type.startsWith(video ? "video/" : "image/") || !uploadSpec(file.type, file.size)) {
      setStatus(video ? "Choose an MP4 or WebM up to 50 MB." : "Choose a JPG, PNG or WebP up to 5 MB.");
      return;
    }
    setBusy(true);
    setStatus(`Uploading ${file.name}…`);
    try {
      const { uploadUrl, publicUrl } = await post("/api/admin/media", { type: file.type, size: file.size });
      const response = await fetch(uploadUrl, {
        method: "PUT", headers: { "Content-Type": file.type }, body: file, credentials: "omit",
      });
      if (!response.ok) throw new Error("Supabase rejected the upload. Check the bucket limits and S3 credentials.");
      change({ ...project, [field]: publicUrl });
      setStatus(`${file.name} uploaded. Save your draft to keep the change.`);
    } catch (err) {
      setStatus(err instanceof TypeError ? "Upload failed. Check the connection and try again." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="media-editor">
    <div className="media-preview">
      {project.videoSrc ? <video key={project.videoSrc} src={project.videoSrc} aria-label={project.title + " demo"}
        poster={project.posterSrc || undefined} controls playsInline preload="metadata" /> :
        project.posterSrc ? <img src={project.posterSrc} alt={project.title + " poster"} /> : <span>No media attached</span>}
    </div>
    <div>
      {(["videoSrc", "posterSrc"] as const).map(field => {
        const video = field === "videoSrc";
        const name = video ? "video" : "poster";
        const source = project[field];
        return <div key={field} className="media-file">
          <label>
            <Upload /> {source ? "Replace" : "Upload"} {name}
            <input type="file" accept={Object.keys(formats).filter(type => type.startsWith(video ? "video/" : "image/")).join(",")}
              aria-label={`${project.title} ${name}`} onChange={e => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void upload(field, file);
              }} />
          </label>
          {source && <>
            <a href={source} target="_blank" rel="noreferrer">View ↗</a>
            <button className="remove-link" aria-label={`Detach ${name}`} onClick={() => {
              change({ ...project, [field]: undefined });
              setStatus("Detached from this draft. The file is still in storage.");
            }}>Detach</button>
          </>}
          <small>{video ? "MP4 or WebM · up to 50 MB" : "JPG, PNG or WebP · up to 5 MB"}</small>
        </div>;
      })}
      {status && <p role="status">{status}</p>}
    </div>
  </div>;
}
