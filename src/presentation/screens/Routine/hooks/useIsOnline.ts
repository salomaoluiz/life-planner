import { useEffect, useState } from "react";

// Spec 190 (states): "Sem conexão" disables the send. Web reports the browser state; native assumes online (a failed
// send shows "Not sent. Try again").
function useIsOnline(): boolean {
  const [online, setOnline] = useState(
    typeof navigator === "undefined" || navigator.onLine !== false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.addEventListener) {
      return undefined;
    }

    function on() {
      setOnline(true);
    }
    function off() {
      setOnline(false);
    }

    window.addEventListener("online", on);
    window.addEventListener("offline", off);

    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return online;
}

export default useIsOnline;
