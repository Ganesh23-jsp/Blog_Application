import { useState } from "react";
import Scene from "./Scene";

const PHOTOS = {
  lake: "/landing/lake.jpg",
  library: "/landing/library.jpg",
  coffee: "/landing/coffee.jpg",
  street: "/landing/street.jpg",
  studio: "/landing/studio.jpg",
};

export default function Photo({ kind = "lake", seed = "" }) {
  const [failed, setFailed] = useState(false);
  const src = PHOTOS[kind];

  // Fall back to an illustrated scene if the requested photo is unavailable
  if (!src || failed) return <Scene kind={kind} seed={seed} />;

  return (
    <img
      src={src}
      alt=""
      draggable="false"
      onError={() => setFailed(true)}
      style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}