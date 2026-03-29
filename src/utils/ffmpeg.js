import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

let ffmpeg = null;

const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

export const loadFFmpeg = async () => {
  if (ffmpeg) return ffmpeg;

  ffmpeg = new FFmpeg();
  
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });
  
  return ffmpeg;
};

export const splitVideo = async (file, segmentDuration = 56, onProgress = () => {}) => {
  const instance = await loadFFmpeg();
  const inputName = 'input.mp4';
  
  try {
    await instance.writeFile(inputName, await fetchFile(file));

    instance.on('log', ({ message }) => {
      // console.log(message);
    });

    instance.on('progress', ({ progress, time }) => {
      onProgress(Math.round(progress * 100));
    });

    // Splitting command
    // Using -c copy for speed, but -reset_timestamps 1 and -map 0 for segments
    await instance.exec([
      '-i', inputName,
      '-f', 'segment',
      '-segment_time', String(segmentDuration),
      '-c', 'copy',
      '-reset_timestamps', '1',
      '-map', '0',
      'output_%03d.mp4'
    ]);

    const files = await instance.listDir('.');
    const outputFiles = files
      .filter(f => f.name.startsWith('output_') && f.name.endsWith('.mp4'));

    const segments = [];
    for (const f of outputFiles) {
      const data = await instance.readFile(f.name);
      const url = URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }));
      segments.push({
        id: f.name,
        name: `Clip ${segments.length + 1}`,
        url,
        blob: new Blob([data.buffer], { type: 'video/mp4' }),
        duration: segmentDuration // Approximate
      });
      // Clean up the file in FFmpeg memory
      await instance.deleteFile(f.name);
    }
    
    // Clean input
    await instance.deleteFile(inputName);

    return segments;
  } catch (error) {
    console.error('Error during video splitting:', error);
    throw error;
  }
};

export const generateThumbnail = async (blob) => {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(blob);
        video.currentTime = 1; // Take thumbnail at 1s mark
        video.onloadeddata = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg'));
        };
    });
};
