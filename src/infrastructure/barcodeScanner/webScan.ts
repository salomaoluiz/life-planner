import { captureException } from "@infrastructure/monitoring";

import { ScannedCode } from "./types";
import { loadWebDetector } from "./webDetector";

const SCAN_INTERVAL_MS = 300;

interface Callbacks {
  onError: (reason: "denied" | "unavailable") => void;
  // The decoder is loaded and the preview is playing.
  onReady: () => void;
  onScan: (scanned: ScannedCode) => void;
}

// Opens the camera inside `element` and reads codes from it until the returned function runs. The decoder loads
// first (it may be the lazy ZXing ponyfill, spec 128), so a load failure never leaves the camera on. Returns the stop function.
export function startWebScan(
  element: HTMLElement,
  { onError, onReady, onScan }: Callbacks,
): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  let stream: MediaStream | undefined;
  let video: HTMLVideoElement | undefined;

  async function run() {
    let detector: Awaited<ReturnType<typeof loadWebDetector>>;

    try {
      detector = await loadWebDetector();
    } catch (error) {
      if (!stopped) {
        captureException(
          error instanceof Error ? error : new Error(String(error)),
        );
        onError("unavailable");
      }

      return;
    }

    if (stopped) {
      return;
    }

    let opened: MediaStream;

    try {
      opened = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
    } catch {
      if (!stopped) {
        onError("denied");
      }

      return;
    }

    if (stopped) {
      opened.getTracks().forEach((track) => track.stop());

      return;
    }

    stream = opened;
    video = document.createElement("video");
    video.muted = true;
    video.setAttribute("playsinline", "true");
    video.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;object-fit:cover";
    video.srcObject = opened;
    element.appendChild(video);

    try {
      await video.play();
    } catch {
      if (!stopped) {
        onError("denied");
      }

      return;
    }

    if (stopped) {
      return;
    }

    onReady();

    // One decode at a time: a slow phone must not queue calls behind the interval.
    let busy = false;

    timer = setInterval(() => {
      if (busy) {
        return;
      }

      busy = true;
      const source = video;

      void detector
        .detect(source)
        .then((found) => {
          if (found && !stopped) {
            onScan(found);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          busy = false;
        });
    }, SCAN_INTERVAL_MS);
  }

  void run();

  return () => {
    stopped = true;
    clearInterval(timer);
    stream?.getTracks().forEach((track) => track.stop());
    video?.remove();
  };
}
