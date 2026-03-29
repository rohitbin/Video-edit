import JSZip from 'jszip'
import { saveAs } from 'file-saver'

export const downloadAllAsZip = async (clips, filename = 'clips.zip') => {
  const zip = new JSZip();
  const folder = zip.folder('clips');

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    const name = `clip_${i + 1}.mp4`;
    // We can fetch from blob URL or use original blob if we have it
    folder.file(name, clip.blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, filename);
};

export const downloadFile = (url, name) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
