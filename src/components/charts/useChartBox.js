import { useEffect, useRef, useState } from "react";

// [ref, width, seen]: the pixel width of the element the ref is attached to
export default function useChartBox() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        view.disconnect();
      }
    }, { threshold: 0.25 });
    resize.observe(ref.current);
    view.observe(ref.current);
    return () => {
      resize.disconnect();
      view.disconnect();
    };
  }, []);
  return [ref, width, seen];
}
