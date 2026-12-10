import React from "react";
import { Modal } from "components/ui";

type Props = {
  title?: string;
  url: string;
  close: () => void;
};

const VideoPlayer = ({ title, url, close }: Props) => {
  return (
    <Modal open onClose={close} title={title || "Trailer"} maxWidthClass="max-w-5xl">
      <div className="relative aspect-video w-full bg-black">
        <iframe
          src={url}
          title={title || "Trailer Player"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </Modal>
  );
};

export default VideoPlayer;
